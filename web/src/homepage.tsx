import { useState } from 'react';
import { PanelLeft } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TicketSearch } from './components/TicketSearch';
import { TicketList } from './components/TicketList';
import { Toggle } from './components/ui/Toggle';
import { searchTickets } from './lib/api';

// Adapter to match TicketList expected props for now, or update TicketList
// The current TicketList expects: id, start, end, sTime, eTime, duration, price, seat
// The API returns: id, trainCode, startStationId, endStationId, startTime, endTime, remainingInventory
// We should update TicketList to use TicketDto. But let's first update homepage.

const ShadcnTrainSystem = () => {
  const [highSpeed, setHighSpeed] = useState(false);
  const [student, setStudent] = useState(false);
  const [tickets, setTickets] = useState<any[]>([]); // Use any[] temporarily or map it

  const handleSearch = async (params: { startStationId: number; endStationId: number; date: string }) => {
      try {
          const results = await searchTickets(params);
          // Adapt API result to UI format
          // Note: API doesn't return station names (only IDs) or price/duration yet.
          // We'll mock some display data for now or fetch station names.
          // Ideally TicketDto should include station names or we lookup from stations list.
          // For now, let's just map what we have.
           const mappedTickets = results.map(t => ({
              id: t.trainCode, // Use trainCode as ID for display
              start: `Station ${t.startStationId}`, // Placeholder
              end: `Station ${t.endStationId}`, // Placeholder
              sTime: new Date(t.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              eTime: new Date(t.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              duration: 'Unknown', // Calculate if possible
              price: 100, // API doesn't return price
              seat: t.remainingInventory
          }));
          setTickets(mappedTickets);
      } catch (e) {
          console.error("Search failed", e);
          alert("Search failed: " + e);
      }
  };

  return (
    <div className="flex h-screen w-screen bg-white font-sans text-slate-900 overflow-hidden antialiased">
      
      {/* ================= 左侧侧边栏 (Sidebar) ================= */}
      <Sidebar />

      {/* ================= 右侧主内容 (Main) ================= */}
      <div className="flex-1 flex flex-col bg-white">
        
        {/* 1. Header (Breadcrumb & Toggles) */}
        <div className="h-14 border-b border-slate-100 flex items-center justify-between px-6 bg-white">
          <div className="flex items-center text-sm">
            <button className="mr-4 text-slate-400 hover:text-slate-600">
              <PanelLeft className="w-4 h-4" />
            </button>
            <span className="text-slate-400">首页</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-400">票务中心</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-900 font-medium">车票查询</span>
          </div>

          {/* The Toggles from your screenshot */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Toggle checked={highSpeed} onChange={setHighSpeed} />
              <span className="text-sm text-slate-600">只看高铁</span>
            </div>
            <div className="flex items-center space-x-2">
              <Toggle checked={student} onChange={setStudent} />
              <span className="text-sm text-slate-600">学生票</span>
            </div>
          </div>
        </div>

        {/* 2. Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          
          {/* Search Form (Minimalist) */}
          <TicketSearch onSearch={handleSearch} />

          {/* Table / List */}
          <TicketList tickets={tickets} />

        </div>
      </div>
    </div>
  );
};

export default ShadcnTrainSystem;