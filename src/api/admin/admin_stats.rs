use axum::{extract::State, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryOrder};
use crate::app::{AppState, error::ApiResult, response::ApiResponse};
use crate::entity::{orders, prelude::{Orders, Trains, Users, DailyTrainTickets}};
use serde::Serialize;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::get(get_stats))
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StatsResponse {
    pub total_users: i64,
    pub total_trains: i64,
    pub total_orders: i64,
    pub total_daily_tickets: i64,
    pub recent_orders: Vec<OrderSummary>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OrderSummary {
    pub id: i64,
    pub train_code: String,
    pub date: String,
    pub start_station_name: String,
    pub end_station_name: String,
    pub user_id: i64,
    pub status: Option<i16>,
    pub create_time: Option<String>,
}

#[debug_handler]
pub async fn get_stats(
    State(state): State<AppState>,
) -> ApiResult<ApiResponse<StatsResponse>> {
    // 统计用户数
    let all_users = Users::find().all(&state.db).await?;
    let total_users = all_users.len() as i64;

    // 统计车次数
    let all_trains = Trains::find().all(&state.db).await?;
    let total_trains = all_trains.len() as i64;

    // 统计订单数
    let all_orders = Orders::find().all(&state.db).await?;
    let total_orders = all_orders.len() as i64;

    // 统计每日车票数
    let all_daily_tickets = DailyTrainTickets::find().all(&state.db).await?;
    let total_daily_tickets = all_daily_tickets.len() as i64;

    // 获取最近的10个订单
    let mut recent_orders_list = Orders::find()
        .order_by_desc(orders::Column::Id)
        .all(&state.db)
        .await?;
    
    // 只取前10个
    if recent_orders_list.len() > 10 {
        recent_orders_list.truncate(10);
    }

    let recent_orders: Vec<OrderSummary> = recent_orders_list
        .into_iter()
        .map(|order| OrderSummary {
            id: order.id,
            train_code: order.train_code,
            date: order.date.to_string(),
            start_station_name: order.start_station_name,
            end_station_name: order.end_station_name,
            user_id: order.user_id,
            status: order.status,
            create_time: order.create_time.map(|dt| dt.format("%Y-%m-%d %H:%M:%S").to_string()),
        })
        .collect();

    Ok(ApiResponse::ok("ok", Some(StatsResponse {
        total_users,
        total_trains,
        total_orders,
        total_daily_tickets,
        recent_orders,
    })))
}

