import { useState } from 'react';
import { TicketSearch } from '../components/TicketSearch';
import { TicketList } from '../components/TicketList';
import { searchTickets } from '../lib/api';

interface TicketSearchPageProps {
  userId: number;
}

const TicketSearchPage = ({ userId }: TicketSearchPageProps) => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [searchParams, setSearchParams] = useState<{ startStationId: number; endStationId: number; date: string } | null>(null);

  const handleSearch = async (params: { startStationId: number; endStationId: number; date: string }) => {
    try {
      setSearchParams(params);
      const results = await searchTickets(params);
      // Adapt API result to UI format
      const mappedTickets = results.map(t => ({
        id: t.trainCode,
        trainCode: t.trainCode, // 保存原始数据用于购买
        startStationId: t.startStationId,
        endStationId: t.endStationId,
        start: `Station ${t.startStationId}`,
        end: `Station ${t.endStationId}`,
        sTime: new Date(t.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        eTime: new Date(t.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        duration: 'Unknown',
        price: 100,
        seat: t.remainingInventory
      }));
      setTickets(mappedTickets);
    } catch (e) {
      console.error("Search failed", e);
      alert("Search failed: " + e);
    }
  };

  return (
    <>
      {/* Search Form */}
      <TicketSearch onSearch={handleSearch} />

      {/* Table / List */}
      {searchParams && (
        <TicketList 
          tickets={tickets} 
          date={searchParams.date}
          startStationId={searchParams.startStationId}
          endStationId={searchParams.endStationId}
          userId={userId}
        />
      )}
    </>
  );
};

export default TicketSearchPage;

