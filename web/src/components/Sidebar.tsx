import React from 'react';
import {
    FileText, LayoutGrid, Settings,
    User, ChevronDown, ChevronRight,
    Train, Star, Command
} from 'lucide-react';

// Component: Minimalist Sidebar Item
const SidebarItem = ({ icon, label }: { icon: React.ReactElement; label: string }) => (
    <div className="flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors group">
        <div className="flex items-center">
            {React.cloneElement(icon as React.ReactElement, { className: "w-4 h-4 mr-2" })}
            <span className="text-sm font-medium">{label}</span>
        </div>
        <ChevronRight className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
);

export const Sidebar = () => {
    return (
        <div className="w-[240px] flex-shrink-0 bg-slate-50/50 border-r border-slate-200 flex flex-col">

            {/* 1. Header (Company Name) */}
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

            {/* 2. Menu Area */}
            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-6">

                {/* Group: Platform */}
                <div>
                    <div className="text-[10px] font-medium text-slate-500 px-2 mb-2">Platform</div>

                    {/* Active Item: 车票查询 (Playground) */}
                    <div className="mb-1">
                        <div className="flex items-center px-2 py-1.5 bg-slate-100 rounded-md cursor-pointer text-slate-900">
                            <Command className="w-4 h-4 mr-2 text-slate-600" />
                            <span className="text-sm font-medium flex-1">车票查询</span>
                            <ChevronDown className="w-3 h-3 text-slate-500" />
                        </div>

                        {/* Submenu (Indented) */}
                        <div className="ml-4 pl-2 border-l border-slate-200 mt-1 space-y-0.5">
                            <div className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 cursor-pointer group">
                                <span className="text-sm text-slate-600 group-hover:text-slate-900">历史记录</span>
                            </div>
                            <div className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 cursor-pointer group">
                                <span className="text-sm text-slate-600 group-hover:text-slate-900">收藏路线</span>
                            </div>
                            <div className="flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-100 cursor-pointer group">
                                <span className="text-sm text-slate-600 group-hover:text-slate-900">高级设置</span>
                            </div>
                        </div>
                    </div>

                    {/* Inactive Items */}
                    <SidebarItem icon={<FileText />} label="我的订单" />
                    <SidebarItem icon={<LayoutGrid />} label="时刻表" />
                    <SidebarItem icon={<Settings />} label="系统配置" />
                </div>
                <div>
                </div>
            </div>

            {/* 3. Footer (User) */}
            <div className="p-2 border-t border-slate-200">
                <div className="flex items-center px-2 py-1.5 rounded-md cursor-pointer hover:bg-slate-100 transition-colors">
                    <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                        JL
                    </div>
                    <div className="ml-2 flex-1 text-sm font-medium text-slate-700">Jason Lee</div>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
            </div>
        </div>
    );
};
