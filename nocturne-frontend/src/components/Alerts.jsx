import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, Check, Info, Zap, Shield } from 'lucide-react';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await fetch('http://localhost:8000/alerts/?limit=100');
      if (response.ok) {
        const data = await response.json();
        setAlerts(data);
      }
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const handleAlert = async (alertId, handled) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/alerts/${alertId}/handle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          handled: handled,
          note: handled ? 'Marked as handled by user' : 'Reopened by user'
        })
      });
      if (response.ok) {
        await fetchAlerts();
        if (selectedAlert && selectedAlert.id === alertId) {
          const updated = await response.json();
          setSelectedAlert(updated);
        }
      }
    } catch (error) {
      console.error('Failed to handle alert:', error);
    } finally {
      setLoading(false);
    }
  };

  const executeMitigation = async (alertId) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/alerts/${alertId}/execute_mitigation`, {
        method: 'POST'
      });
      if (response.ok) {
        const result = await response.json();
        alert(`✅ Mitigation executed: ${result.action_taken} on ${result.target}`);
        await fetchAlerts();
      } else {
        const error = await response.json();
        alert(`❌ Mitigation failed: ${error.detail}`);
      }
    } catch (error) {
      console.error('Failed to execute mitigation:', error);
      alert('❌ Failed to execute mitigation');
    } finally {
      setLoading(false);
    }
  };

  const filteredAlerts = filter === 'all'
    ? alerts
    : alerts.filter(a => a.severity === filter);

  const severityColors = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500'
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          {['all', 'critical', 'high', 'medium', 'low'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilter(sev)}
              className={`px-4 py-2 rounded transition-colors text-sm font-medium ${filter === sev
                ? 'bg-[#6366f1] text-white'
                : 'bg-[#1a1a1a] text-gray-400 hover:text-white hover:bg-[#252525]'
                }`}
            >
              {sev.charAt(0).toUpperCase() + sev.slice(1)}
            </button>
          ))}
        </div>
        <div className="bg-[#1a1a1a] px-4 py-2 rounded">
          <span className="text-sm text-gray-400">Total: {filteredAlerts.length}</span>
        </div>
      </div>

      {/* Alerts List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredAlerts.map((alert, idx) => (
          <div
            key={alert.id}
            onClick={() => setSelectedAlert(alert)}
            className="enterprise-card p-6 cursor-pointer hover:bg-[#1a1a1a]"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                <div className={`${severityColors[alert.severity]} w-1 h-full rounded-full`}></div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                    <h3 className="text-lg font-semibold text-white">{alert.description}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {alert.source_ip && (
                      <span className="px-3 py-1 bg-[#1a1a1a] rounded text-xs text-gray-300 font-mono">
                        🌐 {alert.source_ip}
                      </span>
                    )}
                    {alert.destination_ip && (
                      <span className="px-3 py-1 bg-[#1a1a1a] rounded text-xs text-gray-300 font-mono">
                        → {alert.destination_ip}
                      </span>
                    )}
                    <span className="px-3 py-1 bg-[#1a1a1a] rounded text-xs text-gray-300">
                      🕐 {new Date(alert.timestamp).toLocaleString()}
                    </span>
                    {alert.score && (
                      <span className="px-3 py-1 bg-[#1a1a1a] text-purple-400 rounded text-xs font-semibold">
                        ⚡ Score: {alert.score}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <span className={`px-4 py-1.5 rounded text-xs font-semibold ${alert.handled ? 'bg-green-900/20 text-green-400 border border-green-900/30' : 'bg-red-900/20 text-red-400 border border-red-900/30'
                }`}>
                {alert.handled ? '✓ Handled' : '⚠ Open'}
              </span>
            </div>
          </div>
        ))}
        {filteredAlerts.length === 0 && (
          <div className="enterprise-card p-12 text-center">
            <Shield className="w-12 h-12 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No alerts in this category</p>
          </div>
        )}
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50" onClick={() => setSelectedAlert(null)}>
          <div className="bg-[#111111] rounded-lg p-8 max-w-3xl w-full mx-4 border border-[#333] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">{selectedAlert.description}</h2>
                <p className="text-gray-500">Alert ID: #{selectedAlert.id}</p>
              </div>
              <button onClick={() => setSelectedAlert(null)} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1a1a1a] rounded p-4 border border-[#333]">
                  <label className="text-gray-500 text-sm">Severity</label>
                  <p className="mt-1 text-xl font-semibold capitalize text-white">{selectedAlert.severity}</p>
                </div>
                <div className="bg-[#1a1a1a] rounded p-4 border border-[#333]">
                  <label className="text-gray-500 text-sm">Threat Score</label>
                  <p className="mt-1 text-xl font-semibold text-white">{selectedAlert.score || 'N/A'}/100</p>
                </div>
                <div className="bg-[#1a1a1a] rounded p-4 border border-[#333]">
                  <label className="text-gray-500 text-sm">Source IP</label>
                  <p className="mt-1 font-mono text-white">{selectedAlert.source_ip || 'N/A'}</p>
                </div>
                <div className="bg-[#1a1a1a] rounded p-4 border border-[#333]">
                  <label className="text-gray-500 text-sm">Destination IP</label>
                  <p className="mt-1 font-mono text-white">{selectedAlert.destination_ip || 'N/A'}</p>
                </div>
              </div>

              <div className="bg-[#1a1a1a] rounded p-4 border border-[#333]">
                <label className="text-gray-500 text-sm">Timestamp</label>
                <p className="mt-1 text-white">{new Date(selectedAlert.timestamp).toLocaleString()}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-[#333]">
                <button
                  onClick={() => handleAlert(selectedAlert.id, !selectedAlert.handled)}
                  disabled={loading}
                  className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded transition-colors ${selectedAlert.handled
                    ? 'bg-[#1a1a1a] text-gray-300 hover:bg-[#252525]'
                    : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{selectedAlert.handled ? 'Reopen Alert' : 'Mark as Handled'}</span>
                </button>

                <button
                  onClick={() => executeMitigation(selectedAlert.id)}
                  disabled={loading}
                  className="flex-1 flex items-center justify-center space-x-2 py-2.5 rounded bg-[#6366f1] text-white hover:bg-[#4f46e5] transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  <span>Execute Mitigation</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
