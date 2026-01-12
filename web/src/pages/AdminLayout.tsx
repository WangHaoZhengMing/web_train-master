import { useState, useEffect } from 'react';
import { verifyAdmin, getAdminStats, addTrain, fetchStations } from '../lib/api';
import type { StatsResponse, Station, AddTrainParams } from '../lib/api';
import { Plus, BarChart3, Train, Users, FileText, Calendar, Shield, LogOut } from 'lucide-react';
import { PanelLeft } from 'lucide-react';

const AdminLayout = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'stats' | 'addTrain'>('stats');
  const [stations, setStations] = useState<Station[]>([]);

  // 添加车次表单状态
  const [trainCode, setTrainCode] = useState('');
  const [trainType, setTrainType] = useState<number | undefined>(undefined);
  const [totalSeats, setTotalSeats] = useState('');
  const [trainStations, setTrainStations] = useState<Array<{
    stationId: number;
    stationIndex: number;
    arrivalTime: string;
    departureTime: string;
  }>>([{ stationId: 0, stationIndex: 0, arrivalTime: '', departureTime: '' }]);

  useEffect(() => {
    // 检查是否已认证
    const adminAuth = localStorage.getItem('adminAuthenticated');
    if (adminAuth === 'true') {
      setIsAuthenticated(true);
      loadStats();
      loadStations();
    }
  }, []);

  const loadStations = async () => {
    try {
      const data = await fetchStations();
      setStations(data);
    } catch (err: any) {
      console.error('Failed to load stations:', err);
    }
  };

  const loadStats = async () => {
    try {
      const data = await getAdminStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || '获取统计信息失败');
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('请输入管理员密码');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await verifyAdmin(password);
      if (result.authenticated) {
        setIsAuthenticated(true);
        localStorage.setItem('adminAuthenticated', 'true');
        await loadStats();
        await loadStations();
      }
    } catch (err: any) {
      setError(err.message || '验证失败，请检查密码');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('adminAuthenticated');
    setPassword('');
    setStats(null);
    // 跳转回首页
    window.location.href = '/';
  };

  const handleAddStation = () => {
    setTrainStations([
      ...trainStations,
      { stationId: 0, stationIndex: trainStations.length, arrivalTime: '', departureTime: '' }
    ]);
  };

  const handleRemoveStation = (index: number) => {
    if (trainStations.length > 1) {
      const newStations = trainStations.filter((_, i) => i !== index);
      // 重新排序索引
      const reindexed = newStations.map((s, i) => ({ ...s, stationIndex: i }));
      setTrainStations(reindexed);
    }
  };

  const handleStationChange = (index: number, field: string, value: string | number) => {
    const newStations = [...trainStations];
    newStations[index] = { ...newStations[index], [field]: value };
    setTrainStations(newStations);
  };

  const handleAddTrain = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!trainCode.trim() || !totalSeats.trim()) {
      setError('请填写车次代码和总座位数');
      return;
    }

    if (trainStations.some(s => s.stationId === 0)) {
      setError('请为所有站点选择站点');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const params: AddTrainParams = {
        trainCode: trainCode.trim(),
        trainType: trainType,
        totalSeats: parseInt(totalSeats),
        stations: trainStations.map(s => ({
          stationId: s.stationId,
          stationIndex: s.stationIndex,
          arrivalTime: s.arrivalTime || undefined,
          departureTime: s.departureTime || undefined,
        })),
      };

      await addTrain(params);
      setError(null);
      alert('车次添加成功！');
      // 重置表单
      setTrainCode('');
      setTrainType(undefined);
      setTotalSeats('');
      setTrainStations([{ stationId: 0, stationIndex: 0, arrivalTime: '', departureTime: '' }]);
      await loadStats();
    } catch (err: any) {
      setError(err.message || '添加车次失败');
    } finally {
      setLoading(false);
    }
  };

  // 登录界面
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-lg shadow-red-500/25 mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-semibold text-slate-900 mb-2">管理员登录</h1>
            <p className="text-slate-500 text-sm">请输入管理员密码以继续</p>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/50 p-8">
            <form onSubmit={handleAuth} className="space-y-6">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                  管理员密码
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入管理员密码"
                  className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all duration-200 text-base"
                  disabled={loading}
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !password.trim()}
                className="w-full py-3.5 bg-red-600 text-white font-medium rounded-2xl hover:bg-red-700 active:scale-[0.98] transition-all duration-200 disabled:bg-slate-300 disabled:cursor-not-allowed disabled:active:scale-100 shadow-lg shadow-red-600/10"
              >
                {loading ? '验证中...' : '登录'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // 管理员主界面
  return (
    <div className="flex h-screen w-screen bg-white font-sans text-slate-900 overflow-hidden antialiased">
      {/* 左侧边栏 */}
      <div className="w-[240px] flex-shrink-0 bg-slate-50/50 border-r border-slate-200 flex flex-col">
        {/* Header */}
        <div className="h-14 flex items-center px-4 border-b border-slate-200">
          <div className="w-6 h-6 bg-red-600 rounded flex items-center justify-center mr-2 shadow-sm">
            <Shield className="text-white w-4 h-4" />
          </div>
          <div className="flex-1 leading-tight">
            <div className="text-xs font-semibold text-slate-900">管理员面板</div>
            <div className="text-[10px] text-slate-500">Admin Panel</div>
          </div>
        </div>

        {/* 菜单 */}
        <div className="flex-1 overflow-y-auto py-2 px-2">
          <button
            onClick={() => setActiveTab('stats')}
            className={`w-full flex items-center px-2 py-1.5 rounded-md transition-colors mb-1 ${
              activeTab === 'stats'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">统计信息</span>
          </button>

          <button
            onClick={() => setActiveTab('addTrain')}
            className={`w-full flex items-center px-2 py-1.5 rounded-md transition-colors ${
              activeTab === 'addTrain'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Plus className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">添加车次</span>
          </button>
        </div>

        {/* Footer - 退出登录 */}
        <div className="p-2 border-t border-slate-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-2 py-1.5 rounded-md text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            <span className="text-sm font-medium">退出管理员</span>
          </button>
        </div>
      </div>

      {/* 右侧主内容 */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <div className="h-14 border-b border-slate-100 flex items-center justify-between px-6 bg-white shrink-0">
          <div className="flex items-center text-sm">
            <button className="mr-4 text-slate-400 hover:text-slate-600">
              <PanelLeft className="w-4 h-4" />
            </button>
            <span className="text-slate-400">管理员</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-900 font-medium">
              {activeTab === 'stats' ? '统计信息' : '添加车次'}
            </span>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          {/* 统计信息 */}
          {activeTab === 'stats' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">总用户数</p>
                      <p className="text-2xl font-bold text-slate-900">{stats.totalUsers}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">总车次数</p>
                      <p className="text-2xl font-bold text-slate-900">{stats.totalTrains}</p>
                    </div>
                    <Train className="w-8 h-8 text-green-500" />
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">总订单数</p>
                      <p className="text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
                    </div>
                    <FileText className="w-8 h-8 text-purple-500" />
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">每日车票数</p>
                      <p className="text-2xl font-bold text-slate-900">{stats.totalDailyTickets}</p>
                    </div>
                    <Calendar className="w-8 h-8 text-orange-500" />
                  </div>
                </div>
              </div>

              {/* 最近订单 */}
              {stats.recentOrders.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">最近订单</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-2 px-4 text-sm font-medium text-slate-700">订单ID</th>
                          <th className="text-left py-2 px-4 text-sm font-medium text-slate-700">车次</th>
                          <th className="text-left py-2 px-4 text-sm font-medium text-slate-700">日期</th>
                          <th className="text-left py-2 px-4 text-sm font-medium text-slate-700">路线</th>
                          <th className="text-left py-2 px-4 text-sm font-medium text-slate-700">用户ID</th>
                          <th className="text-left py-2 px-4 text-sm font-medium text-slate-700">状态</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentOrders.map((order) => (
                          <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-2 px-4 text-sm text-slate-900">{order.id}</td>
                            <td className="py-2 px-4 text-sm text-slate-900">{order.trainCode}</td>
                            <td className="py-2 px-4 text-sm text-slate-600">{order.date}</td>
                            <td className="py-2 px-4 text-sm text-slate-600">
                              {order.startStationName} → {order.endStationName}
                            </td>
                            <td className="py-2 px-4 text-sm text-slate-600">{order.userId}</td>
                            <td className="py-2 px-4 text-sm text-slate-600">{order.status ?? '未知'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 添加车次表单 */}
          {activeTab === 'addTrain' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-6">添加新车次</h3>
              
              {error && (
                <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleAddTrain} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      车次代码 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={trainCode}
                      onChange={(e) => setTrainCode(e.target.value)}
                      placeholder="例如: G101"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      车次类型
                    </label>
                    <input
                      type="number"
                      value={trainType || ''}
                      onChange={(e) => setTrainType(e.target.value ? parseInt(e.target.value) : undefined)}
                      placeholder="可选"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      总座位数 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={totalSeats}
                      onChange={(e) => setTotalSeats(e.target.value)}
                      placeholder="例如: 1000"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-slate-700">
                      站点信息 <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAddStation}
                      className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4 inline mr-1" />
                      添加站点
                    </button>
                  </div>

                  <div className="space-y-3">
                    {trainStations.map((station, index) => (
                      <div key={index} className="flex items-center space-x-2 p-3 bg-slate-50 rounded-lg">
                        <div className="flex-1">
                          <select
                            value={station.stationId}
                            onChange={(e) => handleStationChange(index, 'stationId', parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                            required
                          >
                            <option value={0}>选择站点</option>
                            {stations.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.station_name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="w-24">
                          <input
                            type="text"
                            value={station.arrivalTime}
                            onChange={(e) => handleStationChange(index, 'arrivalTime', e.target.value)}
                            placeholder="到达时间"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm"
                          />
                        </div>
                        <div className="w-24">
                          <input
                            type="text"
                            value={station.departureTime}
                            onChange={(e) => handleStationChange(index, 'departureTime', e.target.value)}
                            placeholder="出发时间"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm"
                          />
                        </div>
                        {trainStations.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveStation(index)}
                            className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            删除
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">时间格式: HH:MM (例如: 08:30)</p>
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTrainCode('');
                      setTrainType(undefined);
                      setTotalSeats('');
                      setTrainStations([{ stationId: 0, stationIndex: 0, arrivalTime: '', departureTime: '' }]);
                      setError(null);
                    }}
                    className="px-6 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    重置
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
                  >
                    {loading ? '添加中...' : '添加车次'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;

