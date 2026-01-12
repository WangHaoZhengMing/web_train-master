import { useState } from 'react';
import { createOrder } from '../lib/api';

export interface Ticket {
  id: string;
  trainCode?: string; // 用于购买
  startStationId?: number; // 用于购买
  endStationId?: number; // 用于购买
  start: string;
  end: string;
  sTime: string;
  eTime: string;
  duration: string;
  price: number;
  seat: number;
}

interface TicketListProps {
  tickets: Ticket[];
  date: string;
  startStationId: number;
  endStationId: number;
  userId: number;
}

export const TicketList = ({ tickets, date, startStationId, endStationId, userId }: TicketListProps) => {
  const [loading, setLoading] = useState<string | null>(null); // 记录正在加载的票ID

  const handlePurchase = async (ticket: Ticket) => {
    if (!ticket.trainCode || ticket.seat === 0) {
      return;
    }

    const ticketStartStationId = ticket.startStationId ?? startStationId;
    const ticketEndStationId = ticket.endStationId ?? endStationId;

    setLoading(ticket.id);
    try {
      await createOrder({
        userId: userId,
        trainCode: ticket.trainCode,
        startStationId: ticketStartStationId,
        endStationId: ticketEndStationId,
        date: date,
      });
      alert('购票成功！');
      // 可以在这里刷新列表或更新状态
    } catch (error: any) {
      let errorMessage = error.message || '未知错误';
      // 如果是用户不存在的错误，提供更友好的提示
      if (errorMessage.includes('foreign key constraint') || errorMessage.includes('用户')) {
        errorMessage = '用户不存在，请先创建用户或登录';
      }
      alert('购票失败: ' + errorMessage);
    } finally {
      setLoading(null);
    }
  };
  return (
    <div className="max-w-3xl">
      <div className="border rounded-md border-slate-200 overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
          <div className="col-span-2">Train</div>
          <div className="col-span-4">Schedule</div>
          <div className="col-span-2">Duration</div>
          <div className="col-span-2 text-right">Price</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-slate-100">
          {tickets.map((t) => (
            <div key={t.id} className="grid grid-cols-12 gap-4 px-4 py-3 items-center hover:bg-slate-50/50 transition-colors group">
              <div className="col-span-2">
                <div className="text-sm font-medium text-slate-900">{t.id}</div>
              </div>
              <div className="col-span-4">
                <div className="flex items-center space-x-2 text-sm text-slate-700">
                  <span>{t.sTime}</span>
                  <span className="text-slate-300">→</span>
                  <span>{t.eTime}</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{t.start} - {t.end}</div>
              </div>
              <div className="col-span-2">
                <div className="text-sm text-slate-500">{t.duration}</div>
              </div>
              <div className="col-span-2 text-right">
                <span className="text-sm font-medium text-slate-900">¥{t.price}</span>
                {t.seat === 0 && <span className="ml-2 text-[10px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded">Sold Out</span>}
              </div>
              <div className="col-span-2 text-right">
                {t.seat === 0 ? (
                  <button
                    disabled
                    className="px-3 py-1.5 text-xs font-medium text-slate-400 bg-slate-100 rounded-md cursor-not-allowed"
                  >
                    候补
                  </button>
                ) : (
                  <button
                    onClick={() => handlePurchase(t)}
                    disabled={loading === t.id}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                  >
                    {loading === t.id ? '购买中...' : '购买'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
