export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T | null;
}

export interface Station {
  id: number;
  city_id: number;
  station_name: string;
}

export interface TicketDto {
  id: number;
  trainCode: string;
  startStationId: number;
  endStationId: number;
  startTime: string;
  endTime: string;
  remainingInventory: number;
}

export interface Order {
  id: number;
  train_code: string;
  date: string; // YYYY-MM-DD
  start_station_name: string;
  end_station_name: string;
  user_id: number;
  seat_number: string | null;
  status: number | null;
  create_time: string | null;
}

export interface TimeTableItem {
  stationId: number;
  stationName: string;
  stationIndex: number;
  arrivalTime: string | null;
  departureTime: string | null;
  stayDuration: string | null;
}

export interface TimeTableResponse {
  trainCode: string;
  trainType: number | null;
  totalSeats: number;
  stations: TimeTableItem[];
}

export interface LoginResponse {
  userId: number;
  username: string;
  idCard: string;
  phone: string | null;
}

export interface RegisterResponse {
  userId: number;
  username: string;
  idCard: string;
  phone: string | null;
}

export interface AdminAuthParams {
  password: string;
}

export interface AdminAuthResponse {
  authenticated: boolean;
  message: string;
}

export interface TrainStationInfo {
  stationId: number;
  stationIndex: number;
  arrivalTime?: string;
  departureTime?: string;
}

export interface AddTrainParams {
  trainCode: string;
  trainType?: number;
  totalSeats: number;
  stations: TrainStationInfo[];
}

export interface AddTrainResponse {
  trainId: number;
  trainCode: string;
  message: string;
}

export interface StatsResponse {
  totalUsers: number;
  totalTrains: number;
  totalOrders: number;
  totalDailyTickets: number;
  recentOrders: OrderSummary[];
}

export interface OrderSummary {
  id: number;
  trainCode: string;
  date: string;
  startStationName: string;
  endStationName: string;
  userId: number;
  status: number | null;
  createTime: string | null;
}