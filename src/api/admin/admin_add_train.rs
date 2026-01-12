use axum::{extract::State, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryFilter, ColumnTrait, ActiveModelTrait, ActiveValue, TransactionTrait};
use crate::app::{AppState, error::{ApiError, ApiResult}, response::ApiResponse};
use crate::entity::{trains, train_stations, prelude::Trains};
use serde::{Deserialize, Serialize};
use crate::app::valid::ValidJson;
use validator::Validate;
use chrono::NaiveTime;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::post(add_train))
}

#[derive(Debug, Deserialize, Validate, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TrainStationInfo {
    #[validate(range(min = 0, message = "站点索引必须大于等于0"))]
    pub station_id: i32,
    #[validate(range(min = 0, message = "站点索引必须大于等于0"))]
    pub station_index: i32,
    pub arrival_time: Option<String>, // 格式: "HH:MM"
    pub departure_time: Option<String>, // 格式: "HH:MM"
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct AddTrainParams {
    #[validate(length(min = 1, max = 32, message = "车次代码长度为1-32"))]
    pub train_code: String,
    pub train_type: Option<i16>,
    #[validate(range(min = 1, message = "总座位数必须大于0"))]
    pub total_seats: i32,
    #[validate(length(min = 2, message = "至少需要2个站点"))]
    pub stations: Vec<TrainStationInfo>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AddTrainResponse {
    pub train_id: i32,
    pub train_code: String,
    pub message: String,
}

fn parse_time(time_str: &str) -> Result<NaiveTime, String> {
    NaiveTime::parse_from_str(time_str, "%H:%M")
        .map_err(|_| format!("时间格式错误，应为 HH:MM，实际: {}", time_str))
}

#[debug_handler]
pub async fn add_train(
    State(state): State<AppState>,
    ValidJson(params): ValidJson<AddTrainParams>,
) -> ApiResult<ApiResponse<AddTrainResponse>> {
    // 检查车次代码是否已存在
    let existing_train = Trains::find()
        .filter(trains::Column::TrainCode.eq(&params.train_code))
        .one(&state.db)
        .await?;
    
    if existing_train.is_some() {
        return Err(ApiError::Biz(format!("车次代码 {} 已存在", params.train_code)));
    }

    // 验证站点索引是否连续且唯一
    let mut indices: Vec<i32> = params.stations.iter().map(|s| s.station_index).collect();
    indices.sort();
    for (i, &idx) in indices.iter().enumerate() {
        if idx != i as i32 {
            return Err(ApiError::Biz(format!("站点索引必须从0开始连续，发现索引 {}", idx)));
        }
    }

    // 验证站点ID是否重复
    let station_ids: Vec<i32> = params.stations.iter().map(|s| s.station_id).collect();
    let unique_station_ids: std::collections::HashSet<i32> = station_ids.iter().cloned().collect();
    if unique_station_ids.len() != station_ids.len() {
        return Err(ApiError::Biz(String::from("站点ID不能重复")));
    }

    // 保存站点数量（在 move 之前）
    let stations_count = params.stations.len();
    let train_code_clone = params.train_code.clone();

    // 开始事务
    let txn = state.db.begin().await?;

    // 1. 创建车次
    let train_active = trains::ActiveModel {
        train_code: ActiveValue::Set(params.train_code.clone()),
        train_type: ActiveValue::Set(params.train_type),
        total_seats: ActiveValue::Set(params.total_seats),
        ..Default::default()
    };

    let train = train_active.insert(&txn).await?;

    // 2. 创建车次站点
    for station_info in params.stations {
        // 解析时间
        let arrival_time = station_info.arrival_time
            .as_ref()
            .map(|s| parse_time(s))
            .transpose()
            .map_err(|e| ApiError::Biz(e))?;
        
        let departure_time = station_info.departure_time
            .as_ref()
            .map(|s| parse_time(s))
            .transpose()
            .map_err(|e| ApiError::Biz(e))?;

        let train_station_active = train_stations::ActiveModel {
            train_id: ActiveValue::Set(train.id),
            station_id: ActiveValue::Set(station_info.station_id),
            station_index: ActiveValue::Set(station_info.station_index),
            arrival_time: ActiveValue::Set(arrival_time),
            departure_time: ActiveValue::Set(departure_time),
            ..Default::default()
        };

        train_station_active.insert(&txn).await?;
    }

    // 提交事务
    txn.commit().await?;
    
    Ok(ApiResponse::ok("车次添加成功", Some(AddTrainResponse {
        train_id: train.id,
        train_code: train.train_code.clone(),
        message: format!("车次 {} 添加成功，共 {} 个站点", train_code_clone, stations_count),
    })))
}

