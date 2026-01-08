export interface Ticket {
    id: string;
    start: string;
    end: string;
    sTime: string;
    eTime: string;
    duration: string;
    price: number;
    seat: number;
}

export const TicketList = ({ tickets }: { tickets: Ticket[] }) => {
    return (
        <div className="max-w-3xl">
            <div className="border rounded-md border-slate-200 overflow-hidden">
               {/* Table Header */}
               <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <div className="col-span-2">Train</div>
                  <div className="col-span-4">Schedule</div>
                  <div className="col-span-3">Duration</div>
                  <div className="col-span-3 text-right">Price</div>
               </div>

               {/* Table Body */}
               <div className="divide-y divide-slate-100">
                 {tickets.map((t) => (
                   <div key={t.id} className="grid grid-cols-12 gap-4 px-4 py-3 items-center hover:bg-slate-50/50 transition-colors cursor-pointer group">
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
                      <div className="col-span-3">
                         <div className="text-sm text-slate-500">{t.duration}</div>
                      </div>
                      <div className="col-span-3 text-right">
                         <span className="text-sm font-medium text-slate-900">¥{t.price}</span>
                         {t.seat === 0 && <span className="ml-2 text-[10px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded">Sold Out</span>}
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          </div>
    )
}
