import React from 'react';
import { Moon, Activity, AlertTriangle, Network, Database, Shield, Settings, LogOut } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
    const menuItems = [
        { id: 'dashboard', name: 'Dashboard', icon: Activity },
        { id: 'alerts', name: 'Alerts', icon: AlertTriangle },
        { id: 'honeypots', name: 'Honeypots', icon: Network },
        { id: 'ml', name: 'ML Models', icon: Database },
        { id: 'audit', name: 'Audit Log', icon: Shield },
    ];

    return (
        <aside className="w-64 flex-shrink-0 flex flex-col h-screen fixed inset-y-0 left-0 bg-black border-r border-[#333] z-50">
            {/* Branding */}
            <div className="h-20 flex items-center px-6 border-b border-[#333]">
                <div className="flex items-center space-x-3 group cursor-pointer">
                    <div className="relative">
                        <Moon className="w-8 h-8 text-[#6366f1]" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-wide">Nocturne</h1>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">SIEM Platform</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-6 space-y-1 px-3">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded transition-all duration-200 group relative ${isActive
                                ? 'bg-[#1a1a1a] text-white border-l-2 border-[#6366f1]'
                                : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'
                                }`}
                        >
                            <Icon className={`w-5 h-5 ${isActive ? 'text-[#6366f1]' : 'text-gray-500 group-hover:text-white'}`} />
                            <span className="font-medium text-sm">
                                {item.name}
                            </span>
                        </button>
                    );
                })}
            </nav>

            {/* Footer / User Profile */}
            <div className="p-4 border-t border-[#333] bg-[#050505]">
                <div className="enterprise-card rounded p-3 flex items-center space-x-3 cursor-pointer group hover:bg-[#1a1a1a]">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 p-[2px]">
                        <div className="w-full h-full rounded-lg bg-black flex items-center justify-center">
                            <span className="font-bold text-white">AD</span>
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">Admin User</p>
                        <p className="text-xs text-gray-400 truncate">Security Ops</p>
                    </div>
                    <Settings className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                </div>
            </div>
        </aside>
    );
}
