import { useState, useEffect } from 'react';
import ShadcnTrainSystem from './homepage';
import Login from './pages/Login';
import AdminLayout from './pages/AdminLayout';
import type { LoginResponse } from './lib/api';
import './App.css';

function App() {
  const [user, setUser] = useState<LoginResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdminPath, setIsAdminPath] = useState(false);

  // 检查当前路径
  useEffect(() => {
    const path = window.location.pathname;
    setIsAdminPath(path === '/admin' || path.startsWith('/admin/'));
  }, []);

  // 监听路径变化
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      setIsAdminPath(path === '/admin' || path.startsWith('/admin/'));
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  // 从 localStorage 恢复登录状态
  useEffect(() => {
    if (!isAdminPath) {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error('Failed to parse saved user:', e);
          localStorage.removeItem('user');
        }
      }
    }
    setIsLoading(false);
  }, [isAdminPath]);

  const handleLoginSuccess = (userData: LoginResponse) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-400">加载中...</div>
      </div>
    );
  }

  // 如果是管理员路径，显示管理员界面
  if (isAdminPath) {
    return <AdminLayout />;
  }

  // 如果未登录，显示登录界面
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // 显示用户界面
  return <ShadcnTrainSystem user={user} onLogout={handleLogout} />;
}

export default App
