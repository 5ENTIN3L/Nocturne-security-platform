import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout({ children, activeTab, setActiveTab }) {
    const tabNames = {
        dashboard: 'Security Overview',
        alerts: 'Alert Management',
        honeypots: 'Honeypot Network',
        ml: 'Machine Learning Models',
        audit: 'Audit Log'
    };

    return (
        <div className="min-h-screen flex bg-[#030712] text-white font-sans selection:bg-purple-500/30 selection:text-purple-200">
            {/* Sidebar - Fixed Position */}
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Main Content Wrapper - Pushed right by sidebar width */}
            <div className="flex-1 ml-64 flex flex-col min-h-screen relative">


                <Header title={tabNames[activeTab]} />

                <main className="flex-1 p-8 overflow-y-auto relative z-10">
                    {children}
                </main>
            </div>
        </div>
    );
}
