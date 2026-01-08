import { useState, useEffect } from 'react';
import { fetchStations } from '../lib/api';
import type { Station } from '../lib/types';

interface TicketSearchProps {
  onSearch: (params: { startStationId: number; endStationId: number; date: string }) => void;
}

export const TicketSearch = ({ onSearch }: TicketSearchProps) => {
    const [stations, setStations] = useState<Station[]>([]);
    const [fromStationId, setFromStationId] = useState<number | ''>('');
    const [toStationId, setToStationId] = useState<number | ''>('');
    const [date, setDate] = useState('2023-10-02');

    useEffect(() => {
        fetchStations().then(setStations).catch(console.error);
    }, []);

    const handleSearch = () => {
        if (fromStationId && toStationId && date) {
            onSearch({
                startStationId: Number(fromStationId),
                endStationId: Number(toStationId),
                date
            });
        }
    };

    return (
        <div className="max-w-3xl mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Search Tickets</h2>
            <div className="flex items-center space-x-2 mb-4">
              <div className="flex-1 relative">
                 <select 
                    className="w-full pl-3 pr-3 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all"
                    value={fromStationId}
                    onChange={(e) => setFromStationId(Number(e.target.value))}
                 >
                    <option value="">From</option>
                    {stations.map(s => <option key={s.id} value={s.id}>{s.stationName}</option>)}
                 </select>
              </div>
              <span className="text-slate-300">→</span>
              <div className="flex-1 relative">
                 <select 
                    className="w-full pl-3 pr-3 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all"
                    value={toStationId}
                    onChange={(e) => setToStationId(Number(e.target.value))}
                 >
                    <option value="">To</option>
                    {stations.map(s => <option key={s.id} value={s.id}>{s.stationName}</option>)}
                 </select>
              </div>
              <div className="flex-1 relative">
                 <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-3 pr-3 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all" 
                />
              </div>
              <button 
                onClick={handleSearch}
                className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800 transition-colors"
              >
                Search
              </button>
            </div>
          </div>
    )
} 
