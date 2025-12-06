import React, { useState, useEffect } from 'react';
import { Server, Activity, AlertCircle } from 'lucide-react';

export default function Honeypots() {
  const [honeypots, setHoneypots] = useState([]);

  useEffect(() => {
    fetchHoneypots();
  }, []);

  const fetchHoneypots = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/honeypots/');
      if (response.ok) {
        const data = await response.json();
        setHoneypots(data);
      }
    } catch (error) {
      console.error('Failed to fetch honeypots:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Honeypots</h2>
        <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-all">
          + Add Honeypot
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {honeypots.map((hp) => (
          <div key={hp.id} className="bg-gray-900/50 backdrop-blur-sm rounded-lg p-6 border border-gray-800 hover:border-purple-500 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Server className="w-8 h-8 text-purple-500" />
              <span className={`px-2 py-1 rounded text-xs ${
                hp.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
              }`}>
                {hp.status}
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-2">{hp.name}</h3>
            <div className="space-y-2 text-sm text-gray-400">
              <p>Type: <span className="text-white">{hp.type}</span></p>
              <p>Host: <span className="text-white">{hp.host}</span></p>
              <p>Port: <span className="text-white">{hp.port}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
