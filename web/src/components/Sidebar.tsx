import React, { useState } from 'react';
import {
    Search, History, Star, Settings,
    FileText, Calendar, Cpu,
    ChevronDown, ChevronRight, LogOut,
    Train, Shield
} from 'lucide-react';
import type { LoginResponse } from '../lib/api';

type TabType = 'search' | 'history' | 'star' | 'advanced' | 'order' | 'schedule' | 'system';

interface SidebarProps {
    activeTab: TabType;
    onTabChange: (tab: TabType) => void;
    user: LoginResponse;
    onLogout: () => void;
    isAdminMode?: boolean;
    onAdminModeChange?: (isAdmin: boolean) => void;
}

// Component: Minimalist Sidebar Item
const SidebarItem = ({ 
    icon, 
    label, 
    isActive, 
    onClick 
}: { 
    icon: React.ReactElement; 
    label: string;
    isActive: boolean;
    onClick: () => void;
}) => {
    const baseClass = "flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer transition-colors group";
    const activeClass = isActive 
        ? "bg-slate-100 text-slate-900" 
        : "text-slate-500 hover:text-slate-900 hover:bg-slate-100";
    
    return (
        <div className={`${baseClass} ${activeClass}`} onClick={onClick}>
            <div className="flex items-center">
                {React.cloneElement(icon as React.ReactElement, { className: "w-4 h-4 mr-2" })}
                <span className="text-sm font-medium">{label}</span>
            </div>
            <ChevronRight className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    );
};

export const Sidebar = ({ activeTab, onTabChange, user, onLogout }: SidebarProps) => {
    const [showUserMenu, setShowUserMenu] = useState(false);
    
    // 获取用户名的首字母作为头像
    const getInitials = (username: string) => {
        if (!username) return 'U';
        const chars = username.trim().split('');
        if (chars.length >= 2) {
            return (chars[0] + chars[chars.length - 1]).toUpperCase();
        }
        return chars[0].toUpperCase();
    };

    return (
        <div className="w-[240px] flex-shrink-0 bg-slate-50/50 border-r border-slate-200 flex flex-col">

            {/* 1. Header (Company Name & Admin Switch) */}
            <div className="h-14 flex items-center px-4 cursor-pointer hover:bg-slate-100/50 transition-colors">
                <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center mr-2 shadow-sm">
                    <Train className="text-white w-4 h-4" />
                </div>
                <div className="flex-1 leading-tight">
                    <div className="text-xs font-semibold text-slate-900">12306 System</div>
                    <div className="text-[10px] text-slate-500">Enterprise</div>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>

            {/* 管理员入口链接 */}
            <div className="px-4 py-2 border-b border-slate-200">
                <button
                    onClick={() => {
                        window.location.href = '/admin';
                    }}
                    className="flex items-center space-x-2 text-xs font-medium text-slate-700 hover:text-red-600 transition-colors w-full text-left"
                >
                    <Shield className="w-4 h-4" />
                    <span>管理员入口</span>
                </button>
            </div>

            {/* 2. Menu Area */}
            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-6">

                {/* Group: Platform */}
                <div>
                    <div className="text-[10px] font-medium text-slate-500 px-2 mb-2">Platform</div>

                    {/* 车票查询 */}
                    <SidebarItem 
                        icon={<Search />} 
                        label="车票查询" 
                        isActive={activeTab === 'search'}
                        onClick={() => onTabChange('search')}
                    />

                    {/* 历史记录 */}
                    <SidebarItem 
                        icon={<History />} 
                        label="历史记录" 
                        isActive={activeTab === 'history'}
                        onClick={() => onTabChange('history')}
                    />

                    {/* 收藏路线 */}
                    <SidebarItem 
                        icon={<Star />} 
                        label="收藏路线" 
                        isActive={activeTab === 'star'}
                        onClick={() => onTabChange('star')}
                    />

                    {/* 高级设置 */}
                    <SidebarItem 
                        icon={<Settings />} 
                        label="高级设置" 
                        isActive={activeTab === 'advanced'}
                        onClick={() => onTabChange('advanced')}
                    />

                    <div className="my-4 border-t border-slate-200"></div>

                    {/* 我的订单 */}
                    <SidebarItem 
                        icon={<FileText />} 
                        label="我的订单" 
                        isActive={activeTab === 'order'}
                        onClick={() => onTabChange('order')}
                    />

                    {/* 时刻表 */}
                    <SidebarItem 
                        icon={<Calendar />} 
                        label="时刻表" 
                        isActive={activeTab === 'schedule'}
                        onClick={() => onTabChange('schedule')}
                    />

                    {/* 系统配置 */}
                    <SidebarItem 
                        icon={<Cpu />} 
                        label="系统配置" 
                        isActive={activeTab === 'system'}
                        onClick={() => onTabChange('system')}
                    />
                </div>
            </div>

            {/* 3. Footer (User) */}
            <div className="p-2 border-t border-slate-200 relative">
                <div 
                    className="flex items-center px-2 py-1.5 rounded-md cursor-pointer hover:bg-slate-100 transition-colors"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-xs font-semibold text-white shadow-sm">
                        {getInitials(user.username)}
                    </div>
                    <div className="ml-2 flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">{user.username}</div>
                        <div className="text-[10px] text-slate-500 truncate">已登录</div>
                    </div>
                    <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </div>
                
                {/* User Menu Dropdown */}
                {showUserMenu && (
                    <div className="absolute bottom-full left-2 right-2 mb-2 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-50">
                        <div className="px-3 py-2 border-b border-slate-100">
                            <div className="text-xs font-medium text-slate-700">{user.username}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">ID: {user.userId}</div>
                        </div>
                        <button
                            onClick={() => {
                                onLogout();
                                setShowUserMenu(false);
                            }}
                            className="w-full flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            退出登录
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
