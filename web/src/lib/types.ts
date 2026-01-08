export interface ApiResponse<T> {
  msg: string;
  data: T | null;
  err: string | null;
}

export interface Station {
  id: number;
  cityId: number;
  stationName: string;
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
