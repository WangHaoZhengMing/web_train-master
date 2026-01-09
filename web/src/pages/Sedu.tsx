import { useState } from 'react';
import { getTimeTable } from '../lib/api';
import type { TimeTableResponse } from '../lib/types';

const Sedu = () => {
  const [trainCode, setTrainCode] = useState('');
  const [timeTable, setTimeTable] = useState<TimeTableResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!trainCode.trim()) {
      setError('请输入车次代码');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getTimeTable(trainCode.trim().toUpperCase());
      setTimeTable(data);
    } catch (err: any) {
      setError(err.message || '查询失败');
      setTimeTable(null);
      console.error('Failed to fetch time table:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">列车时刻表</h2>
      
      {/* 搜索框 */}
      <div className="flex items-center space-x-2 max-w-md">
        <input
          type="text"
          value={trainCode}
          onChange={(e) => setTrainCode(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="请输入车次代码，如：G101"
          className="flex-1 px-4 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
        >
          {loading ? '查询中...' : '查询'}
        </button>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="p-4 bg-red-50 text-red-800 rounded-md border border-red-200">
          {error}
        </div>
      )}

      {/* 时刻表内容 */}
      {timeTable && (
        <div className="space-y-4">
          {/* 车次信息 */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <div className="flex items-center space-x-4">
              <div>
                <span className="text-2xl font-bold text-slate-900">{timeTable.trainCode}</span>
              </div>
              <div className="text-sm text-slate-600">
                <span>总座位数: {timeTable.totalSeats}</span>
              </div>
            </div>
          </div>

          {/* 时刻表 */}
          {timeTable.stations.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 text-slate-600 font-medium border-b">
                  <tr>
                    <th className="py-3 px-4 text-left">序号</th>
                    <th className="py-3 px-4 text-left">站点</th>
                    <th className="py-3 px-4 text-center">到达时间</th>
                    <th className="py-3 px-4 text-center">出发时间</th>
                    <th className="py-3 px-4 text-center">停留</th>
                  </tr>
                </thead>
                <tbody>
                  {timeTable.stations.map((station, index) => (
                    <tr key={station.stationId} className="border-b hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-slate-500">{station.stationIndex + 1}</td>
                      <td className="py-3 px-4 font-medium">{station.stationName}</td>
                      <td className="py-3 px-4 text-center">
                        {station.arrivalTime ? (
                          <span className="text-slate-700">{station.arrivalTime}</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {station.departureTime ? (
                          <span className="text-slate-700 font-medium">{station.departureTime}</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500">
                        {station.stayDuration || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-lg border border-slate-200">
              该车次暂无站点信息
            </div>
          )}
        </div>
      )}

      {/* 初始提示 */}
      {!timeTable && !error && !loading && (
        <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-lg border border-slate-200">
          <p>请输入车次代码查询时刻表</p>
          <p className="text-sm mt-2 text-slate-400">例如：G101, D123, K456</p>
        </div>
      )}
    </div>
  );
};

export default Sedu;

