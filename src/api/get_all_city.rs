use axum::{extract::State, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryOrder};
use crate::app::{AppState, error::ApiResult, response::ApiResponse};
use crate::entity::{cities, prelude::Cities};

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::get(get_all_city))
}

#[debug_handler]
pub async fn get_all_city( State(state): State<AppState>) -> ApiResult<ApiResponse<Vec<cities::Model>>> {
    let cities = Cities::find()
        .order_by_asc(cities::Column::Id)
        .all(&state.db)
        .await?;

    Ok(ApiResponse::ok("ok", Some(cities)))
}
