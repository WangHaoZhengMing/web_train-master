use axum::{extract::State, routing, Router, debug_handler, Json};
use crate::app::{AppState, error::{ApiError, ApiResult}, response::ApiResponse};
use serde::{Deserialize, Serialize};

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::post(verify_admin))
}

const ADMIN_PASSWORD: &str = "67756386";

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AdminAuthParams {
    pub password: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AdminAuthResponse {
    pub authenticated: bool,
    pub message: String,
}

#[debug_handler]
pub async fn verify_admin(
    _state: State<AppState>,
    Json(params): Json<AdminAuthParams>,
) -> ApiResult<ApiResponse<AdminAuthResponse>> {
    if params.password == ADMIN_PASSWORD {
        Ok(ApiResponse::ok("验证成功", Some(AdminAuthResponse {
            authenticated: true,
            message: String::from("管理员验证成功"),
        })))
    } else {
        Err(ApiError::Biz(String::from("管理员密码错误")))
    }
}

