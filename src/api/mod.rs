use axum::Router;
use crate::app::AppState;

mod cancel_order;
mod get_all_city;
mod get_all_stations;
mod get_my_order;
mod get_time_table;
mod create_order;
mod search_ticket;
mod login;
mod logon;

mod user;
mod admin;
// mod auth;

pub fn create_router() -> Router<AppState> {
    Router::new()
        .nest(
            "/api",
            Router::new()
                .nest("/users", user::create_router())
                .nest("/get_my_order", get_my_order::create_router())
                .nest("/get_all_city", get_all_city::create_router())
                .nest("/get_all_stations", get_all_stations::create_router())
                .nest("/get_time_table", get_time_table::create_router())
                .nest("/create_order", create_order::create_router())
                .nest("/cancel_order", cancel_order::create_router())
                .nest("/search_ticket", search_ticket::create_router())
                .nest("/login", login::create_router())
                .nest("/logon", logon::create_router())
                .nest("/admin", admin::create_router())
                // .route_layer(get_auth_layer())
                // .nest("/auth", auth::create_router())
                // .fallback(async || -> ApiResult<()> {
                //     tracing::warn!("Not found");
                //     Err(ApiError::NotFound)
                // })
        )
        // .nest(
        //     "/static",
        //     Router::new()
        //         .route("/{*file}", routing::get(static_assets_handler))
        //         .route_layer(CompressionLayer::new())
        // )
        // .method_not_allowed_fallback(async || -> ApiResult<()> {
        //     tracing::warn!("Method not allowed");
        //     Err(ApiError::MethodNotAllowed)
        // })
        // .fallback(index_handler)
}