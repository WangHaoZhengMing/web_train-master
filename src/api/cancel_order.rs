use crate::entity::{
    daily_train_tickets, orders, train_stations, trains, stations,
    prelude::{DailyTrainTickets, Orders, TrainStations, Trains, Stations},
};
use axum::{extract::State, routing, Router, debug_handler};
use sea_orm::{EntityTrait, ActiveModelTrait, Set, TransactionTrait, QueryFilter, ColumnTrait};
use crate::app::{AppState, error::{ApiResult, ApiError}, response::ApiResponse, valid::ValidJson};
use serde::Deserialize;
use validator::Validate;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::post(cancel_order))
}

#[derive(Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct CancelOrderParams {
    pub order_id: i64,
}

#[debug_handler]
pub async fn cancel_order(
    State(state): State<AppState>,
    ValidJson(params): ValidJson<CancelOrderParams>,
) -> ApiResult<ApiResponse<()>> {
    let txn = state.db.begin().await?;

    let order = Orders::find_by_id(params.order_id)
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("订单不存在")))?;

    if let Some(status) = order.status {
        if status != 0 {
             return Err(ApiError::Biz(String::from("订单状态不可取消")));
        }
    }

    // 更新订单状态
    let mut order_active: orders::ActiveModel = order.clone().into();
    order_active.status = Set(Some(1)); // 1: 已取消
    order_active.update(&txn).await?;

    // 恢复库存逻辑
    // 1. 获取起止站ID
    let start_station = Stations::find()
        .filter(stations::Column::StationName.eq(&order.start_station_name))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("起始站信息异常")))?;

    let end_station = Stations::find()
        .filter(stations::Column::StationName.eq(&order.end_station_name))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("终点站信息异常")))?;

    // 2. 获取车次ID (用于查 train_stations 中的 index)
    let train = Trains::find()
        .filter(trains::Column::TrainCode.eq(&order.train_code))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("车次信息异常")))?;

    // 3. 获取起止站的 index
    let start_ts = TrainStations::find()
        .filter(train_stations::Column::TrainId.eq(train.id))
        .filter(train_stations::Column::StationId.eq(start_station.id))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("车次站点异常")))?;
        
    let end_ts = TrainStations::find()
        .filter(train_stations::Column::TrainId.eq(train.id))
        .filter(train_stations::Column::StationId.eq(end_station.id))
        .one(&txn)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("车次站点异常")))?;

    // 4. 获取该车次所有站点映射
     let train_stations_list = TrainStations::find()
        .filter(train_stations::Column::TrainId.eq(train.id))
        .all(&txn)
        .await?;
    
    use std::collections::HashMap;
    let station_index_map: HashMap<i32, i32> = train_stations_list.iter()
        .map(|ts| (ts.station_id, ts.station_index))
        .collect();

    // 5. 找出需要回滚的原子路段
    let segments = DailyTrainTickets::find()
        .filter(daily_train_tickets::Column::Date.eq(order.date))
        .filter(daily_train_tickets::Column::TrainCode.eq(&order.train_code))
        .all(&txn)
        .await?;
    
    for segment in segments {
         let s_idx = station_index_map.get(&segment.start_station_id);
         let e_idx = station_index_map.get(&segment.end_station_id);

         if let (Some(&s), Some(&e)) = (s_idx, e_idx) {
             if s >= start_ts.station_index && e <= end_ts.station_index {
                 let mut active_seg: daily_train_tickets::ActiveModel = segment.into();
                 active_seg.remaining_inventory = Set(active_seg.remaining_inventory.unwrap() + 1);
                 active_seg.update(&txn).await?;
             }
         }
    }

    txn.commit().await?;

    Ok(ApiResponse::ok("ok", None))
}
