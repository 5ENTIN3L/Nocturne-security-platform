import React, { useState, useEffect } from 'react';
import { AlertTriangle, Shield, TrendingUp, Activity, ArrowUp, Zap } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard({ stats }) {
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [threatLevel, setThreatLevel] = useState(65);

  useEffect(() => {
    fetchRecentAlerts();
  }, []);

  const fetchRecentAlerts = async () => {
    try {
      const response = await fetch('http://localhost:8000/alerts/?limit=10');
      if (response.ok) {
        const data = await response.json();
        setRecentAlerts(data);

        // Generate chart data
        const alertsByHour = {};
        data.forEach(alert => {
          const hour = new Date(alert.timestamp).getHours();
          alertsByHour[hour] = (alertsByHour[hour] || 0) + 1;
        });

        const chartData = Array.from({ length: 24 }, (_, i) => ({
          hour: `${i}:00`,
          alerts: alertsByHour[i] || 0
        }));
        setChartData(chartData);
      }
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const statCards = [
    {
      title: 'Total Threats',
      value: stats.totalAlerts,
      change: '+12%',
      icon: AlertTriangle,
      color: 'from-red-500 to-pink-500',
      glow: 'glow-red'
    },
    {
      title: 'Active Honeypots',
      value: stats.activeHoneypots,
      change: '+5%',
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
      glow: 'glow-blue'
    },
    {
      title: 'ML Models',
      value: stats.mlModels,
      change: '100%',
      icon: TrendingUp,
      color: 'from-purple-500 to-indigo-500',
      glow: 'glow-purple'
    },
    {
      title: 'System Events',
      value: stats.auditLogs,
      change: '+8%',
      icon: Activity,
      color: 'from-green-500 to-emerald-500',
      glow: ''
    },
  ];

  const threatData = [
    { name: 'Current', value: threatLevel, fill: '#8b5cf6' },
  ];

  const severityData = [
    { name: 'Critical', value: 12, color: '#ef4444' },
    { name: 'High', value: 28, color: '#f97316' },
    { name: 'Medium', value: 45, color: '#eab308' },
    { name: 'Low', value: 15, color: '#3b82f6' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Stats Grid with Enhanced Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="enterprise-card p-6 relative overflow-hidden group hover:border-[#6366f1] transition-colors"
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2 rounded bg-[#1a1a1a]`}>
                    <Icon className="w-5 h-5 text-gray-400 group-hover:text-white" />
                  </div>
                  <div className="flex items-center space-x-1 text-green-400 text-sm font-semibold">
                    <ArrowUp className="w-4 h-4" />
                    <span>{stat.change}</span>
                  </div>
                </div>
                <p className="text-gray-500 text-sm mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-white">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alert Timeline - Takes 2 columns */}
        <div className="lg:col-span-2 enterprise-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-white">Threat Activity</h2>
            <div className="flex items-center space-x-2 bg-[#1a1a1a] px-3 py-1 rounded">
              <Zap className="w-3 h-3 text-yellow-500" />
              <span className="text-xs text-gray-300">Live</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="hour" stroke="#4b5563" style={{ fontSize: '12px' }} />
              <YAxis stroke="#4b5563" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111',
                  border: '1px solid #333',
                  borderRadius: '4px',
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Area
                type="monotone"
                dataKey="alerts"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#colorAlerts)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Threat Level Gauge */}
        <div className="enterprise-card p-6">
          <h3 className="text-lg font-bold mb-4 text-white">Threat Level</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="90%"
              data={threatData}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar
                minAngle={15}
                background
                clockWise
                dataKey="value"
                cornerRadius={4}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="text-center mt-4">
            <p className="text-4xl font-bold text-white">{threatLevel}%</p>
            <p className="text-gray-500 text-sm mt-2">Current Security Posture</p>
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts with Modern Design */}
        <div className="enterprise-card p-6">
          <h2 className="text-lg font-bold mb-4 text-white">Live Threat Feed</h2>
          <div className="space-y-1 max-h-96 overflow-y-auto pr-2">
            {recentAlerts.slice(0, 5).map((alert, idx) => (
              <div
                key={alert.id}
                className="rounded p-4 hover:bg-[#1a1a1a] border border-transparent hover:border-[#333] transition-colors group"
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-2 h-2 rounded-full ${alert.severity === 'critical' ? 'bg-red-500' :
                      alert.severity === 'high' ? 'bg-orange-500' :
                        alert.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-200 truncate group-hover:text-white">
                      {alert.description}
                    </p>
                    <div className="flex items-center space-x-4 mt-1">
                      <p className="text-sm text-gray-500">{alert.source_ip || 'Unknown'}</p>
                      {alert.score && (
                        <span className="px-2 py-0.5 bg-[#1a1a1a] text-purple-400 rounded text-xs font-mono">
                          Score: {alert.score}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            {recentAlerts.length === 0 && (
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                <p className="text-gray-500">No threats detected</p>
                <p className="text-gray-600 text-sm">System is secure</p>
              </div>
            )}
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="enterprise-card p-6">
          <h2 className="text-lg font-bold mb-4 text-white">Threat Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={severityData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {severityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111',
                  border: '1px solid #333',
                  borderRadius: '4px',
                }}
                itemStyle={{ color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {severityData.map((item) => (
              <div key={item.name} className="bg-[#1a1a1a] rounded p-3 border border-[#333]">
                <div className="flex items-center space-x-2 mb-1">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-sm text-gray-400">{item.name}</span>
                </div>
                <p className="text-xl font-bold text-white">{item.value}%</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
