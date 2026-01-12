mod admin_add_train;
mod admin_stats;
mod admin_auth;

use axum::Router;
use crate::app::AppState;

pub fn create_router() -> Router<AppState> {
    Router::new()
        .nest("/add_train", admin_add_train::create_router())
        .nest("/stats", admin_stats::create_router())
        .nest("/auth", admin_auth::create_router())
}

