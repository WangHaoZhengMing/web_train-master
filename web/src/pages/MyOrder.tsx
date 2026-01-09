import { useState, useEffect } from 'react';
import { getMyOrders } from '../lib/api';
import type { Order } from '../lib/types';

const MyOrder = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 暂时使用硬编码的用户 ID，后续可以从用户上下文获取
  const userId = 1;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getMyOrders(userId);
        setOrders(data);
      } catch (err: any) {
        setError(err.message || '获取订单失败');
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId]);

  const getStatusText = (status: number | null) => {
    switch (status) {
      case 0:
        return { text: '已支付', className: 'bg-green-100 text-green-700' };
      case 1:
        return { text: '已取消', className: 'bg-red-100 text-red-700' };
      case 2:
        return { text: '待支付', className: 'bg-yellow-100 text-yellow-700' };
      default:
        return { text: '未知', className: 'bg-slate-100 text-slate-700' };
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('zh-CN', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
      });
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateTimeStr: string | null) => {
    if (!dateTimeStr) return '-';
    try {
      const date = new Date(dateTimeStr);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateTimeStr;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">我的订单</h2>
        <div className="border rounded-lg p-8 text-center text-slate-500">
          加载中...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">我的订单</h2>
        <div className="border rounded-lg p-8 text-center text-red-500 bg-red-50">
          {error}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">我的订单</h2>
        <div className="border rounded-lg p-8 text-center text-slate-500 bg-slate-50">
          暂无订单
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">我的订单</h2>
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 font-medium border-b">
            <tr>
              <th className="py-3 px-4">订单号</th>
              <th className="py-3 px-4">车次</th>
              <th className="py-3 px-4">日期</th>
              <th className="py-3 px-4">行程</th>
              <th className="py-3 px-4">座位</th>
              <th className="py-3 px-4">状态</th>
              <th className="py-3 px-4">创建时间</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const statusInfo = getStatusText(order.status);
              return (
                <tr key={order.id} className="border-b hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono">ORD-{order.id}</td>
                  <td className="py-3 px-4 font-medium">{order.train_code}</td>
                  <td className="py-3 px-4">{formatDate(order.date)}</td>
                  <td className="py-3 px-4">
                    {order.start_station_name} → {order.end_station_name}
                  </td>
                  <td className="py-3 px-4">{order.seat_number || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs ${statusInfo.className}`}>
                      {statusInfo.text}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {formatDateTime(order.create_time)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyOrder;

