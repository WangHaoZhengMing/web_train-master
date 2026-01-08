太棒了！既然你已经把文件结构分好了（如图1所示），而且有了明确的 UI 设计（如图2所示），那我们现在就采用最稳健的 **React Router** 方案来实现这个功能。

我们将分三步走：
1.  **Step 1: 填充各页面的 UI 骨架**（先让这些新文件有东西显示）。
2.  **Step 2: 配置路由系统**（把页面和 URL 对应起来）。
3.  **Step 3: 改造侧边栏**（让点击按钮能跳转）。

---

### Step 1: 填充各页面的 UI 骨架

我们要先让你 `pages` 文件夹下的那些文件（`History.tsx`, `MyOrder.tsx` 等）有基本的 UI，这样跳转过去之后能看到效果。

请将以下代码分别复制到对应的文件中（这里我帮你写好了基本的布局，保持和主页一致的风格）：

**1. `pages/History.tsx` (历史记录)**
```tsx
const History = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">历史记录</h2>
      </div>
      <div className="border rounded-md p-8 text-center text-slate-500 bg-slate-50">
        暂无历史搜索记录
      </div>
    </div>
  );
};
export default History;
```

**2. `pages/Star.tsx` (收藏路线)**
```tsx
const Star = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">收藏路线</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* 模拟一个卡片 */}
        <div className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="font-semibold text-lg">北京 -> 上海</div>
          <div className="text-slate-500 text-sm mt-1">G101 • 每日发车</div>
        </div>
      </div>
    </div>
  );
};
export default Star;
```

**3. `pages/AdvancedSetting.tsx` (高级设置)**
```tsx
import { Toggle } from "../components/ui/Toggle"; // 假设你有这个组件

const AdvancedSetting = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">高级设置</h2>
      <div className="space-y-4 max-w-md">
        <div className="flex items-center justify-between border-b pb-4">
          <span>自动刷新票余量</span>
          <Toggle checked={true} onChange={() => {}} />
        </div>
        <div className="flex items-center justify-between border-b pb-4">
          <span>开启购票声音提醒</span>
          <Toggle checked={false} onChange={() => {}} />
        </div>
      </div>
    </div>
  );
};
export default AdvancedSetting;
```

**4. `pages/MyOrder.tsx` (我的订单)**
```tsx
const MyOrder = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">我的订单</h2>
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-600 font-medium border-b">
            <tr>
              <th className="py-3 px-4">订单号</th>
              <th className="py-3 px-4">车次</th>
              <th className="py-3 px-4">状态</th>
              <th className="py-3 px-4 text-right">金额</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b hover:bg-slate-50">
              <td className="py-3 px-4 font-mono">ORD-2023-001</td>
              <td className="py-3 px-4">G1024</td>
              <td className="py-3 px-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">已支付</span></td>
              <td className="py-3 px-4 text-right">¥553.00</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default MyOrder;
```

**5. `pages/Sedu.tsx` (时刻表)**
```tsx
const Sedu = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">列车时刻表</h2>
      <div className="p-4 bg-yellow-50 text-yellow-800 rounded-md border border-yellow-200">
        时刻表数据同步中...
      </div>
    </div>
  );
};
export default Sedu;
```

**6. `pages/Sys.tsx` (系统配置)**
```tsx
const Sys = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">系统配置</h2>
      <p className="text-slate-500">当前版本: v1.0.0 (Enterprise)</p>
    </div>
  );
};
export default Sys;
```

---

### Step 2: 配置路由系统

现在我们要把主入口文件改造成路由控制器。你需要安装 `react-router-dom` (如果你还没装的话：`npm install react-router-dom`)。

**修改 `App.tsx` (或者你的入口文件，通常是 `App.tsx` 或 `main.tsx`)**

我们要把原来的 `ShadcnTrainSystem` 拆开，让它变成一个 Layout（布局容器）。

