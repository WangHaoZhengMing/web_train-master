use axum::{extract::{State, Query}, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryFilter, ColumnTrait, QueryOrder};
use crate::app::{AppState, error::ApiResult, response::ApiResponse};
use crate::entity::{orders, prelude::Orders};
use serde::Deserialize;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::get(get_my_order))
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OrderQueryParams {
    pub user_id: i64,
}

#[debug_handler]
pub async fn get_my_order(
    State(state): State<AppState>,
    Query(params): Query<OrderQueryParams>,
) -> ApiResult<ApiResponse<Vec<orders::Model>>> {
    let orders = Orders::find()
        .filter(orders::Column::UserId.eq(params.user_id))
        .order_by_desc(orders::Column::CreateTime)
        .all(&state.db)
        .await?;

    Ok(ApiResponse::ok("ok", Some(orders)))
}
