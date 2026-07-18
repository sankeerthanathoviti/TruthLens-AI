import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import api from '../utils/api';
import { 
  Search, 
  Filter, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  RefreshCw
} from 'lucide-react';

export const CaseManagement: React.FC = () => {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const fetchCases = async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (statusFilter) params.status_filter = statusFilter;
      if (riskFilter) params.risk_filter = riskFilter;
      
      const response = await api.get('/cases', { params });
      setCases(response.data);
    } catch (err) {
      console.error('Failed to download cases queue.', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [statusFilter, riskFilter]);

  const filteredCases = cases.filter(c => 
    c.candidate_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.id_number && c.id_number.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const riskColors: Record<string, string> = {
    Safe: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Low: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    High: 'text-red-400 bg-red-500/10 border-red-500/20',
    Critical: 'text-red-600 bg-red-950/20 border-red-900/30'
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
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5 mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Case Management</h1>
            <p className="text-xs text-slate-400">Review, approve, or escalate candidate verification files</p>
          </div>
          <button 
            onClick={fetchCases}
            className="p-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-white flex items-center gap-2 self-start md:self-auto text-xs font-bold"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Reload Queue</span>
          </button>
        </div>

        {/* Filter Toolbar Controls */}
        <div className="glass-panel p-4 border-slate-800/80 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate name or ID..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-semibold">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Escalated">Escalated</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-semibold">Risk:</span>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="">All Risks</option>
                <option value="Safe">Safe</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
        </div>

        {/* Verification Queue Table */}
        <div className="glass-panel border-slate-800/80 overflow-hidden">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2">
              <div className="h-8 w-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-semibold text-slate-400">Filtering verification list...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold bg-slate-900/10">
                    <th className="p-4">Case ID</th>
                    <th className="p-4">Candidate Name</th>
                    <th className="p-4">Document Type</th>
                    <th className="p-4">ID Number</th>
                    <th className="p-4 text-center">Threat Score</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Submitted Date</th>
                    <th className="p-4 text-right">Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60">
                  {filteredCases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-900/35 transition-colors group">
                      <td className="p-4 text-slate-500 font-mono font-bold">#{c.id}</td>
                      <td className="p-4 font-bold text-slate-200 group-hover:text-primary transition-colors">
                        {c.candidate_name}
                      </td>
                      <td className="p-4 text-slate-400 font-medium">{c.id_type || 'N/A'}</td>
                      <td className="p-4 font-mono text-slate-500 font-semibold">{c.id_number || 'N/A'}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${riskColors[c.risk_level] || ''}`}>
                          {c.risk_score}% {c.risk_level}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusColors[c.status] || ''}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 font-medium">
                        {new Date(c.created_at).toLocaleDateString()} {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => navigate(`/cases/${c.id}`)}
                          className="inline-flex items-center gap-1 bg-slate-800 hover:bg-primary hover:text-white border border-slate-700/80 hover:border-transparent px-3 py-1.5 rounded-xl font-bold text-slate-300 transition-all"
                        >
                          <span>Review</span>
                          <ChevronRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredCases.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-slate-500 font-semibold">
                        No verification cases match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
export default CaseManagement;
