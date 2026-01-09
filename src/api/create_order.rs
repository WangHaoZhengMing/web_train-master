use crate::app::{
    AppState,
    error::{ApiError, ApiResult},
    response::ApiResponse,
    valid::ValidJson,
};
use crate::entity::{
    daily_train_tickets, orders, train_stations, trains, stations, users,
    prelude::{DailyTrainTickets, Orders, TrainStations, Trains, Stations, Users},
};
use axum::{Router, debug_handler, extract::State, routing};
use chrono::Local;
use sea_orm::{
    ActiveModelTrait, ActiveValue, EntityTrait, Set, TransactionTrait, QueryFilter, ColumnTrait,
};
use serde::Deserialize;
use validator::Validate;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::post(create_order))
}

#[derive(Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct CreateOrderParams {
    pub user_id: i64,
    pub train_code: String,
    pub start_station_id: i32,
    pub end_station_id: i32,
    pub date: sea_orm::prelude::Date,
}

#[debug_handler]
pub async fn create_order(
    State(state): State<AppState>,
    ValidJson(params): ValidJson<CreateOrderParams>,
) -> ApiResult<ApiResponse<orders::Model>> {
    // 0. 验证用户是否存在
    let user = Users::find_by_id(params.user_id)
        .one(&state.db)
        .await?
        .ok_or_else(|| ApiError::Biz(format!("用户 ID {} 不存在，请先创建用户", params.user_id)))?;

    let txn = state.db.begin().await?;

    // 1. 获取车次 ID 和 起始终止站点的 index
    let train = Trains::find()
        .filter(trains::Column::TrainCode.eq(&params.train_code))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("车次不存在")))?;
    
    let start_station = TrainStations::find()
        .filter(train_stations::Column::TrainId.eq(train.id))
        .filter(train_stations::Column::StationId.eq(params.start_station_id))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("起始站错误")))?;
        
    let end_station = TrainStations::find()
        .filter(train_stations::Column::TrainId.eq(train.id))
        .filter(train_stations::Column::StationId.eq(params.end_station_id))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("终点站错误")))?;

    if start_station.station_index >= end_station.station_index {
        return Err(ApiError::Biz(String::from("行程无效")));
    }

    // 2. 获取该车次的所有站点映射 (StationId -> Index) 以便匹配 DailyTrainTickets
    let train_stations_list = TrainStations::find()
        .filter(train_stations::Column::TrainId.eq(train.id))
        .all(&txn)
        .await?;
    
    use std::collections::HashMap;
    let station_index_map: HashMap<i32, i32> = train_stations_list.iter()
        .map(|ts| (ts.station_id, ts.station_index))
        .collect();

    // 3. 找出所有相关原子路段并扣减库存
    let segments = DailyTrainTickets::find()
        .filter(daily_train_tickets::Column::Date.eq(params.date))
        .filter(daily_train_tickets::Column::TrainCode.eq(&params.train_code))
        .all(&txn)
        .await?;

    let mut relevant_segments = Vec::new();
    let mut min_inventory = i32::MAX;

    for segment in segments {
         let s_idx = station_index_map.get(&segment.start_station_id);
         let e_idx = station_index_map.get(&segment.end_station_id);

         if let (Some(&s), Some(&e)) = (s_idx, e_idx) {
             // 筛选范围内的路段
             if s >= start_station.station_index && e <= end_station.station_index {
                 if segment.remaining_inventory <= 0 {
                     return Err(ApiError::Biz(String::from("余票不足")));
                 }
                 relevant_segments.push(segment);
             }
         }
    }

    if relevant_segments.is_empty() {
        return Err(ApiError::Biz(String::from("无有效路段信息")));
    }

    // 执行扣减
    for segment in relevant_segments {
        let mut active_seg: daily_train_tickets::ActiveModel = segment.into();
        let new_inv = active_seg.remaining_inventory.unwrap() - 1;
        active_seg.remaining_inventory = Set(new_inv);
        active_seg.update(&txn).await?;
        if new_inv < min_inventory {
            min_inventory = new_inv;
        }
    }

    // 4. 创建订单
    // 查询站点名称
    let start_station_info = Stations::find_by_id(params.start_station_id)
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("起始站信息错误")))?;
    
    let end_station_info = Stations::find_by_id(params.end_station_id)
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("终点站信息错误")))?;

    let order = orders::ActiveModel {
        user_id: Set(params.user_id),
        train_code: Set(params.train_code),
        date: Set(params.date),
        start_station_name: Set(start_station_info.station_name),
        end_station_name: Set(end_station_info.station_name),
        seat_number: Set(Some(format!("{}A", 100 - min_inventory))), 
        status: Set(Some(0)),
        create_time: Set(Some(Local::now().naive_local())),
        ..Default::default()
    };

    let result = order.insert(&txn).await?;

    txn.commit().await?;

    Ok(ApiResponse::ok("ok", Some(result)))
}
