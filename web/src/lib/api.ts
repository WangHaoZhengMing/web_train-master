import type { ApiResponse, Station, TicketDto, Order, TimeTableResponse } from './types';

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