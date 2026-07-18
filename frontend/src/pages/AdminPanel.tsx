import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import api from '../utils/api';
import { 
  Settings, 
  Users, 
  FileLock2, 
  Save, 
  ShieldAlert, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Threshold slider helpers
  const [thresholdVal, setThresholdVal] = useState('70.0');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [usersRes, settingsRes, logsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/settings'),
        api.get('/admin/logs')
      ]);

      setUsers(usersRes.data);
      setSettings(settingsRes.data);
      setLogs(logsRes.data);

      // Find threshold setting
      const thresh = settingsRes.data.find((s: any) => s.key === 'alert_threshold');
      if (thresh) {
        setThresholdVal(thresh.value);
      }
    } catch (err: any) {
      console.error(err);
      setError('Unauthorized. Only system administrators can access these endpoints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleChange = async (userId: number, role: string) => {
    try {
      setError('');
      setSuccessMsg('');
      const res = await api.put(`/admin/users/${userId}/role?new_role=${role}`);
      setSuccessMsg(res.data.message);
      fetchAdminData();
    } catch (err: any) {
      setError('Failed to update user role access level.');
    }
  };

  const handleSaveThreshold = async () => {
    try {
      setError('');
      setSuccessMsg('');
      await api.put(`/admin/settings/alert_threshold`, { value: thresholdVal });
      setSuccessMsg('Threat Alerting Threshold updated successfully.');
      fetchAdminData();
    } catch (err: any) {
      setError('Failed to update alert settings.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-400">Loading admin console...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="border-b border-slate-900 pb-5 mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight">Admin Console</h1>
          <p className="text-xs text-slate-400">Modify global risk configurations, adjust thresholds, and audit operations</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-2xl text-xs flex items-center gap-2">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          {/* Threshold settings slider */}
          <div className="glass-panel p-6 border-slate-800/80 space-y-4 lg:col-span-1">
            <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
              <Settings size={16} className="text-primary" /> Risk Calibrations
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-bold">Threat Alerting Threshold</span>
                  <span className="text-primary font-black">{thresholdVal}%</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="95"
                  value={parseFloat(thresholdVal)}
                  onChange={(e) => setThresholdVal(e.target.value + '.0')}
                  className="w-full accent-primary bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
                <p className="text-[10px] text-slate-500 leading-normal font-semibold">
                  Risk scores exceeding this value will trigger real-time warning indicators and webhook alerts to security endpoints.
                </p>
              </div>

              <button
                onClick={handleSaveThreshold}
                className="w-full bg-primary hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-bold transition-all glow-primary flex items-center justify-center gap-2"
              >
                <Save size={14} />
                <span>Save Alert Threshold</span>
              </button>
            </div>
          </div>

          {/* User management roles panel */}
          <div className="glass-panel p-6 border-slate-800/80 lg:col-span-2 space-y-4">
            <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
              <Users size={16} className="text-primary" /> System Access & User Roles
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold pb-2">
                    <th className="pb-2">User Email</th>
                    <th className="pb-2">Full Name</th>
                    <th className="pb-2">Access Role</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-900/25">
                      <td className="py-2.5 font-bold text-slate-300">{u.email}</td>
                      <td className="py-2.5 text-slate-400 font-semibold">{u.full_name}</td>
                      <td className="py-2.5">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="bg-slate-950 border border-slate-850 rounded-xl px-2 py-1 text-xs text-slate-300 focus:outline-none"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Analyst">Analyst</option>
                          <option value="Viewer">Viewer</option>
                        </select>
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.is_active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-500'
                        }`}>
                          {u.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Audit Log list */}
        <div className="glass-panel p-6 border-slate-800/80 space-y-4">
          <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
            <FileLock2 size={16} className="text-primary" /> Operations Audit Trail (Last 50 Logs)
          </h3>

          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-bold bg-slate-900/10">
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">User Email</th>
                  <th className="p-3">Action Description</th>
                  <th className="p-3">Ip Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 font-medium">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/20">
                    <td className="p-3 text-slate-500 font-semibold">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="p-3 font-bold text-slate-300">{log.user_email}</td>
                    <td className="p-3 text-slate-400 font-semibold">{log.action}</td>
                    <td className="p-3 text-slate-500 font-mono font-bold">{log.ip_address || '127.0.0.1'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
export default AdminPanel;
