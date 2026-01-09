use crate::entity::prelude::*;
use crate::entity::users;
use axum::extract::{Path, State};
use axum::{Router, debug_handler, routing};
use sea_orm::prelude::*;
use sea_orm::{ActiveModelTrait, ActiveValue, Condition, IntoActiveModel, QueryOrder, QueryTrait};
use serde::Deserialize;
use validator::Validate;
use crate::app::AppState;
use crate::app::error::{ApiError, ApiResult};
use crate::app::valid::{ValidJson, ValidQuery};
use crate::app::response::ApiResponse;
use bcrypt::{hash, DEFAULT_COST};

pub fn create_router() -> Router<AppState> {
    Router::new()
        .route("/", routing::get(find_page))
        .route("/", routing::post(create))
        .route("/{id}", routing::put(update))
        .route("/{id}", routing::delete(delete))
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct UserQueryParams {
    keyword: Option<String>,
}

#[debug_handler]
async fn find_page(
    State(AppState { db }): State<AppState>,
    ValidQuery(UserQueryParams { keyword }): ValidQuery<UserQueryParams>,
) -> ApiResult<ApiResponse<Vec<users::Model>>> {
    let users_list = Users::find()
        .apply_if(keyword.as_ref(), |query, keyword| {
            query.filter(
                Condition::any()
                    .add(users::Column::Username.contains(keyword))
                    .add(users::Column::IdCard.contains(keyword)),
            )
        })
        .order_by_desc(users::Column::Id)
        .all(&db)
        .await?;

    Ok(ApiResponse::ok("ok", Some(users_list)))
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct UserParams {
    #[validate(length(min = 1, max = 32, message = "用户名长度为1-32"))]
    pub username: String,
    #[validate(length(min = 6, max = 64, message = "密码长度为6-64"))]
    pub password: String,
    #[validate(length(min = 18, max = 18, message = "身份证号长度为18"))]
    pub id_card: String,
    pub phone: Option<String>,
}

#[debug_handler]
async fn create(
    State(AppState { db }): State<AppState>,
    ValidJson(params): ValidJson<UserParams>,
) -> ApiResult<ApiResponse<users::Model>> {
    if params.password.is_empty() {
        return Err(ApiError::Biz(String::from("密码不能为空")));
    }
    
    let password_hash = hash(&params.password, DEFAULT_COST)?;
    
    let active_model = users::ActiveModel {
        username: ActiveValue::Set(params.username),
        password_hash: ActiveValue::Set(password_hash),
        id_card: ActiveValue::Set(params.id_card),
        phone: ActiveValue::Set(params.phone),
        ..Default::default()
    };
    
    let result = active_model.insert(&db).await?;

    Ok(ApiResponse::ok("ok", Some(result)))
}

#[debug_handler]
async fn update(
    State(AppState { db }): State<AppState>,
    Path(id): Path<i64>,
    ValidJson(params): ValidJson<UserParams>,
) -> ApiResult<ApiResponse<users::Model>> {
    let existed_user = Users::find_by_id(id)
        .one(&db)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("待修改的用户不存在")))?;
    
    let mut active_model = existed_user.into_active_model();
    
    // 更新字段
    active_model.username = ActiveValue::Set(params.username);
    active_model.id_card = ActiveValue::Set(params.id_card);
    active_model.phone = ActiveValue::Set(params.phone);
    active_model.id = ActiveValue::Unchanged(id);
    
    // 处理密码
    if !params.password.is_empty() {
        let password_hash = hash(&params.password, DEFAULT_COST)?;
        active_model.password_hash = ActiveValue::Set(password_hash);
    }

    let result = active_model.update(&db).await?;

    Ok(ApiResponse::ok("ok", Some(result)))
}

#[debug_handler]
async fn delete(
    State(AppState { db }): State<AppState>,
    Path(id): Path<i64>,
) -> ApiResult<ApiResponse<()>> {
    let existed_user = Users::find_by_id(id)
        .one(&db)
        .await?
        .ok_or_else(|| ApiError::Biz(String::from("待删除的用户不存在")))?;
    let result = existed_user.delete(&db).await?;
    tracing::info!(
        "Deleted user: {}, affected rows: {}",
        id,
        result.rows_affected
    );

    Ok(ApiResponse::ok("ok", None))
}
