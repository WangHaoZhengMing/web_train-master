import { useState } from 'react';
import { PanelLeft } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Toggle } from './components/ui/Toggle';
// 导入所有页面组件
import TicketSearchPage from './pages/TicketSearchPage';
import History from './pages/History';
import Star from './pages/Star';
import AdvancedSetting from './pages/AdvancedSetting';
import MyOrder from './pages/MyOrder';
import Sedu from './pages/Sedu';
import Sys from './pages/Sys';
import type { LoginResponse } from './lib/api';

type TabType = 'search' | 'history' | 'star' | 'advanced' | 'order' | 'schedule' | 'system';

interface ShadcnTrainSystemProps {
  user: LoginResponse;
  onLogout: () => void;
}

const ShadcnTrainSystem = ({ user, onLogout }: ShadcnTrainSystemProps) => {
  const [activeTab, setActiveTab] = useState<TabType>('search');
  const [highSpeed, setHighSpeed] = useState(false);
  const [student, setStudent] = useState(false);

  // 根据 activeTab 获取页面标题
  const getPageTitle = () => {
    const titles: Record<TabType, string> = {
      search: '车票查询',
      history: '历史记录',
      star: '收藏路线',
      advanced: '高级设置',
      order: '我的订单',
      schedule: '时刻表',
      system: '系统配置'
    };
    return titles[activeTab];
  };

  // 根据 activeTab 渲染不同的页面
  const renderPage = () => {
    switch (activeTab) {
      case 'search':
        return <TicketSearchPage userId={user.userId} />;
      case 'history':
        return <History />;
      case 'star':
        return <Star />;
      case 'advanced':
        return <AdvancedSetting />;
      case 'order':
        return <MyOrder userId={user.userId} />;
      case 'schedule':
        return <Sedu />;
      case 'system':
        return <Sys />;
      default:
        return <TicketSearchPage />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-white font-sans text-slate-900 overflow-hidden antialiased">
      
      {/* ================= 左侧侧边栏 (Sidebar) ================= */}
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        user={user} 
        onLogout={onLogout}
      />

      {/* ================= 右侧主内容 (Main) ================= */}
      <div className="flex-1 flex flex-col bg-white">
        
        {/* 1. Header (Breadcrumb & Toggles) */}
        <div className="h-14 border-b border-slate-100 flex items-center justify-between px-6 bg-white shrink-0">
          <div className="flex items-center text-sm">
            <button className="mr-4 text-slate-400 hover:text-slate-600">
              <PanelLeft className="w-4 h-4" />
            </button>
            <span className="text-slate-400">首页</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-900 font-medium">{getPageTitle()}</span>
          </div>

          {/* The Toggles from your screenshot - 只在车票查询页面显示 */}
          {activeTab === 'search' && (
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
          )}
        </div>

        {/* 2. Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          {renderPage()}
        </div>
      </div>
    </div>
  );
};

export default ShadcnTrainSystem;