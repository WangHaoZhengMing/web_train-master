import type { ApiResponse, Station, TicketDto, Order, TimeTableResponse, LoginResponse, RegisterResponse, AdminAuthParams, AdminAuthResponse, AddTrainParams, AddTrainResponse, StatsResponse } from './types';

export async function fetchStations(): Promise<Station[]> {
  const response = await fetch('/api/get_all_stations');
  
  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to fetch stations: ${response.status} ${response.statusText}. ${errorText}`);
  }
  
  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }
  
  const result: ApiResponse<Station[]> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to fetch stations');
}

export interface SearchTicketParams {
  date: string;
  startStationId: number;
  endStationId: number;
}

export async function searchTickets(params: SearchTicketParams): Promise<TicketDto[]> {
  const queryString = new URLSearchParams({
    date: params.date,
    startStationId: params.startStationId.toString(),
    endStationId: params.endStationId.toString(),
  }).toString();

  const response = await fetch(`/api/search_ticket?${queryString}`);
  
  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to search tickets: ${response.status} ${response.statusText}. ${errorText}`);
  }
  
  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }
  
  const result: ApiResponse<TicketDto[]> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to search tickets');
}
export interface CreateOrderParams {
  userId: number;
  trainCode: string;
  startStationId: number;
  endStationId: number;
  date: string; // 日期字符串，格式: YYYY-MM-DD
}

export async function createOrder(params: CreateOrderParams): Promise<any> {
  const response = await fetch('/api/create_order', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to create order: ${response.status} ${response.statusText}. ${errorText}`);
  }

  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }

  const result: ApiResponse<any> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to create order');
}

export async function getMyOrders(userId: number): Promise<Order[]> {
  const queryString = new URLSearchParams({
    userId: userId.toString(),
  }).toString();

  const response = await fetch(`/api/get_my_order?${queryString}`);
  
  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to get orders: ${response.status} ${response.statusText}. ${errorText}`);
  }
  
  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }
  
  const result: ApiResponse<Order[]> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to get orders');
}

export interface CancelOrderParams {
  orderId: number;
}

export async function cancelOrder(orderId: number): Promise<void> {
  const response = await fetch('/api/cancel_order', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orderId }),
  });

  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to cancel order: ${response.status} ${response.statusText}. ${errorText}`);
  }

  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }

  const result: ApiResponse<void> = await response.json();
  if (result.code === 0) {
    return;
  }
  throw new Error(result.message || 'Failed to cancel order');
}

export async function getTimeTable(trainCode: string): Promise<TimeTableResponse> {
  const queryString = new URLSearchParams({
    trainCode: trainCode,
  }).toString();

  const response = await fetch(`/api/get_time_table?${queryString}`);
  
  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to get time table: ${response.status} ${response.statusText}. ${errorText}`);
  }
  
  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }
  
  const result: ApiResponse<TimeTableResponse> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to get time table');
}

export interface LoginParams {
  username: string;
  password: string;
}

export async function login(params: LoginParams): Promise<LoginResponse> {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to login: ${response.status} ${response.statusText}. ${errorText}`);
  }

  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }

  const result: ApiResponse<LoginResponse> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to login');
}

export interface RegisterParams {
  username: string;
  password: string;
  idCard: string;
  phone?: string;
}

export async function register(params: RegisterParams): Promise<RegisterResponse> {
  const response = await fetch('/api/logon', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  // 检查响应状态
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to register: ${response.status} ${response.statusText}. ${errorText}`);
  }

  // 检查 Content-Type
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }

  const result: ApiResponse<RegisterResponse> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to register');
}

// Admin APIs
export async function verifyAdmin(password: string): Promise<AdminAuthResponse> {
  const response = await fetch('/api/admin/auth', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to verify admin: ${response.status} ${response.statusText}. ${errorText}`);
  }

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }

  const result: ApiResponse<AdminAuthResponse> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to verify admin');
}

export async function getAdminStats(): Promise<StatsResponse> {
  const response = await fetch('/api/admin/stats');

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to get stats: ${response.status} ${response.statusText}. ${errorText}`);
  }

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }

  const result: ApiResponse<StatsResponse> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to get stats');
}

export async function addTrain(params: AddTrainParams): Promise<AddTrainResponse> {
  const response = await fetch('/api/admin/add_train', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to add train: ${response.status} ${response.statusText}. ${errorText}`);
  }

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 100)}`);
  }

  const result: ApiResponse<AddTrainResponse> = await response.json();
  if (result.code === 0 && result.data) {
    return result.data;
  }
  throw new Error(result.message || 'Failed to add train');
}