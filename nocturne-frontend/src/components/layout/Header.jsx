import React from 'react';
import { Search, Bell, HelpCircle } from 'lucide-react';

export default function Header({ title }) {
    return (
        <header className="h-20 flex items-center justify-between px-8 py-4 sticky top-0 z-40 bg-black border-b border-[#333]">
            {/* Page Title */}
            <div>
                <h2 className="text-xl font-bold text-white tracking-wide">
                    {title}
                </h2>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-4">
                {/* Search Bar */}
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-400 group-focus-within:text-[#6366f1] transition-colors" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search threat intelligence..."
                        className="enterprise-input w-64 pl-10"
                    />
                </div>

                {/* Notifications */}
                <button className="relative p-2 rounded text-gray-400 hover:text-white hover:bg-[#1a1a1a] transition-colors">
                    <span className="absolute top-2 right-2 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-black"></span>
                    <Bell className="h-5 w-5" />
                </button>

                {/* Help */}
                <button className="p-2 rounded text-gray-400 hover:text-white hover:bg-[#1a1a1a] transition-colors">
                    <HelpCircle className="h-5 w-5" />
                </button>

                {/* System Status Indicator */}
                <div className="flex items-center space-x-2 px-3 py-1.5 rounded bg-green-900/20 border border-green-900/30">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-xs font-semibold text-green-400">System Stable</span>
                </div>
            </div>
        </header>
    );
}
