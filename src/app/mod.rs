use crate::config;
use axum::Router;
use sea_orm::DatabaseConnection;

mod database;
pub mod error;
mod json;
mod latency;
mod logger;
mod path;
mod query;
pub mod response;
mod server;
pub mod valid;
#[derive(Clone)]
pub struct AppState {
    pub db: DatabaseConnection,
}

impl AppState {
    pub fn new(db: DatabaseConnection) -> Self {
        Self { db }
    }
}

pub async fn run(router: Router<AppState>) -> anyhow::Result<()> {
    logger::init();

    tracing::info!("Starting app server...");

    let db = database::init().await?;
    let state = AppState::new(db);
    let server = server::Server::new(config::get().server());

    server.start(state, router).await
}
