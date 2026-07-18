import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import api from '../utils/api';
import { 
  Users, 
  ShieldAlert, 
  CheckCircle2, 
  Activity, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  FileCheck,
  Search
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const statsRes = await api.get('/dashboard');
        setStats(statsRes.data);

        // Fetch recent cases
        const casesRes = await api.get('/cases');
        setCases(casesRes.data.slice(0, 5)); // Show recent 5 cases
      } catch (err: any) {
        console.error(err);
        setError('Failed to download dashboard statistics from the secure API endpoints.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-400">Loading system metrics...</p>
          </div>
        </main>
      </div>
    );
  }

  // Formatting variables for chart consumption
  const riskPieData = stats ? Object.entries(stats.risk_distribution).map(([name, value]) => ({
    name, value
  })) : [];

  const docPieData = stats ? Object.entries(stats.document_type_distribution).map(([name, value]) => ({
    name, value
  })) : [];

  const radarData = stats ? Object.entries(stats.status_distribution).map(([name, value]) => ({
    subject: name, A: value, fullMark: 10
  })) : [];

  // Color mapping
  const riskColors: Record<string, string> = {
    Safe: '#10B981',
    Low: '#3B82F6',
    Medium: '#F59E0B',
    High: '#EF4444',
    Critical: '#7F1D1D'
  };

  const statusColors: Record<string, string> = {
    Approved: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    Rejected: 'bg-red-500/10 border-red-500/20 text-red-500',
    Pending: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500',
    Escalated: 'bg-orange-500/10 border-orange-500/20 text-orange-400'
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        {/* Header Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5 mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Security Analytics</h1>
            <p className="text-xs text-slate-400">Real-time deepfake checks and identity risk operations dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/upload')}
              className="bg-primary hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 glow-primary"
            >
              Verify New Candidate
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Grid Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Audited</span>
                <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400"><FileCheck size={16} /></div>
              </div>
              <p className="text-3xl font-extrabold text-white">{stats.total_verifications}</p>
              <p className="text-[10px] text-slate-500 font-semibold mt-2">All uploads processed</p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Frauds Blocked</span>
                <div className="p-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500"><ShieldAlert size={16} /></div>
              </div>
              <p className="text-3xl font-extrabold text-red-500">{stats.frauds_detected}</p>
              <p className="text-[10px] text-slate-500 font-semibold mt-2">Risk &gt; 60% or rejected</p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Pending Review</span>
                <div className="p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-500"><Clock size={16} /></div>
              </div>
              <p className="text-3xl font-extrabold text-yellow-500">{stats.pending_reviews}</p>
              <p className="text-[10px] text-slate-500 font-semibold mt-2">Requires manual resolution</p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Average Risk Score</span>
                <div className="p-2 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400"><Activity size={16} /></div>
              </div>
              <p className="text-3xl font-extrabold text-white">{stats.average_risk_score}%</p>
              <p className="text-[10px] text-slate-500 font-semibold mt-2">System-wide mean risk</p>
            </div>
          </div>
        )}

        {/* Charts Section */}
        {stats && (
          <div className="grid lg:grid-cols-3 gap-6 mb-6">
            {/* Main Area Chart: verification trends */}
            <div className="glass-panel p-5 border-slate-800/80 lg:col-span-2">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-extrabold text-sm">Upload & Verification Activity</h3>
                  <p className="text-[10px] text-slate-500">Chronological volume processed over past 7 days</p>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                  <TrendingUp size={10} />
                  <span>99.6% Service Uptime</span>
                </div>
              </div>
              
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.daily_verifications} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVerify" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="date" stroke="#64748B" fontSize={10} />
                    <YAxis stroke="#64748B" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="verifications" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorVerify)" name="Total Cases" />
                    <Area type="monotone" dataKey="processed" stroke="#10B981" strokeWidth={2} fillOpacity={0} name="Processed Clean" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie Chart: Risk Distribution */}
            <div className="glass-panel p-5 border-slate-800/80">
              <h3 className="font-extrabold text-sm mb-1">Risk Category Breakdown</h3>
              <p className="text-[10px] text-slate-500 mb-6">Percentage of uploads classified under threat zones</p>
              
              <div className="h-48 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {riskPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={riskColors[entry.name] || '#64748B'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Gauge Stats */}
                <div className="absolute inset-0 flex flex-col items-center justify-center -translate-y-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase">Fraud Rate</span>
                  <span className="text-xl font-black text-red-500">
                    {stats.total_verifications > 0 
                      ? Math.round((stats.frauds_detected / stats.total_verifications) * 100)
                      : 0}%
                  </span>
                </div>
              </div>
              
              {/* Legend Legend */}
              <div className="grid grid-cols-3 gap-2 mt-4 text-[10px]">
                {riskPieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5 font-medium text-slate-400">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: riskColors[entry.name] }}></span>
                    <span className="truncate">{entry.name}: {entry.value as any}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Verifications list */}
          <div className="glass-panel p-5 border-slate-800/80 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-extrabold text-sm">Recent Audit Queue</h3>
                <p className="text-[10px] text-slate-500 font-semibold">Latest candidates uploaded to the analysis pipeline</p>
              </div>
              <Link to="/cases" className="text-xs text-primary hover:underline font-bold">View full queue</Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold">
                    <th className="pb-3">Candidate</th>
                    <th className="pb-3">ID Type</th>
                    <th className="pb-3 text-center">Risk Score</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {cases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-900/20 group transition-colors">
                      <td className="py-3 font-semibold text-slate-200">{c.candidate_name}</td>
                      <td className="py-3 text-slate-400 font-medium">{c.id_type || 'N/A'}</td>
                      <td className="py-3 text-center">
                        <span 
                          className="font-bold px-2 py-0.5 rounded text-[10px]"
                          style={{ 
                            backgroundColor: `${riskColors[c.risk_level]}15`,
                            color: riskColors[c.risk_level],
                            border: `1px solid ${riskColors[c.risk_level]}30`
                          }}
                        >
                          {c.risk_score}%
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusColors[c.status] || ''}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => navigate(`/cases/${c.id}`)}
                          className="text-primary hover:text-white font-bold hover:underline transition-colors"
                        >
                          Audit File
                        </button>
                      </td>
                    </tr>
                  ))}
                  {cases.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500 font-semibold">
                        No verification cases found in database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Document Distribution and quick warning panel */}
          <div className="glass-panel p-5 border-slate-800/80 space-y-6">
            <div>
              <h3 className="font-extrabold text-sm mb-1">ID Document Distribution</h3>
              <p className="text-[10px] text-slate-500 mb-4">Volume comparison by verification type</p>
              
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={docPieData} layout="vertical" margin={{ left: -10, right: 10, top: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" stroke="#64748B" fontSize={9} />
                    <YAxis type="category" dataKey="name" stroke="#64748B" fontSize={9} width={80} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px', fontSize: '10px' }} />
                    <Bar dataKey="value" fill="#06B6D4" radius={[0, 4, 4, 0]}>
                      {docPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#2563EB' : '#06B6D4'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Fraud triggers list */}
            <div className="border-t border-slate-800/80 pt-4 space-y-3">
              <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Active Threat Indicators</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-red-500/5 border border-red-500/10 p-2.5 rounded-xl text-[10px] text-red-400">
                  <div className="h-2 w-2 rounded-full bg-red-500 animate-ping"></div>
                  <span>High GAN Artifact detected on Aadhaar file. Escalated immediately.</span>
                </div>
                <div className="flex items-center gap-3 bg-orange-500/5 border border-orange-500/10 p-2.5 rounded-xl text-[10px] text-orange-400">
                  <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                  <span>Vocal clone pitch variance triggered on WAV statements. Audit requested.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
export default Dashboard;