```tsx
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { PanelLeft } from 'lucide-react';
import { useState } from 'react';
import { Toggle } from './components/ui/Toggle';

// 引入你刚才写的页面
import History from './pages/History';
import Star from './pages/Star';
import AdvancedSetting from './pages/AdvancedSetting';
import MyOrder from './pages/MyOrder';
import Sedu from './pages/Sedu';
import Sys from './pages/Sys';
// 原来的首页内容，最好也单独提取成一个 Home.tsx，这里为了省事，假设它是 TicketSearchPage
import TicketSearchPage from './pages/TicketSearchPage'; // *需要你自己把原来的首页主体内容移到这里*

// 布局组件：包含 Sidebar 和 Header，中间挖个空(Outlet)放页面
const Layout = () => {
  // 这些 Header 上的状态如果是全局的，可以放这里，或者用 Context 管理
  const [highSpeed, setHighSpeed] = useState(false);
  const [student, setStudent] = useState(false);

  return (
    <div className="flex h-screen w-screen bg-white font-sans text-slate-900 overflow-hidden antialiased">
      {/* 侧边栏 */}
      <Sidebar />

      {/* 右侧主区域 */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Header (固定不变) */}
        <div className="h-14 border-b border-slate-100 flex items-center justify-between px-6 bg-white shrink-0">
          <div className="flex items-center text-sm">
            <button className="mr-4 text-slate-400 hover:text-slate-600">
              <PanelLeft className="w-4 h-4" />
            </button>
            <span className="text-slate-400">首页</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-900 font-medium">当前页面</span>
          </div>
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

        {/* 核心内容区域：页面会在这里切换 */}
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet /> 
        </div>
      </div>
    </div>
  );
};

// 路由定义
const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* 默认首页 */}
          <Route index element={<TicketSearchPage />} /> 
          
          {/* 子页面路由 */}
          <Route path="history" element={<History />} />
          <Route path="star" element={<Star />} />
          <Route path="advanced" element={<AdvancedSetting />} />
          <Route path="order" element={<MyOrder />} />
          <Route path="schedule" element={<Sedu />} />
          <Route path="system" element={<Sys />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
```

---

### Step 3: 改造侧边栏 (Sidebar.tsx)

这是最后一步，把侧边栏里的死按钮变成活的链接。

**修改 `components/Sidebar.tsx`**

```tsx
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, 
  History, 
  Star, 
  Settings, 
  FileText, 
  Calendar, 
  Cpu 
} from 'lucide-react'; // 确保你安装了 lucide-react 并引入图标

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 辅助函数：判断当前路径是否激活，返回对应样式
  const getLinkClass = (path: string) => {
    const isActive = location.pathname === path || (path === '/' && location.pathname === '/');
    const baseClass = "flex items-center w-full px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer mb-1";
    
    return isActive 
      ? `${baseClass} bg-slate-100 text-slate-900` // 激活态：深色文字，浅灰背景
      : `${baseClass} text-slate-500 hover:text-slate-900 hover:bg-slate-50`; // 默认态
  };

  return (
    <div className="w-64 border-r border-slate-100 bg-white flex flex-col h-full">
      {/* Logo区域 */}
      <div className="h-14 flex items-center px-6 border-b border-slate-100">
        <div className="flex items-center gap-2 font-bold text-slate-800">
           <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center text-white text-xs">12</div>
           <span>12306 System</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3">
        
        {/* 分组标题: Platform */}
        <div className="px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Platform
        </div>

        {/* 菜单项 */}
        <button onClick={() => navigate('/')} className={getLinkClass('/')}>
          <Search className="w-4 h-4 mr-3" />
          车票查询
        </button>

        <button onClick={() => navigate('/history')} className={getLinkClass('/history')}>
          <History className="w-4 h-4 mr-3" />
          历史记录
        </button>

        <button onClick={() => navigate('/star')} className={getLinkClass('/star')}>
          <Star className="w-4 h-4 mr-3" />
          收藏路线
        </button>

        <button onClick={() => navigate('/advanced')} className={getLinkClass('/advanced')}>
          <Settings className="w-4 h-4 mr-3" />
          高级设置
        </button>

        <div className="my-4 border-t border-slate-100"></div>

        <button onClick={() => navigate('/order')} className={getLinkClass('/order')}>
          <FileText className="w-4 h-4 mr-3" />
          我的订单
        </button>

        <button onClick={() => navigate('/schedule')} className={getLinkClass('/schedule')}>
          <Calendar className="w-4 h-4 mr-3" />
          时刻表
        </button>

         <button onClick={() => navigate('/system')} className={getLinkClass('/system')}>
          <Cpu className="w-4 h-4 mr-3" />
          系统配置
        </button>

      </div>
      
      {/* 底部用户信息 */}
      <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">JL</div>
              <div className="text-sm font-medium text-slate-700">Jason Lee</div>
          </div>
      </div>
    </div>
  );
};
```

---

**现在你可以运行项目了！** 点击左侧不同的按钮，右侧的白色区域就会无刷新地切换成我们刚才写的那些 UI 页面。