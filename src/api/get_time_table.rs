use axum::{extract::{State, Query}, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryFilter, ColumnTrait, QueryOrder};
use crate::app::{AppState, error::{ApiError, ApiResult}, response::ApiResponse};
use crate::entity::{train_stations, trains, stations, prelude::{TrainStations, Trains, Stations}};
use serde::{Deserialize, Serialize};
use chrono::Timelike;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::get(get_time_table))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TimeTableQueryParams {
    pub train_code: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TimeTableItem {
    pub station_id: i32,
    pub station_name: String,
    pub station_index: i32,
    pub arrival_time: Option<String>, // 到达时间，格式: HH:MM
    pub departure_time: Option<String>, // 出发时间，格式: HH:MM
    pub stay_duration: Option<String>, // 停留时长，格式: MM分钟
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TimeTableResponse {
    pub train_code: String,
    pub train_type: Option<i16>,
    pub total_seats: i32,
    pub stations: Vec<TimeTableItem>,
}

#[debug_handler]
pub async fn get_time_table(
    State(state): State<AppState>,
    Query(params): Query<TimeTableQueryParams>,
) -> ApiResult<ApiResponse<TimeTableResponse>> {
    // 1. 查询车次信息
    let train = Trains::find()
        .filter(trains::Column::TrainCode.eq(&params.train_code))
        .one(&state.db)
        .await?
        .ok_or_else(|| ApiError::Biz(format!("车次 {} 不存在", params.train_code)))?;

    // 2. 查询该车次的所有站点，按 station_index 排序
    let train_stations_list = TrainStations::find()
        .filter(train_stations::Column::TrainId.eq(train.id))
        .order_by_asc(train_stations::Column::StationIndex)
        .all(&state.db)
        .await?;

    if train_stations_list.is_empty() {
        return Ok(ApiResponse::ok("ok", Some(TimeTableResponse {
            train_code: train.train_code,
            train_type: train.train_type,
            total_seats: train.total_seats,
            stations: Vec::new(),
        })));
    }

    // 3. 批量查询站点名称
    let station_ids: Vec<i32> = train_stations_list.iter()
        .map(|ts| ts.station_id)
        .collect();

    let stations_map: std::collections::HashMap<i32, String> = Stations::find()
        .filter(stations::Column::Id.is_in(station_ids))
        .all(&state.db)
        .await?
        .into_iter()
        .map(|s| (s.id, s.station_name))
        .collect();

    // 4. 构建时刻表数据
    let mut time_table_items = Vec::new();
    
    for ts in train_stations_list.iter() {
        let station_name = stations_map.get(&ts.station_id)
            .cloned()
            .unwrap_or_else(|| format!("未知站点 {}", ts.station_id));

        // 格式化时间
        let arrival_time = ts.arrival_time.map(|t| {
            format!("{:02}:{:02}", t.hour(), t.minute())
        });
        
        let departure_time = ts.departure_time.map(|t| {
            format!("{:02}:{:02}", t.hour(), t.minute())
        });

        // 计算停留时长（如果有到达和出发时间）
        let stay_duration = if let (Some(arr), Some(dep)) = (ts.arrival_time, ts.departure_time) {
            let arr_minutes = arr.hour() * 60 + arr.minute();
            let dep_minutes = dep.hour() * 60 + dep.minute();
            let duration = if dep_minutes >= arr_minutes {
                dep_minutes - arr_minutes
            } else {
                // 跨天情况
                (24 * 60) - arr_minutes + dep_minutes
            };
            Some(format!("{}分钟", duration))
        } else {
            None
        };

        time_table_items.push(TimeTableItem {
            station_id: ts.station_id,
            station_name,
            station_index: ts.station_index,
            arrival_time,
            departure_time,
            stay_duration,
        });
    }

    Ok(ApiResponse::ok("ok", Some(TimeTableResponse {
        train_code: train.train_code,
        train_type: train.train_type,
        total_seats: train.total_seats,
        stations: time_table_items,
    })))
}

