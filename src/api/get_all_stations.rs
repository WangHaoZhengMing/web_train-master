use axum::{extract::State, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryOrder};
use crate::app::{AppState, error::ApiResult, response::ApiResponse};
use crate::entity::{stations, prelude::Stations};

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::get(get_all_stations))
}

#[debug_handler]
pub async fn get_all_stations( State(state): State<AppState>) -> ApiResult<ApiResponse<Vec<stations::Model>>> {
    let stations = Stations::find()
        .order_by_asc(stations::Column::Id)
        .all(&state.db)
        .await?;

    Ok(ApiResponse::ok("ok", Some(stations)))
}
