import React from 'react';
import { Brain, TrendingUp, Database } from 'lucide-react';

export default function MLModels() {
  const models = [
    { name: 'Threat Classifier', type: 'Supervised Learning', accuracy: '94.2%', status: 'active' },
    { name: 'Anomaly Detector', type: 'Isolation Forest', accuracy: '89.7%', status: 'active' },
    { name: 'Streaming Learner', type: 'Online Learning', accuracy: 'Adaptive', status: 'training' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">ML Models</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model, idx) => (
          <div key={idx} className="bg-gray-900/50 backdrop-blur-sm rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <Brain className="w-8 h-8 text-purple-500" />
              <span className={`px-2 py-1 rounded text-xs ${
                model.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                {model.status}
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-2">{model.name}</h3>
            <div className="space-y-2 text-sm text-gray-400">
              <p>Type: <span className="text-white">{model.type}</span></p>
              <p>Accuracy: <span className="text-white">{model.accuracy}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
