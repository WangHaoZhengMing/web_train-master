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
