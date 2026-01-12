use axum::{extract::State, routing, Router, debug_handler};
use sea_orm::{EntityTrait, QueryFilter, ColumnTrait, ActiveModelTrait, ActiveValue};
use crate::app::{AppState, error::{ApiError, ApiResult}, response::ApiResponse};
use crate::entity::{users, prelude::Users};
use serde::{Deserialize, Serialize};
use bcrypt::{hash, DEFAULT_COST};
use validator::Validate;
use crate::app::valid::ValidJson;

pub fn create_router() -> Router<AppState> {
    Router::new().route("/", routing::post(register))
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct RegisterParams {
    #[validate(length(min = 1, max = 32, message = "用户名长度为1-32"))]
    pub username: String,
    #[validate(length(min = 6, max = 64, message = "密码长度为6-64"))]
    pub password: String,
    #[validate(length(min = 18, max = 18, message = "身份证号长度为18"))]
    pub id_card: String,
    pub phone: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RegisterResponse {
    pub user_id: i64,
    pub username: String,
    pub id_card: String,
    pub phone: Option<String>,
}

#[debug_handler]
pub async fn register(
    State(state): State<AppState>,
    ValidJson(params): ValidJson<RegisterParams>,
) -> ApiResult<ApiResponse<RegisterResponse>> {
    // 检查用户名是否已存在
    let existing_user = Users::find()
        .filter(users::Column::Username.eq(&params.username))
        .one(&state.db)
        .await?;
    
    if existing_user.is_some() {
        return Err(ApiError::Biz(String::from("用户名已存在")));
    }

    // 检查身份证号是否已存在
    let existing_id_card = Users::find()
        .filter(users::Column::IdCard.eq(&params.id_card))
        .one(&state.db)
        .await?;
    
    if existing_id_card.is_some() {
        return Err(ApiError::Biz(String::from("身份证号已被注册")));
    }

    // 哈希密码
    let password_hash = hash(&params.password, DEFAULT_COST)
        .map_err(|_| ApiError::Biz(String::from("密码加密失败")))?;

    // 创建新用户
    let active_model = users::ActiveModel {
        username: ActiveValue::Set(params.username.clone()),
        password_hash: ActiveValue::Set(password_hash),
        id_card: ActiveValue::Set(params.id_card.clone()),
        phone: ActiveValue::Set(params.phone.clone()),
        ..Default::default()
    };

    let user = active_model.insert(&state.db).await?;

    Ok(ApiResponse::ok("注册成功", Some(RegisterResponse {
        user_id: user.id,
        username: user.username,
        id_card: user.id_card,
        phone: user.phone,
    })))
}

