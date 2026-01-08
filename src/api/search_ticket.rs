use axum::{extract::{State, Query}, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryFilter, ColumnTrait, Condition};
use crate::app::{AppState, error::ApiResult, response::ApiResponse};
use crate::entity::{daily_train_tickets, train_stations, trains, prelude::{DailyTrainTickets, TrainStations, Trains}};
use serde::Deserialize;
use sea_orm::prelude::Date;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::get(search_ticket))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchTicketParams {
    pub date: Date,
    pub start_station_id: i32,
    pub end_station_id: i32,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TicketDto {
    pub id: i64, 
    pub train_code: String,
    pub start_station_id: i32,
    pub end_station_id: i32,
    pub start_time: sea_orm::prelude::DateTime,
    pub end_time: sea_orm::prelude::DateTime,
    pub remaining_inventory: i32,
}

#[debug_handler]
pub async fn search_ticket(
    State(state): State<AppState>,
    Query(params): Query<SearchTicketParams>,
) -> ApiResult<ApiResponse<Vec<TicketDto>>> {
    // 1. 找出包含起点和终点的所有车次信息
    let start_stations = TrainStations::find()
        .filter(train_stations::Column::StationId.eq(params.start_station_id))
        .all(&state.db)
        .await?;
        
    let end_stations = TrainStations::find()
        .filter(train_stations::Column::StationId.eq(params.end_station_id))
        .all(&state.db)
        .await?;

    let mut valid_train_infos = Vec::new();
    
    for start_s in &start_stations {
        for end_s in &end_stations {
            if start_s.train_id == end_s.train_id && start_s.station_index < end_s.station_index {
                valid_train_infos.push((
                    start_s.train_id, 
                    start_s.station_index, 
                    end_s.station_index
                ));
            }
        }
    }
    
    if valid_train_infos.is_empty() {
        return Ok(ApiResponse::ok("ok", Some(vec![])));
    }

    let mut tickets = Vec::new();

    for (train_id, start_index, end_index) in valid_train_infos {
        let train = Trains::find_by_id(train_id).one(&state.db).await?;
        if train.is_none() { continue; }
        let train = train.unwrap();

        // 2. 获取该车次的所有站点映射 (StationId -> Index)
        let train_stations_list = TrainStations::find()
            .filter(train_stations::Column::TrainId.eq(train_id))
            .all(&state.db)
            .await?;
            
        use std::collections::HashMap;
        let station_index_map: HashMap<i32, i32> = train_stations_list.iter()
            .map(|ts| (ts.station_id, ts.station_index))
            .collect();

        // 3. 获取该车次在该日期的所有原子路段
        let segments = DailyTrainTickets::find()
            .filter(daily_train_tickets::Column::Date.eq(params.date))
            .filter(daily_train_tickets::Column::TrainCode.eq(&train.train_code))
            .all(&state.db)
            .await?;
            
        if segments.is_empty() { continue; }

        // 4.计算最小库存 (木桶效应)
        let mut min_inventory = i32::MAX;
        let mut relevant_segments = Vec::new();

        for segment in &segments {
             let s_idx = station_index_map.get(&segment.start_station_id);
             let e_idx = station_index_map.get(&segment.end_station_id);

             if let (Some(&s), Some(&e)) = (s_idx, e_idx) {
                 // 只要路段在[start_index, end_index]范围内，就是我们需要的一块积木
                 if s >= start_index && e <= end_index {
                     relevant_segments.push(segment);
                     if segment.remaining_inventory < min_inventory {
                         min_inventory = segment.remaining_inventory;
                     }
                 }
             }
        }
        
        if relevant_segments.is_empty() { continue; }
        if min_inventory == i32::MAX { min_inventory = 0; }

        // 确定出发和到达时间
        // StartTime 来自 start_station_id 对应的路段 (或者 TrainStation 表)
        // EndTime 来自 end_station_id 对应的路段 (或者 TrainStation 表)
        
        // 简单起见，从 relevant_segments 中找首尾
        let first_seg = relevant_segments.iter()
            .min_by_key(|s| station_index_map.get(&s.start_station_id).unwrap_or(&0));
        let last_seg = relevant_segments.iter()
            .max_by_key(|s| station_index_map.get(&s.end_station_id).unwrap_or(&0));
            
        if let (Some(first), Some(last)) = (first_seg, last_seg) {
            tickets.push(TicketDto {
                id: train.id as i64, 
                train_code: train.train_code.clone(),
                start_station_id: params.start_station_id,
                end_station_id: params.end_station_id,
                start_time: first.start_time,
                end_time: last.end_time,
                remaining_inventory: min_inventory,
            });
        }
    }

    Ok(ApiResponse::ok("ok", Some(tickets)))
}
