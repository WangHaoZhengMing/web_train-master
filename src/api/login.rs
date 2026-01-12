use axum::{extract::State, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryFilter, ColumnTrait};
use tracing::info;
use crate::app::{AppState, error::{ApiError, ApiResult}, response::ApiResponse};
use crate::entity::{users, prelude::Users};
use serde::{Deserialize, Serialize};
use bcrypt::verify;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::post(login))
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoginParams {
    pub username: String,
    pub password: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LoginResponse {
    pub user_id: i64,
    pub username: String,
    pub id_card: String,
    pub phone: Option<String>,
}

#[debug_handler]
pub async fn login(
    State(state): State<AppState>,
    axum::Json(params): axum::Json<LoginParams>,
) -> ApiResult<ApiResponse<LoginResponse>> {
    // 查找用户
    let user = Users::find()
        .filter(users::Column::Username.eq(&params.username))
        .one(&state.db)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("用户名或密码错误")))?;

    // info!("current user password is {}",&user.password_hash);

    // 验证密码
    let password_valid = verify(&params.password, &user.password_hash)
        .map_err(|_| ApiError::Biz(String::from("密码验证失败")))?;

    if !password_valid {
        return Err(ApiError::Biz(String::from("用户名或密码错误")));
    }

    Ok(ApiResponse::ok("登录成功", Some(LoginResponse {
        user_id: user.id,
        username: user.username,
        id_card: user.id_card,
        phone: user.phone,
    })))
}

