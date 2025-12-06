import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard, Shield, AlertTriangle, Activity, Search, HelpCircle, Printer, ChevronDown, Menu, X, Target, Zap, Box, Share2, MoreVertical, Filter, FileText, Server, Download, Terminal, Play, Globe, BookOpen, Video, User, Settings, ShieldAlert, LogOut, Bell, CheckCircle, Brain, MessageSquare, Send, RefreshCw
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend
} from 'recharts';

// --- Data & Constants ---
const SPARKLINE_DATA_1 = Array.from({ length: 20 }, () => ({ value: Math.floor(Math.random() * 50) + 20 }));
const SPARKLINE_DATA_2 = Array.from({ length: 20 }, () => ({ value: Math.floor(Math.random() * 30) + 10 }));
const SPARKLINE_DATA_3 = Array.from({ length: 20 }, () => ({ value: Math.floor(Math.random() * 80) + 10 }));
const SPARKLINE_DATA_4 = Array.from({ length: 20 }, () => ({ value: Math.floor(Math.random() * 40) + 40 }));

// --- Components ---
const StatCard = ({ title, count, trend, trendValue, isNegative, colorClass, data, colorHex }) => (
  <div className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg p-5 flex flex-col justify-between h-40 relative overflow-hidden group hover:border-[#4f4f5a] transition-colors">
    <div className="z-10 relative">
      <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wide">{title}</h3>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-4xl font-light text-white">{count}</span>
        {trend && (
          <span className={`text-xs font-medium ${isNegative ? 'text-red-400' : 'text-green-400'}`}>
            {isNegative ? '↘' : '↗'} {trendValue}
          </span>
        )}
      </div>
    </div>
    <div className="absolute bottom-0 left-0 right-0 h-20 opacity-30 pointer-events-none">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`gradient-${colorClass}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colorHex} stopOpacity={0.8} />
              <stop offset="95%" stopColor={colorHex} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={colorHex} fill={`url(#gradient-${colorClass})`} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
    <div className={`absolute left-0 top-4 bottom-4 w-1 rounded-r ${colorClass}`} />
  </div>
);

const AlertRow = ({ severity, name, asset, vendor, time, handled, onClick, onAutoResolve, onManualOverride }) => {
  const getSeverityStyle = (s) => {
    switch (s.toLowerCase()) {
      case 'critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'low': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default: return 'bg-gray-700 text-gray-300 border-gray-700';
    }
  };
  const isSevere = ['critical', 'high'].includes(severity.toLowerCase());
  return (
    <div onClick={onClick} className={`flex items-center gap-4 py-3 border-b border-[#2d2d35] hover:bg-[#25252b] text-sm px-4 cursor-pointer transition-colors ${handled ? 'opacity-60 bg-[#1a1a1e]' : ''}`}>
      <div className="w-1/12 flex items-center gap-2">
        {handled ? <CheckCircle size={16} className="text-green-500" /> : <span className={`w-2 h-2 rounded-full ${severity.toLowerCase() === 'critical' ? 'bg-red-500' : 'bg-orange-500'}`}></span>}
        <span className={`hidden lg:inline px-2 py-0.5 rounded border text-xs font-medium ${getSeverityStyle(severity)}`}>{severity.slice(0, 1)}</span>
      </div>
      <div className="w-3/12 text-blue-400 hover:underline font-medium truncate flex items-center gap-2">
        {name} {handled && <span className="text-[10px] bg-green-900/30 text-green-400 px-1.5 py-0.5 rounded font-mono">MITIGATED</span>}
      </div>
      <div className="w-3/12 text-gray-400 flex items-center gap-2 truncate"><Box size={14} /> {asset}</div>
      <div className="w-2/12 text-gray-400 truncate hidden xl:block">{time}</div>
      <div className="w-2/12 text-gray-400 truncate">{handled ? 'Closed' : 'Open'}</div>
      <div className="w-1/12 text-right flex justify-end gap-2 items-center">
        {handled && <button onClick={(e) => { e.stopPropagation(); onClick(); }} className="p-1.5 bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white rounded border border-green-500/30 transition-all flex items-center gap-1 text-xs" title="View Report"><FileText size={12} /></button>}
        {!handled && <button onClick={(e) => { e.stopPropagation(); onAutoResolve && onAutoResolve(); }} className="p-1.5 bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white rounded border border-purple-500/30 transition-all flex items-center gap-1 text-xs" title="Auto-Resolve"><Zap size={12} /></button>}
        {handled && isSevere && <button onClick={(e) => { e.stopPropagation(); onManualOverride && onManualOverride(); }} className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded border border-red-500/30 transition-all flex items-center gap-1 text-xs" title="Manual Override"><Terminal size={12} /></button>}
      </div>
    </div>
  );
};

const SidebarItem = ({ icon, label, active, badge, isOpen, onClick }) => (
  <div onClick={onClick} className={`flex items-center gap-3 px-2 py-2 rounded-md cursor-pointer transition-all duration-200 group ${active ? 'bg-[#25252b] text-purple-400 border-l-2 border-purple-500' : 'text-gray-400 hover:bg-[#25252b] hover:text-gray-200'}`}>
    <span className={`p-1 ${active ? 'text-purple-400' : 'text-gray-500 group-hover:text-gray-300'}`}>{React.cloneElement(icon, { size: 18 })}</span>
    {isOpen && <div className="flex-1 flex justify-between items-center overflow-hidden"><span className="text-sm font-medium whitespace-nowrap">{label}</span>{badge !== undefined && <span className="bg-red-500/20 text-red-400 text-[10px] font-bold px-1.5 py-0.5 rounded ml-2">{badge}</span>}</div>}
  </div>
);

// --- New Components ---


const HoneypotList = ({ honeypots, onDeploy, onViewEvents }) => {
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-light text-white">DECEPTION / HONEYPOTS</h1><button onClick={onDeploy} className="bg-[#2d2d35] hover:bg-[#3f3f46] text-white px-4 py-2 rounded text-xs font-medium border border-gray-700 transition-all flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> Deploy New Honeypot</button></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {honeypots.map((pot, idx) => (
          <div key={idx} className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg p-5 group hover:border-purple-500/50 transition-all relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 pointer-events-none"><Target size={120} /></div>
            <div>
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="bg-purple-900/20 p-2 rounded-md border border-purple-500/20 text-purple-400"><Target size={20} /></div>
                <div className="flex flex-col items-end gap-1"><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${pot.status === 'active' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>{pot.status || 'Active'}</span>{pot.ai_active && <span className="text-[10px] text-purple-400 font-bold flex items-center gap-1"><Zap size={10} fill="currentColor" /> AI Enabled</span>}</div>
              </div>
              <h3 className="text-white font-medium text-lg relative z-10">{pot.name}</h3><p className="text-gray-500 text-xs mt-1 font-mono relative z-10">{pot.type} • {pot.host}:{pot.port}</p>
              <div className="grid grid-cols-3 gap-2 mt-6 mb-2 relative z-10">
                <div className="bg-[#161619] p-2 rounded border border-[#2d2d35]"><div className="text-[10px] text-gray-500 uppercase font-bold">Events</div><div className="text-white font-bold">{Math.floor(Math.random() * 50) + 10}</div></div>
                <div className="bg-[#161619] p-2 rounded border border-[#2d2d35]"><div className="text-[10px] text-gray-500 uppercase font-bold">Mitigated</div><div className="text-green-400 font-bold">{Math.floor(Math.random() * 10)}</div></div>
                <div className="bg-[#161619] p-2 rounded border border-[#2d2d35]"><div className="text-[10px] text-gray-500 uppercase font-bold">Uptime</div><div className="text-blue-400 font-bold">3d 4h</div></div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-[#2d2d35] flex justify-between items-center text-xs text-gray-400 relative z-10">
              <button onClick={() => onViewEvents(pot)} className="text-purple-400 hover:text-white flex items-center gap-1 transition-colors font-medium"><Activity size={12} /> View Live Events</button><span className="text-gray-600">Last activity: 2m ago</span>
            </div>
          </div>
        ))}
        {honeypots.length === 0 && <div className="col-span-3 text-center py-20 bg-[#1e1e24] border border-[#2d2d35] border-dashed rounded-lg text-gray-500">No honeypots active. Deploy one to start deceiving attackers.</div>}
      </div>
    </div>
  );
};

const RemoteOpsView = () => {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState(['> System initialized.', '> Select an agent to begin C2 session...']);

  // Fetch agents on mount
  useEffect(() => {
    fetch('http://localhost:8000/api/sentinel/agents', { headers: { 'x-api-key': 'dev-key-123' } })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setAgents(data);
          if (data.length > 0) handleSelectAgent(data[0]);
        }
      })
      .catch(err => console.error("Failed to fetch agents", err));
  }, []);

  const handleSelectAgent = (agent) => {
    setSelectedAgent(agent);
    setHistory(h => [...h, `> Connected to ${agent.hostname} (${agent.ip_address})`, `> Status: ${agent.status}`, '> Ready.']);
  };

  const handleCommand = async (e) => {
    if (e.key === 'Enter' && command) {
      if (!selectedAgent) {
        setHistory(h => [...h, `> Error: No agent selected.`]);
        setCommand('');
        return;
      }

      const cmdStr = command.trim();
      setHistory(h => [...h, `$ ${cmdStr}`, `> Sending to ${selectedAgent.hostname}...`]);
      setCommand('');

      // Parse command
      let cmdName = cmdStr;
      let params = "";
      if (cmdStr.includes(' ')) {
        const parts = cmdStr.split(' ');
        cmdName = parts[0];
        params = parts.slice(1).join(' ');
      }

      try {
        const res = await fetch(`http://localhost:8000/api/sentinel/${selectedAgent.id}/command`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-key': 'dev-key-123' },
          body: JSON.stringify({ command: cmdName, params })
        });

        if (res.ok) {
          const cmdData = await res.json();
          setHistory(h => [...h, `> Command queued (ID: ${cmdData.id}). Waiting for agent...`]);

          // Poll for result
          let attempts = 0;
          const pollIv = setInterval(async () => {
            attempts++;
            if (attempts > 10) { clearInterval(pollIv); setHistory(h => [...h, `> Error: Command timed out.`]); return; }

            try {
              const check = await fetch(`http://localhost:8000/api/sentinel/command/${cmdData.id}`, { headers: { 'x-api-key': 'dev-key-123' } });
              if (check.ok) {
                const statusData = await check.json();
                if (statusData.status === 'completed' || statusData.status === 'failed') {
                  clearInterval(pollIv);
                  setHistory(h => [...h, `> Result: ${statusData.result}`, `> Status: ${statusData.status.toUpperCase()}`]);
                }
              }
            } catch (e) { console.error(e); }
          }, 2000);

        } else {
          setHistory(h => [...h, `> Server Error: ${res.statusText}`]);
        }
      } catch (err) {
        setHistory(h => [...h, `> Network Error: ${err.message}`]);
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <h1 className="text-2xl font-light text-white flex items-center gap-3"><Terminal className="text-purple-500" /> REMOTE OPERATIONS</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Agent List */}
        <div className="lg:col-span-1 bg-[#1e1e24] border border-[#2d2d35] rounded-lg p-4 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-gray-400 text-sm font-bold uppercase">Active Sentinels</h3>
            <button onClick={() => window.location.reload()} className="text-xs text-purple-400 hover:text-white"><RefreshCw size={12} /></button>
          </div>
          <div className="space-y-2 overflow-y-auto flex-1 custom-scrollbar">
            {agents.length === 0 && <div className="text-gray-500 text-sm italic p-2">No agents registered. Deploy one first.</div>}
            {agents.map(agent => (
              <div key={agent.id} onClick={() => handleSelectAgent(agent)}
                className={`p-3 border rounded cursor-pointer flex items-center justify-between transition-all ${selectedAgent?.id === agent.id ? 'bg-[#2d2d35] border-purple-500' : 'bg-[#161619] border-[#2d2d35] hover:border-gray-600'}`}>
                <div>
                  <div className="text-sm text-gray-200 font-medium">{agent.hostname}</div>
                  <div className="text-xs text-gray-500 font-mono">{agent.ip_address}</div>
                </div>
                <div className={`w-2 h-2 rounded-full ${agent.status === 'online' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500'}`}></div>
              </div>
            ))}
          </div>
        </div>

        {/* Terminal */}
        <div className="lg:col-span-2 bg-[#0c0c0e] border border-[#2d2d35] rounded-lg p-4 flex flex-col font-mono text-sm shadow-inner relative overflow-hidden">
          {/* CRT Scanline Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10 pointer-events-none" style={{ backgroundSize: '100% 4px' }}></div>

          <div className="flex-1 space-y-1 overflow-y-auto mb-4 custom-scrollbar p-2">
            {history.map((line, i) => (
              <div key={i} className={`${line.startsWith('$') ? 'text-purple-400 font-bold mt-2' : line.startsWith('>') ? 'text-green-500/80' : 'text-gray-400'}`}>{line}</div>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-[#333] pt-3 px-2">
            <span className="text-purple-500 font-bold animate-pulse">{selectedAgent ? `${selectedAgent.hostname}@nt` : 'disconnected'} $</span>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleCommand}
              disabled={!selectedAgent}
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-700 font-bold"
              placeholder={selectedAgent ? "Enter command (kill <pid>, isolate, ping)..." : "Select an agent..."}
              autoFocus
            />
          </div>
        </div>
      </div>
    </div >
  );
};

const PlaybooksView = ({ playbooks, alerts = [], onGenerateReport }) => {
  const [expandedRule, setExpandedRule] = useState(null);

  const history = useMemo(() => {
    const map = {};
    playbooks.forEach(pb => map[pb.id] = []);
    alerts.filter(a => a.handled).forEach(a => {
      const match = playbooks.find(pb => a.description.includes(pb.trigger_rule) || a.name.includes(pb.trigger_rule));
      if (match) {
        map[match.id].push(a);
      }
    });
    return map;
  }, [playbooks, alerts]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-light text-white flex items-center gap-3">
            <Brain className="text-purple-500" /> AI KNOWLEDGE BASE
          </h1>
          <p className="text-gray-500 text-sm mt-1">Automated response rules learned from your manual mitigations.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {playbooks.map((pb) => (
          <div key={pb.id} className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg p-6 relative overflow-hidden group hover:border-purple-500/50 transition-all flex flex-col h-full">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={64} className="text-purple-500" /></div>
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2 py-1 bg-purple-900/20 border border-purple-500/20 text-purple-400 text-[10px] font-bold rounded uppercase">Active Rule</span>
              <span className="text-gray-500 text-xs">• {history[pb.id]?.length || 0} Executions</span>
            </div>
            <h3 className="text-white font-medium text-lg mb-2">{pb.name}</h3>
            <div className="space-y-3 mt-4 flex-1">
              <div><div className="text-gray-500 text-xs uppercase font-bold mb-1">Trigger Rule</div><div className="bg-[#161619] p-2 rounded border border-gray-800 text-gray-300 font-mono text-xs truncate">Contains "{pb.trigger_rule}"</div></div>
              <div><div className="text-gray-500 text-xs uppercase font-bold mb-1">Action</div><div className="bg-[#161619] p-2 rounded border border-gray-800 text-green-400 font-mono text-xs flex items-center gap-2"><Play size={10} fill="currentColor" /> {pb.action}</div></div>
            </div>
            <div className="mt-6 pt-4 border-t border-[#2d2d35]"><button onClick={() => setExpandedRule(expandedRule === pb.id ? null : pb.id)} className="w-full text-xs bg-[#25252b] hover:bg-[#2d2d35] text-white py-2 rounded flex items-center justify-center gap-2 transition-colors">{expandedRule === pb.id ? <ChevronDown className="rotate-180" size={14} /> : <ChevronDown size={14} />}{expandedRule === pb.id ? 'Hide History' : 'View Execution History'}</button></div>
            {expandedRule === pb.id && (
              <div className="mt-4 animate-in slide-in-from-top-2 duration-200">
                <div className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Recent Mitigations</div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                  {history[pb.id]?.length > 0 ? history[pb.id].slice(0, 5).map(alert => (
                    <div key={alert.id} className="bg-[#161619] border border-[#2d2d35] p-2 rounded flex justify-between items-center group/item hover:border-purple-500/30">
                      <div><div className="text-gray-300 text-xs font-mono">{new Date(alert.created_at || Date.now()).toLocaleTimeString()}</div><div className="text-gray-500 text-[10px]">{alert.source_ip}</div></div>
                      <button onClick={() => onGenerateReport(alert.id)} className="p-1.5 hover:bg-gray-800 rounded text-gray-500 hover:text-white transition-colors" title="Generate Report"><FileText size={12} /></button>
                    </div>
                  )) : (<div className="text-gray-600 text-xs italic text-center py-2">No recorded executions yet.</div>)}
                </div>
              </div>
            )}
          </div>
        ))}
        {playbooks.length === 0 && (
          <div className="col-span-full py-20 bg-[#1e1e24] border border-[#2d2d35] border-dashed rounded-lg text-center"><Brain size={48} className="text-gray-600 mx-auto mb-4" /><h3 className="text-gray-400 font-medium">No knowledge yet</h3><p className="text-gray-600 text-sm mt-2 max-w-sm mx-auto">The AI agent hasn't learned any rules yet. Trigger a simulation and manually mitigate threats to teach the system.</p></div>
        )}
      </div>
    </div>
  );
};

const ChatView = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am Nocturne AI, running locally on qwen2.5-coder. How can I help you secure your network today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); };
  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Calling the new backend endpoint we stick in main.py
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': 'dev-key-123' },
        body: JSON.stringify({ message: userMsg.content, history: messages })
      });

      if (!response.ok) throw new Error('Failed to get response');
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting to my brain. Please check the backend connection." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-[#1e1e24] border border-[#2d2d35] rounded-lg overflow-hidden animate-in fade-in">
      <div className="bg-[#161619] p-4 border-b border-[#2d2d35] flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-sm font-medium text-gray-300">Connected to 192.168.1.1 (Ollama)</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role !== 'user' && <div className="w-8 h-8 rounded-full bg-purple-900/50 flex items-center justify-center text-purple-300 text-xs font-bold mr-2"><Brain size={14} /></div>}
            <div className={`max-w-2xl p-3 rounded-lg text-sm leading-relaxed ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-br-none' : 'bg-[#2d2d35] text-gray-200 rounded-bl-none'
              }`}>{msg.content}</div>
          </div>
        ))}
        {loading && <div className="flex justify-start ml-10"><div className="bg-[#2d2d35] px-4 py-2 rounded-lg rounded-bl-none flex items-center gap-2"><div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" /><div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75" /><div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150" /></div></div>}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-[#161619] border-t border-[#2d2d35] flex items-center gap-2">
        <input className="flex-1 bg-[#1e1e24] border border-[#2d2d35] rounded px-4 py-2 text-white outline-none focus:border-purple-500 transition-colors placeholder-gray-600" placeholder="Ask me anything about your security posture..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} autoFocus />
        <button onClick={handleSend} disabled={loading} className="p-2 bg-purple-600 hover:bg-purple-500 text-white rounded transition-colors disabled:opacity-50"><Send size={18} /></button>
      </div>
    </div>
  );
};

// --- New Components ---
const GeneratedReportModal = ({ content, onClose, loading }) => (
  <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in">
    <div className="w-[800px] h-[80vh] bg-[#1a1a20] border border-gray-700 rounded-lg p-6 flex flex-col shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-white font-bold text-xl flex items-center gap-3"><FileText className="text-purple-500" /> Incident Report (APA Style)</h2>
        <button onClick={onClose}><X className="text-gray-500 hover:text-white" /></button>
      </div>
      <div className="flex-1 bg-[#161619] border border-[#2d2d35] rounded p-6 overflow-y-auto font-serif text-gray-300 leading-relaxed custom-scrollbar whitespace-pre-wrap">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-purple-400 animate-pulse">Consulting AI Knowledge Base...</p>
          </div>
        ) : content}
      </div>
      <div className="mt-6 flex justify-end gap-4">
        <button onClick={() => navigator.clipboard.writeText(content)} className="px-4 py-2 bg-[#2d2d35] hover:bg-[#3f3f46] text-white rounded text-sm font-medium transition-colors">Copy to Clipboard</button>
        <button onClick={onClose} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded text-sm font-bold transition-colors">Done</button>
      </div>
    </div>
  </div>
);

// --- Modals --- (Simplified restorations)
const DeployHoneypotModal = ({ onClose, onDeploy }) => {
  const [formData, setFormData] = useState({ name: 'New Honeypot', type: 'database', host: '192.168.1.100', port: '8080' });
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in">
      <div className="w-[500px] bg-[#1a1a20] border border-gray-700 rounded-lg p-6">
        <h2 className="text-white text-lg font-bold mb-4">Deploy Decoy</h2>
        <div className="space-y-4">
          <div><label className="text-gray-500 text-xs block mb-1">Name</label><input className="w-full bg-[#161619] border border-gray-700 rounded p-2 text-white" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} /></div>
          <div><label className="text-gray-500 text-xs block mb-1">Type</label><select className="w-full bg-[#161619] border border-gray-700 rounded p-2 text-white" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}><option value="database">Database</option><option value="webserver">Web Server</option><option value="ssh">SSH Bastion</option></select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-gray-500 text-xs block mb-1">Host IP</label><input className="w-full bg-[#161619] border border-gray-700 rounded p-2 text-white" value={formData.host} onChange={e => setFormData({ ...formData, host: e.target.value })} /></div>
            <div><label className="text-gray-500 text-xs block mb-1">Port</label><input className="w-full bg-[#161619] border border-gray-700 rounded p-2 text-white" value={formData.port} onChange={e => setFormData({ ...formData, port: e.target.value })} /></div>
          </div>
          <button onClick={() => onDeploy(formData)} className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded font-bold mt-4">Deploy Agent</button>
        </div>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500"><X size={20} /></button>
      </div>
    </div>
  );
};

const HoneypotEventsModal = ({ honeypot, onClose }) => {
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in">
      <div className="w-[800px] h-[600px] bg-[#1a1a20] border border-gray-700 rounded-lg p-6 flex flex-col">
        <div className="flex justify-between items-center mb-6"><h2 className="text-white font-bold text-xl">{honeypot.name} - Live Events</h2><button onClick={onClose}><X className="text-gray-500" /></button></div>
        <div className="flex-1 overflow-y-auto bg-[#161619] border border-gray-800 rounded p-4 space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between text-xs text-gray-400 border-b border-gray-800 pb-2"><span className="text-purple-400 font-mono">{new Date().toLocaleTimeString()}</span><span className="text-white">Connection attempt from 192.168.1.{Math.floor(Math.random() * 255)}</span><span className="text-yellow-500">BLOCKED</span></div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ReportModal = ({ onClose, alerts, subTab }) => {
  const criticalCount = alerts.filter(a => a.severity.toLowerCase() === 'critical').length;
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-in fade-in">
      <div className="w-[600px] bg-[#1a1a20] border border-gray-700 rounded-lg p-6">
        <h2 className="text-white font-bold text-lg mb-4">Security Incidents Report</h2>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-[#202026] p-3 rounded border border-gray-800 text-center"><div className="text-gray-400 text-xs">Scope</div><div className="text-white font-bold capitalize">{subTab || 'All'}</div></div>
          <div className="bg-[#202026] p-3 rounded border border-gray-800 text-center"><div className="text-gray-400 text-xs">Critical</div><div className="text-red-500 font-bold">{criticalCount}</div></div>
          <div className="bg-[#202026] p-3 rounded border border-gray-800 text-center"><div className="text-gray-400 text-xs">Total</div><div className="text-white font-bold">{alerts.length}</div></div>
        </div>
        <p className="text-sm text-gray-400">Automated analysis has identified {alerts.length} active alerts. Immediate attention required for {criticalCount} critical incidents.</p>
        <button onClick={onClose} className="mt-6 w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded">Close Report</button>
      </div>
    </div>
  );
};

const AccountModal = ({ onClose }) => (
  <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center"><div className="bg-[#1a1a20] p-8 rounded text-white"><h2 className="mb-4 text-xl">Account</h2><button onClick={onClose} className="bg-gray-700 px-4 py-2 rounded">Close</button></div></div>
);

const TutorialsModal = ({ onClose }) => (
  <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center"><div className="bg-[#1a1a20] p-8 rounded text-white max-w-2xl"><h2 className="mb-4 text-xl">Documentation</h2><p className="text-gray-400 mb-6">Official references and guides.</p><button onClick={onClose} className="bg-gray-700 px-4 py-2 rounded">Close</button></div></div>
);

const DeployModal = ({ onClose, onDeploy, target }) => {
  const [username, setUsername] = useState('Administrator');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    await onDeploy(target, username, password);
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center animate-in fade-in">
      <div className="bg-[#1e1e24] border border-[#2d2d35] p-6 rounded-lg w-full max-w-md shadow-2xl">
        <h2 className="text-xl text-white font-light mb-2">Deploy Sentinel Agent</h2>
        <p className="text-gray-400 text-sm mb-6">Install Nocturne Sentinel on <span className="text-purple-400 font-mono">{target?.ip}</span> using WMI.</p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 font-bold mb-2">Admin Username</label>
            <input type="text" className="w-full bg-[#161619] border border-[#333] rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500 transition-colors" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 font-bold mb-2">Admin Password</label>
            <input type="password" className="w-full bg-[#161619] border border-[#333] rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500 transition-colors" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded font-bold transition-all flex items-center gap-2">
            {loading ? <RefreshCw className="animate-spin" size={16} /> : <Download size={16} />}
            {loading ? 'Deploying...' : 'Deploy Agent'}
          </button>
        </div>
      </div>
    </div>
  );
};

const NetworkView = ({ devices, onDeployRequest, onScan, isScanning }) => (
  <div className="space-y-6 animate-in fade-in">
    <div className="flex items-center justify-between">
      <h1 className="text-2xl font-light text-white">NETWORK DISCOVERY</h1>
      <button onClick={onScan} disabled={isScanning} className={`bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded text-sm font-bold flex items-center gap-2 transition-all ${isScanning ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <RefreshCw size={16} className={isScanning ? 'animate-spin' : ''} /> {isScanning ? 'Scanning Subnet...' : 'Scan Network'}
      </button>
    </div>
    <div className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg">
      <div className="flex items-center px-4 py-3 bg-[#161619] border-b border-[#2d2d35] text-xs font-bold text-gray-500 uppercase tracking-wider">
        <div className="w-1/12">Status</div>
        <div className="w-3/12">Hostname</div>
        <div className="w-3/12">IP Address</div>
        <div className="w-3/12">MAC Address</div>
        <div className="w-2/12 text-right">Actions</div>
      </div>
      {devices.length === 0 ? <div className="p-8 text-center text-gray-500">No devices discovered yet. Accessing Network...</div> :
        devices.map((d, i) => (
          <div key={i} className="flex items-center px-4 py-4 border-b border-[#2d2d35] hover:bg-[#25252b] transition-colors group">
            <div className="w-1/12"><div className={`w-2 h-2 rounded-full ${d.status === 'online' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-gray-500'}`} /></div>
            <div className="w-3/12 text-white font-mono text-sm">{d.hostname}</div>
            <div className="w-3/12 text-gray-400 font-mono text-sm">{d.ip}</div>
            <div className="w-3/12 text-gray-500 font-mono text-xs">{d.mac}</div>
            <div className="w-2/12 text-right opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => onDeployRequest(d)} className="text-purple-400 hover:text-purple-300 text-xs font-bold flex items-center gap-1 ml-auto">
                <Download size={12} /> DEPLOY AGENT
              </button>
            </div>
          </div>
        ))
      }
    </div>
  </div>
);

// --- MAIN APP ---
function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [subTab, setSubTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMitigation, setShowMitigation] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [showDeploy, setShowDeploy] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showTutorials, setShowTutorials] = useState(false);
  const [selectedHoneypot, setSelectedHoneypot] = useState(null);
  const [isScopeOpen, setIsScopeOpen] = useState(false);
  const [scope, setScope] = useState('Global');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Data
  const [rawAlerts, setRawAlerts] = useState([]);
  const [honeypots, setHoneypots] = useState([]);
  const [networkDevices, setNetworkDevices] = useState([]);
  const [playbooks, setPlaybooks] = useState([]);
  const [stats, setStats] = useState({ totalAlerts: 0, criticalAlerts: 0, handledAlerts: 0 });
  const [reportContent, setReportContent] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [showGeneratedReport, setShowGeneratedReport] = useState(false);
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [deployTarget, setDeployTarget] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  // Charts
  // Charts - Real Data Processing
  const alertTypeData = useMemo(() => {
    if (rawAlerts.length === 0) return [];

    // Dynamic categorization
    const categories = { 'Ransomware': 0, 'Phishing': 0, 'Network': 0, 'System': 0, 'Malware': 0 };
    rawAlerts.forEach(a => {
      let matched = false;
      for (const key of Object.keys(categories)) {
        if (a.name.includes(key) || a.description.includes(key)) {
          categories[key]++;
          matched = true;
          break;
        }
      }
      if (!matched) categories['System']++; // Fallback category
    });

    return [
      { name: 'Ransomware', value: categories['Ransomware'], color: '#ef4444' },
      { name: 'Phishing', value: categories['Phishing'], color: '#f97316' },
      { name: 'Network', value: categories['Network'], color: '#8b5cf6' },
      { name: 'Malware', value: categories['Malware'], color: '#ec4899' },
      { name: 'System', value: categories['System'], color: '#10b981' }
    ].filter(i => i.value > 0);
  }, [rawAlerts]);

  const trendData = useMemo(() => {
    // Generate last 24h buckets (by hour)
    const buckets = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60 * 60 * 1000);
      buckets.push({
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }), // Nairobi (Local) Time
        hour: d.getHours(), // For matching
        fullDate: d,
        alerts: 0
      });
    }

    rawAlerts.forEach(a => {
      if (!a.timestamp) return;
      const t = new Date(a.timestamp);
      // Determine if within last 12 hours
      const diffMs = now - t;
      if (diffMs > 0 && diffMs < 12 * 60 * 60 * 1000) {
        // Find bucket
        const bucket = buckets.find(b => Math.abs(b.fullDate - t) < 30 * 60 * 1000); // Rough closest hour match
        // Better matching: match hour
        const match = buckets.find(b => b.hour === t.getHours());
        if (match) match.alerts++;
      }
    });

    return buckets.map(b => ({ time: b.time, alerts: b.alerts }));
  }, [rawAlerts]);

  const handleDeployAgent = async (target, username, password) => {
    try {
      await fetch('http://localhost:8000/api/deployment/install', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': 'dev-key-123' },
        body: JSON.stringify({ ip: target.ip, hostname: target.hostname, username, password })
      });
      // Refresh data to show new agent status
      fetchData();
    } catch (e) {
      console.error("Deployment failed", e);
    }
  };

  const scanNetwork = async () => {
    setIsScanning(true);
    try {
      const res = await fetch('http://localhost:8000/api/network/scan', { headers: { 'x-api-key': 'dev-key-123' } });
      const data = await res.json();
      if (Array.isArray(data)) setNetworkDevices(data);
    } catch (e) { console.error("Scan failed", e); }
    finally { setIsScanning(false); }
  };



  const fetchData = async () => {
    // Alerts
    try {
      const res = await fetch('http://localhost:8000/alerts/', { headers: { 'x-api-key': 'dev-key-123' } });
      if (res.ok) {
        const alerts = await res.json();
        if (Array.isArray(alerts)) {
          setRawAlerts(alerts);
          setStats({
            totalAlerts: alerts.length,
            criticalAlerts: alerts.filter(a => a.severity === 'Critical').length,
            handledAlerts: alerts.filter(a => a.handled).length
          });
        }
      }
    } catch (e) { console.error("Alerts fetch failed", e); }

    // Honeypots
    try {
      const res = await fetch('http://localhost:8000/api/honeypots/', { headers: { 'x-api-key': 'dev-key-123' } });
      if (res.ok) {
        const pots = await res.json();
        if (Array.isArray(pots)) setHoneypots(pots);
      }
    } catch (e) { console.error("Honeypots fetch failed", e); }

    // Mock Playbooks if endpoint fails or returns empty
    setPlaybooks([
      { id: 1, name: 'Ransomware Containment', trigger_rule: 'Ransomware', action: 'Isolate Host', created_at: new Date().toISOString() },
      { id: 2, name: 'Block Malicious IPs', trigger_rule: 'Brute Force', action: 'Update Firewall', created_at: new Date().toISOString() }
    ]);
  };

  useEffect(() => { fetchData(); const iv = setInterval(fetchData, 5000); return () => clearInterval(iv); }, []);

  const filteredAlerts = useMemo(() => {
    let filtered = rawAlerts;

    // Dashboard Specific Filtering
    if (activeTab === 'dashboard') {
      if (subTab === 'endpoints') {
        // Filter for alerts related to endpoints (basic heuristic: has source_ip)
        filtered = filtered.filter(a => a.source_ip && a.source_ip !== 'N/A');
      } else if (subTab === 'identity') {
        // Filter for Identity/Auth related alerts
        filtered = filtered.filter(a =>
          (a.name && (a.name.toLowerCase().includes('user') || a.name.toLowerCase().includes('login') || a.name.toLowerCase().includes('auth'))) ||
          (a.description && (a.description.toLowerCase().includes('password') || a.description.toLowerCase().includes('credential')))
        );
      } else if (subTab === 'vulnerability') {
        filtered = filtered.filter(a => a.name.toLowerCase().includes('cve') || a.description.toLowerCase().includes('vulnerab'));
      }
    }

    if (searchQuery) {
      const lower = searchQuery.toLowerCase();
      filtered = filtered.filter(a => a.name.toLowerCase().includes(lower) || a.description.toLowerCase().includes(lower) || a.source_ip.toLowerCase().includes(lower));
    }
    if (filterSeverity !== 'all') filtered = filtered.filter(a => a.severity.toLowerCase() === filterSeverity);
    if (filterStatus !== 'all') filtered = filtered.filter(a => filterStatus === 'handled' ? a.handled : !a.handled);
    return filtered;
  }, [rawAlerts, searchQuery, filterSeverity, filterStatus, activeTab, subTab]);

  const handleDeployHoneypot = async (formData) => {
    try {
      // Ensure port is an integer
      const payload = { ...formData, port: parseInt(formData.port, 10) };
      const res = await fetch('http://localhost:8000/api/honeypots/', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': 'dev-key-123' }, body: JSON.stringify(payload) });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err);
      }
      fetchData();
      setShowDeploy(false);
    } catch (e) {
      console.error(e);
      alert(`Deploy failed: ${e.message}`);
    }
  };

  const handleSimulateAlert = async () => {
    try {
    } catch (e) { }
  };

  const handleAutoResolve = (a) => { setSelectedAlert(a); handleMitigate(); };
  const handleManualOverride = (a) => { alert("Manual override logged."); };

  const handleGenerateReport = async (alertId) => {
    setShowGeneratedReport(true);
    setIsGeneratingReport(true);
    try {
      const res = await fetch(`http://localhost:8000/api/reports/${alertId}`, {
        method: 'GET',
        headers: { 'x-api-key': 'dev-key-123' }
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Server Error (${res.status}): ${errText}`);
      }
      const data = await res.json();
      setReportContent(data.report);
    } catch (e) {
      setReportContent(`Error generating report: ${e.message}`);
      console.error("Report generation failed:", e);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'alerts':
        return (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-light text-white">INCIDENT RESPONSE / ALERTS</h1>
              <div className="flex gap-4">
                <select className="bg-[#1e1e24] border border-[#2d2d35] text-gray-400 text-sm rounded px-3 py-1 outline-none" value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)}><option value="all">Severity: All</option><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select>
                <select className="bg-[#1e1e24] border border-[#2d2d35] text-gray-400 text-sm rounded px-3 py-1 outline-none" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}><option value="all">Status: All</option><option value="open">Open</option><option value="handled">Handled</option></select>
                <div />
              </div>
            </div>
            <div className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg">
              <div className="flex items-center px-4 py-3 bg-[#161619] border-b border-[#2d2d35] text-xs font-bold text-gray-500 uppercase tracking-wider">
                <div className="w-1/12">Sev</div>
                <div className="w-3/12">Alert Name</div>
                <div className="w-3/12">Asset / Source</div>
                <div className="w-2/12">Time</div>
                <div className="w-2/12">Status</div>
                <div className="w-1/12 text-right">Actions</div>
              </div>
              {filteredAlerts.length === 0 ? <div className="p-8 text-center text-gray-500">No alerts found matching filters.</div> :
                filteredAlerts.map(a => <AlertRow key={a.id} severity={a.severity} name={a.name} asset={a.source_ip} vendor="Nocturne" time={new Date(a.timestamp).toLocaleTimeString()} handled={a.handled} onClick={() => { if (a.handled) handleGenerateReport(a.id); else { setSelectedAlert(a); setShowMitigation(true); } }} onAutoResolve={() => handleAutoResolve(a)} onManualOverride={() => handleManualOverride(a)} />)
              }
            </div>
          </div>
        );
      case 'honeypots':
        return <HoneypotList honeypots={honeypots} onDeploy={() => setShowDeploy(true)} onViewEvents={(p) => setSelectedHoneypot(p)} />;
      case 'network':
        return <NetworkView devices={networkDevices} onScan={scanNetwork} isScanning={isScanning} onDeployRequest={(d) => { setDeployTarget(d); setShowDeployModal(true); }} />;
      case 'playbooks':
        return <PlaybooksView playbooks={playbooks} alerts={filteredAlerts} onGenerateReport={handleGenerateReport} />;
      case 'remote-ops':
        return <RemoteOpsView />;
      case 'chat':
        return <ChatView />;
      case 'dashboard':
      default:
        return (
          <>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-1"><h1 className="text-2xl font-light text-white mr-6">DASHBOARDS</h1><div className="flex bg-[#1e1e24] rounded p-1">{['overview', 'endpoints', 'identity'].map(tab => (<button key={tab} onClick={() => setSubTab(tab)} className={`px-4 py-1 text-xs font-medium rounded shadow-sm capitalize transition-colors ${subTab === tab ? 'bg-[#2d2d35] text-white' : 'text-gray-500 hover:text-gray-300'}`}>{tab}</button>))}</div></div>
              <div className="flex items-center gap-3">
                <button onClick={() => setShowReport(true)} className="flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-white border border-[#2d2d35] px-3 py-1.5 rounded"><Printer size={14} /> Report</button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard title="Open alerts" count={stats.totalAlerts - stats.handledAlerts || 0} trendValue="30%" trend={true} isNegative={true} colorClass="bg-purple-500" data={SPARKLINE_DATA_1} colorHex="#a855f7" />
              <StatCard title="Critical" count={stats.criticalAlerts || 0} trendValue="10%" trend={true} isNegative={true} colorClass="bg-red-500" data={SPARKLINE_DATA_2} colorHex="#ef4444" />
              <StatCard title="Handled" count={stats.handledAlerts || 0} trend={false} colorClass="bg-green-500 text-green-500" data={SPARKLINE_DATA_3} colorHex="#10b981" />
              <StatCard title="Assets" count={12} trendValue="Stable" trend={false} colorClass="bg-orange-500" data={SPARKLINE_DATA_4} colorHex="#f97316" />
            </div>
            <div className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg mb-8">
              <div className="p-4 border-b border-[#2d2d35]">
                <h3 className="font-medium text-sm text-gray-300">Active Alerts</h3>
              </div>
              <div className="flex-col">
                <div className="flex items-center px-4 py-3 bg-[#161619] border-b border-[#2d2d35] text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <div className="w-1/12">Sev</div>
                  <div className="w-3/12">Alert Name</div>
                  <div className="w-3/12">Asset / Source</div>
                  <div className="w-2/12">Time</div>
                  <div className="w-2/12">Status</div>
                  <div className="w-1/12 text-right">Actions</div>
                </div>
                {filteredAlerts.slice(0, 5).map(a => <AlertRow key={a.id} severity={a.severity} name={a.name} asset={a.source_ip} vendor="Nocturne" time="Recently" handled={a.handled} onClick={() => { if (a.handled) handleGenerateReport(a.id); else { setSelectedAlert(a); setShowMitigation(true); } }} />)}
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg p-5 h-64 flex flex-col">
                <h3 className="text-gray-300 text-sm font-medium mb-4">Alert Types</h3>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={alertTypeData}
                        innerRadius={45}
                        outerRadius={65}
                        dataKey="value"
                        paddingAngle={5}
                      >
                        {alertTypeData.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <Legend
                        layout="vertical"
                        verticalAlign="middle"
                        align="right"
                        iconSize={8}
                        wrapperStyle={{ fontSize: '10px', color: '#9ca3af', right: 0 }}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '4px', fontSize: '12px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-[#1e1e24] border border-[#2d2d35] rounded-lg p-5 h-64 flex flex-col">
                <h3 className="text-gray-300 text-sm font-medium mb-4">Alert Trend (7 Days)</h3>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2d2d35" vertical={false} />
                      <XAxis
                        dataKey="time"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#6b7280', fontSize: 10 }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#6b7280', fontSize: 10 }}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '4px', fontSize: '12px' }}
                        itemStyle={{ color: '#8b5cf6' }}
                        cursor={{ stroke: '#2d2d35', strokeWidth: 1 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="alerts"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorAlerts)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#111114] text-gray-300 font-sans antialiased overflow-hidden selection:bg-purple-500/30">
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} flex-shrink-0 bg-[#161619] border-r border-[#2d2d35] flex flex-col transition-all duration-300 z-20`}>
        <div className="h-16 flex items-center px-6 border-b border-[#2d2d35] cursor-pointer hover:bg-[#1e1e24]" onClick={() => setActiveTab('dashboard')}><Shield className="text-purple-500 w-6 h-6 mr-3" />{isSidebarOpen && <span className="font-bold text-white tracking-wide text-lg">NOCTURNE</span>}</div>
        <div className="flex-1 overflow-y-auto py-6 space-y-8">
          <div className="px-4"><nav className="space-y-1"><SidebarItem icon={<LayoutDashboard />} label="Dashboards" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} isOpen={isSidebarOpen} /></nav></div>
          <div className="px-4"><nav className="space-y-1"><SidebarItem icon={<AlertTriangle />} label="Alerts" active={activeTab === 'alerts'} onClick={() => setActiveTab('alerts')} badge={stats.totalAlerts} isOpen={isSidebarOpen} /><SidebarItem icon={<Target />} label="Honeypots" active={activeTab === 'honeypots'} onClick={() => setActiveTab('honeypots')} isOpen={isSidebarOpen} /><SidebarItem icon={<Globe />} label="Network Map" active={activeTab === 'network'} onClick={() => setActiveTab('network')} isOpen={isSidebarOpen} /></nav></div>
          <div className="px-4"><nav className="space-y-1"><SidebarItem icon={<Terminal />} label="Remote Ops" active={activeTab === 'remote-ops'} onClick={() => setActiveTab('remote-ops')} isOpen={isSidebarOpen} /><SidebarItem icon={<Box />} label="Playbooks" active={activeTab === 'playbooks'} onClick={() => setActiveTab('playbooks')} isOpen={isSidebarOpen} /></nav></div>
          <div className="px-4"><nav className="space-y-1"><SidebarItem icon={<MessageSquare />} label="Ask AI" active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} isOpen={isSidebarOpen} highlight={true} /></nav></div>
        </div>
        <div className="p-4 border-t border-[#2d2d35]"><button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-[#2d2d35] w-full flex justify-center">{isSidebarOpen ? <ChevronDown className="rotate-90" /> : <Menu />}</button></div>
      </aside>
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-14 bg-[#161619] border-b border-[#2d2d35] flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4 text-sm text-gray-400"><div className="relative"><span className="hover:text-white cursor-pointer flex items-center gap-1 font-medium" onClick={() => setIsScopeOpen(!isScopeOpen)}><Globe size={14} className={isScopeOpen ? 'text-purple-500' : ''} />{scope}<ChevronDown size={14} /></span>{isScopeOpen && <div className="absolute top-full left-0 mt-2 w-48 bg-[#1e1e24] border border-[#2d2d35] rounded shadow-xl z-50"> {['Global', 'US-East', 'EU-West'].map(s => <div key={s} className="px-4 py-2 hover:bg-[#2d2d35] cursor-pointer" onClick={() => { setScope(s); setIsScopeOpen(false); }}>{s}</div>)}</div>}</div><span className="text-gray-600">/</span><span onClick={() => setShowAccount(true)} className="hover:text-white cursor-pointer flex items-center gap-1">Account</span></div>
          <div className="flex items-center gap-4"><div className={`flex items-center bg-[#1e1e24] border border-[#2d2d35] rounded-full px-3 py-1 transition-all ${showSearch ? 'w-64 border-purple-500/50' : 'w-8 border-transparent bg-transparent'}`}><Search size={24} className={`cursor-pointer ${showSearch ? 'text-purple-400' : 'text-gray-400'}`} onClick={() => setShowSearch(!showSearch)} /><input className={`bg-transparent outline-none border-none text-sm text-white ml-2 w-full ${showSearch ? 'block' : 'hidden'}`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} /></div><HelpCircle size={18} className="cursor-pointer hover:text-white" onClick={() => setShowTutorials(true)} /><div onClick={() => setShowAccount(true)} className="w-8 h-8 rounded-full bg-purple-900/50 flex items-center justify-center text-purple-300 text-xs font-bold cursor-pointer">AA</div></div>
        </header>
        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">{renderContent()}</div>
        {showMitigation && <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-end p-8"><div className="w-[500px] bg-[#1a1a20] border border-gray-700 rounded-lg shadow-2xl p-6"><h2 className="text-white mb-4">Mitigation Actions</h2><p className="text-gray-400 mb-4 text-sm">Select actions to neutralize threat.</p><button onClick={handleMitigate} className="w-full bg-purple-600 text-white py-2 rounded">Mitigate</button><button onClick={() => setShowMitigation(false)} className="mt-2 w-full text-gray-400 py-2">Cancel</button></div></div>}
        {showReport && <ReportModal alerts={filteredAlerts} subTab={subTab} onClose={() => setShowReport(false)} />}
        {selectedHoneypot && <HoneypotEventsModal honeypot={selectedHoneypot} onClose={() => setSelectedHoneypot(null)} />}
        {showDeploy && <DeployHoneypotModal onClose={() => setShowDeploy(false)} onDeploy={handleDeployHoneypot} />}
        {showTutorials && <TutorialsModal onClose={() => setShowTutorials(false)} />}
        {showAccount && <AccountModal onClose={() => setShowAccount(false)} />}
        {showGeneratedReport && <GeneratedReportModal content={reportContent} loading={isGeneratingReport} onClose={() => setShowGeneratedReport(false)} />}
      </main>
      {showDeployModal && <DeployModal target={deployTarget} onClose={() => setShowDeployModal(false)} onDeploy={handleDeployAgent} />}
    </div>
  );
}

export default App;
