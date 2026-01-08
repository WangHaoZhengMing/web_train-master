import type { ApiResponse, Station, TicketDto } from './types';

export async function fetchStations(): Promise<Station[]> {
  const response = await fetch('/api/get_all_stations');
  const result: ApiResponse<Station[]> = await response.json();
  if (result.data) {
    return result.data;
  }
  throw new Error(result.err || result.msg || 'Failed to fetch stations');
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
  const result: ApiResponse<TicketDto[]> = await response.json();
  if (result.data) {
    return result.data;
  }
  throw new Error(result.err || result.msg || 'Failed to search tickets');
}
