import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Gauge } from '../components/Gauge';
import { BoundingBox } from '../components/BoundingBox';
import { AskAIChat } from '../components/AskAIChat';
import api from '../utils/api';
import { 
  FileText, ShieldAlert, CheckCircle2, AlertTriangle, Download, 
  ChevronLeft, Send, Sparkles, Image, Video, Volume2, History, AlertCircle, Users
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line
} from 'recharts';

export const CaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'overview' | 'identity' | 'deepfake' | 'workflow'>('overview');
  
  // Status controls
  const [actionComment, setActionComment] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  
  // Chat comment
  const [newComment, setNewComment] = useState('');

  const fetchCaseDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/cases/${id}`);
      setCaseData(response.data);
    } catch (err) {
      console.error(err);
      setActionError('Failed to download case detail auditing logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCaseDetails();
  }, [id]);

  const handleAction = async (statusType: 'Approved' | 'Rejected' | 'Escalated') => {
    try {
      setActionError('');
      setActionLoading(true);
      await api.post(`/cases/${id}/action`, {
        status: statusType,
        comment: actionComment || `Status set to ${statusType} manually by analyst.`
      });
      setActionComment('');
      fetchCaseDetails();
    } catch (err: any) {
      console.error(err);
      setActionError(err.response?.data?.detail || 'Failed to update case resolution status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await api.post(`/cases/${id}/comments`, { comment_text: newComment });
      setNewComment('');
      fetchCaseDetails();
    } catch (err) {
      console.error(err);
      setActionError('Failed to upload analyst comment.');
    }
  };

  const downloadReport = () => {
    // Redirect browser directly to PDF route to invoke file save dialog
    window.open(`http://localhost:8000/report/${id}`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-400">Loading audit profile...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center gap-4">
          <AlertCircle className="h-12 w-12 text-red-500" />
          <h2 className="text-lg font-bold">Case not found.</h2>
          <button onClick={() => navigate('/cases')} className="bg-primary px-4 py-2 rounded-xl text-xs font-bold">Back to cases</button>
        </main>
      </div>
    );
  }

  const results = caseData.analysis_results || {};
  const riskSummary = results.risk_engine || {};
  const docAnalysis = results.document_analysis || {};
  const faceAnalysis = results.face_matching || {};
  const imgAnalysis = results.image_analysis || {};
  const liveness = results.liveness_detection || {};
  const videoAnalysis = results.video_analysis || {};
  const voiceAnalysis = results.voice_analysis || {};

  // Format SHAP data for chart
  const shapRaw = riskSummary.shap_analysis?.shap_values || {};
  const shapChartData = Object.entries(shapRaw).map(([name, value]) => ({
    name,
    value: Number(value),
    // Positive means adds to fraud risk, negative subtracts
    color: Number(value) >= 0 ? '#EF4444' : '#10B981'
  }));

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
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden relative">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto p-6 md:p-8 pb-24">
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-900 pb-5 mb-6 gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/cases')}
              className="p-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-white"
            >
              <ChevronLeft size={16} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight">Case Audit: {caseData.candidate_name}</h1>
                <span className="text-[10px] font-mono text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full font-bold">
                  #{caseData.id}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Auditing verification logs. Created: {new Date(caseData.created_at).toLocaleString()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${statusColors[caseData.status]}`}>
              {caseData.status}
            </span>
            <button 
              onClick={downloadReport}
              className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 hover:border-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
            >
              <Download size={14} />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {actionError && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{actionError}</span>
          </div>
        )}

        {/* Layout Tabs Headers */}
        <div className="flex border-b border-slate-900 mb-6 text-xs font-bold gap-6">
          {(['overview', 'identity', 'deepfake', 'workflow'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 capitalize transition-all border-b-2 -mb-[2px] ${
                activeTab === tab 
                  ? 'border-primary text-primary font-extrabold' 
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'deepfake' ? 'Deepfake Audit' : tab}
            </button>
          ))}
        </div>

        {/* Tab 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Gauges Gauge panel */}
              <div className="glass-panel p-6 border-slate-800/80 flex flex-col items-center justify-center text-center">
                <h3 className="font-extrabold text-sm mb-6 text-slate-300">Unified Aggregated Threat Risk</h3>
                <Gauge 
                  value={caseData.risk_score} 
                  size={160} 
                  strokeWidth={14} 
                  label="Threat Score" 
                  showPulse={caseData.risk_score >= 60} 
                />
                <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold border mt-6 ${riskColors[caseData.risk_level]}`}>
                  {caseData.risk_level} Risk Category
                </span>
              </div>

              {/* Reasons panel */}
              <div className="glass-panel p-6 border-slate-800/80 lg:col-span-2 space-y-4">
                <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
                  <ShieldAlert size={16} className="text-primary" /> Risk Evaluation Explanations
                </h3>
                
                <div className="space-y-3">
                  {riskSummary.reasons?.map((reason: string, idx: number) => (
                    <div key={idx} className="flex gap-3 bg-slate-950/40 border border-slate-900 p-3.5 rounded-xl text-xs items-start">
                      <div className="p-1 bg-red-500/10 text-red-500 rounded border border-red-500/20 shrink-0 mt-0.5">
                        <AlertTriangle size={12} />
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-slate-200">{reason}</p>
                        <p className="text-[10px] text-slate-500">Subsystem models identified anomalous signature matching thresholds.</p>
                      </div>
                    </div>
                  ))}
                  {(!riskSummary.reasons || riskSummary.reasons.length === 0) && (
                    <p className="text-xs text-slate-500 py-6 text-center font-semibold">No critical warning triggers registered.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Explainable AI (SHAP) Waterfall Chart */}
            <div className="glass-panel p-6 border-slate-800/80">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-extrabold text-sm">Explainable AI (SHAP) Model Attribution</h3>
                  <p className="text-[10px] text-slate-500">Visualizing Shapley value contributions shifting default base score (20.0%) to final threat rating</p>
                </div>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shapChartData} layout="vertical" margin={{ left: 10, right: 30, top: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" stroke="#64748B" fontSize={10} />
                    <YAxis type="category" dataKey="name" stroke="#64748B" fontSize={10} width={130} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px', fontSize: '11px' }}
                      formatter={(val: any) => [`${Number(val) > 0 ? '+' : ''}${val}`, 'SHAP Value']}
                    />
                    <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {shapChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: IDENTITY VERIFICATION */}
        {activeTab === 'identity' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* OCR extracted details */}
            <div className="glass-panel p-6 border-slate-800/80 space-y-6">
              <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
                <FileText size={16} className="text-primary" /> OCR Document Verification (EasyOCR)
              </h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-4 border border-slate-900 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Extracted Full Name</span>
                    <span className="font-bold text-slate-200">{docAnalysis.ocr_data?.full_name || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Date of Birth</span>
                    <span className="font-bold text-slate-200">{docAnalysis.ocr_data?.date_of_birth || 'N/A'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-4 border border-slate-900 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">ID Number Extracted</span>
                    <span className="font-bold text-slate-200 font-mono">{docAnalysis.ocr_data?.id_number || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Expiry Date</span>
                    <span className="font-bold text-slate-200">{docAnalysis.ocr_data?.expiry_date || 'N/A'}</span>
                  </div>
                </div>

                {/* Forgery Checks list */}
                <div className="border-t border-slate-900 pt-4 space-y-3">
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Document Forgery Checks</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center py-2 border-b border-slate-900/60">
                      <span className="text-slate-400">Font Alignment & Consistency</span>
                      <span className={`font-bold ${docAnalysis.tampering_checks?.font_inconsistencies ? 'text-red-500' : 'text-emerald-400'}`}>
                        {docAnalysis.tampering_checks?.font_inconsistencies ? '⚠️ INCONSISTENT' : '✅ Verified'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-900/60">
                      <span className="text-slate-400">ID QR Code Validation</span>
                      <span className={`font-bold ${docAnalysis.tampering_checks?.qr_code_validation?.includes('Invalid') ? 'text-red-500' : 'text-emerald-400'}`}>
                        {docAnalysis.tampering_checks?.qr_code_validation || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-slate-400">Copy reprint raster artifact</span>
                      <span className={`font-bold ${docAnalysis.tampering_checks?.copy_reprint_artifact ? 'text-red-500' : 'text-emerald-400'}`}>
                        {docAnalysis.tampering_checks?.copy_reprint_artifact ? '⚠️ DETECTED' : '✅ Clear'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Face verification block */}
            <div className="glass-panel p-6 border-slate-800/80 space-y-6">
              <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
                <Users size={16} className="text-primary" /> Face Verification & Liveness Audit
              </h3>

              <div className="flex flex-col items-center justify-center p-4 bg-slate-950/40 border border-slate-900 rounded-xl text-center space-y-4">
                <div className="flex justify-around items-center w-full max-w-sm mb-4">
                  {/* Photo details */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold block">ID PHOTO FACE</span>
                    <div className="h-20 w-20 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center text-slate-500 font-mono text-[9px] uppercase font-bold">
                      [Document]
                    </div>
                  </div>
                  
                  {/* Gauge */}
                  <Gauge 
                    value={faceAnalysis.match_percentage || 0} 
                    size={100} 
                    strokeWidth={8} 
                    label="Similarity" 
                  />

                  {/* Selfie Details */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold block">LIVE SELFIE</span>
                    <div className="h-20 w-20 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center text-slate-500 font-mono text-[9px] uppercase font-bold">
                      [Selfie]
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full text-left text-xs border-t border-slate-900 pt-4">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block uppercase mb-0.5">Cosine Similarity</span>
                    <span className="font-extrabold text-slate-200 font-mono">{faceAnalysis.cosine_similarity || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block uppercase mb-0.5">Euclidean Distance</span>
                    <span className="font-extrabold text-slate-200 font-mono">{faceAnalysis.face_distance || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Liveness results */}
              <div className="border-t border-slate-900 pt-4 space-y-3">
                <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Selfie Liveness check (Anti-Spoof)</h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-950/40 p-3 border border-slate-900 rounded-xl">
                    <span className="text-slate-500 block font-semibold text-[9px] uppercase mb-0.5">Liveness Status</span>
                    <span className={`font-extrabold ${liveness.liveness_status === 'Spoof' ? 'text-red-500' : 'text-emerald-400'}`}>
                      {liveness.liveness_status === 'Spoof' ? '⚠️ Presentation Attack' : '✅ Live Human'}
                    </span>
                  </div>
                  <div className="bg-slate-950/40 p-3 border border-slate-900 rounded-xl">
                    <span className="text-slate-500 block font-semibold text-[9px] uppercase mb-0.5">Moire Screen Scan</span>
                    <span className={`font-extrabold ${liveness.metrics?.moire_pattern_detected ? 'text-red-500' : 'text-emerald-400'}`}>
                      {liveness.metrics?.moire_pattern_detected ? '⚠️ MOIRE PRESENT' : '✅ Clear'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: DEEPFAKE AUDIT */}
        {activeTab === 'deepfake' && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* ELA Image heatmap */}
              <div className="glass-panel p-6 border-slate-800/80 space-y-4">
                <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
                  <Image size={16} className="text-primary" /> Error Level Analysis (ELA) Noise Heatmap
                </h3>
                <p className="text-[10px] text-slate-500">Highlighted coordinates locate high-frequency variance indicating cut-and-paste manipulation boundaries:</p>
                
                <div className="relative border border-slate-800 bg-slate-950/60 rounded-xl p-6 h-64 flex items-center justify-center">
                  {/* Grid overlay simulate noise */}
                  <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
                  
                  {/* Glowing heatmap coordinates */}
                  {imgAnalysis.ela_heatmap?.map((spot: any, idx: number) => (
                    <span 
                      key={idx}
                      className="absolute rounded-full animate-pulse"
                      style={{ 
                        left: `${spot.x * 100}%`, 
                        top: `${spot.y * 100}%`,
                        width: `${spot.intensity * 20}px`,
                        height: `${spot.intensity * 20}px`,
                        backgroundColor: `rgba(239, 68, 68, ${spot.intensity * 0.7})`,
                        filter: 'blur(3px)'
                      }}
                    ></span>
                  ))}
                  <div className="z-10 text-center font-mono text-[9px] uppercase text-slate-500 border border-slate-900 bg-slate-950 p-2 rounded">
                    ELA Heatmap Layer Overlay: {imgAnalysis.ela_heatmap?.length || 0} Tampering hot spots
                  </div>
                </div>
              </div>

              {/* Audio Wave clone checks */}
              <div className="glass-panel p-6 border-slate-800/80 space-y-4">
                <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
                  <Volume2 size={16} className="text-primary" /> cloned Audio MFCC Spectrums
                </h3>
                <p className="text-[10px] text-slate-500">Transcribed: "{voiceAnalysis.speech_to_text || 'No voice statements uploaded'}"</p>
                
                {/* MFCC Line Chart */}
                <div className="h-56">
                  {voiceAnalysis.mfcc_coefficients ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={voiceAnalysis.mfcc_coefficients[0]?.map((v: number, idx: number) => ({
                        idx: `C${idx}`,
                        coeff1: v,
                        coeff2: voiceAnalysis.mfcc_coefficients[1]?.[idx] || 0,
                        coeff3: voiceAnalysis.mfcc_coefficients[2]?.[idx] || 0
                      }))} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" />
                        <XAxis dataKey="idx" stroke="#64748B" fontSize={9} />
                        <YAxis stroke="#64748B" fontSize={9} />
                        <Line type="monotone" dataKey="coeff1" stroke="#2563EB" strokeWidth={1.5} dot={false} name="MFCC Band 1" />
                        <Line type="monotone" dataKey="coeff2" stroke="#06B6D4" strokeWidth={1.5} dot={false} name="MFCC Band 2" />
                        <Line type="monotone" dataKey="coeff3" stroke="#10B981" strokeWidth={1.5} dot={false} name="MFCC Band 3" />
                        <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px', fontSize: '9px' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500 text-[10px] uppercase font-bold">
                      No Audio Uploaded
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Video frame-by-frame deepfake timeline */}
            {videoAnalysis.timeline && (
              <div className="glass-panel p-6 border-slate-800/80 space-y-4">
                <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
                  <Video size={16} className="text-primary" /> video frame timeline deepfake audit
                </h3>
                <p className="text-[10px] text-slate-500">Line chart tracks deepfake and face swap confidence ratios over the video duration:</p>
                
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={videoAnalysis.timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" />
                      <XAxis dataKey="timestamp_sec" stroke="#64748B" fontSize={10} tickFormatter={(v: any) => `${v}s`} />
                      <YAxis stroke="#64748B" fontSize={10} />
                      <Line type="monotone" dataKey="deepfake_probability" stroke="#EF4444" strokeWidth={2} name="Deepfake Prob" />
                      <Line type="monotone" dataKey="lip_sync_error" stroke="#F59E0B" strokeWidth={1.5} name="Lip Sync Discrepancy" />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px', fontSize: '11px' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: WORKFLOW & ACTION HISTORY */}
        {activeTab === 'workflow' && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Action form */}
            <div className="glass-panel p-6 border-slate-800/80 space-y-4 lg:col-span-1 h-fit">
              <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3">Resolve Verification Status</h3>
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 font-mono">RESOLUTION COMMENT</label>
                  <textarea
                    value={actionComment}
                    onChange={(e) => setActionComment(e.target.value)}
                    placeholder="Enter reasoning overrides for status updates..."
                    className="w-full h-24 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleAction('Approved')}
                    disabled={actionLoading}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-bold transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction('Rejected')}
                    disabled={actionLoading}
                    className="bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl text-xs font-bold transition-colors"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleAction('Escalated')}
                    disabled={actionLoading}
                    className="bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-xl text-xs font-bold transition-colors"
                  >
                    Escalate
                  </button>
                </div>
              </div>
            </div>

            {/* Case Timeline Resolution history */}
            <div className="glass-panel p-6 border-slate-800/80 lg:col-span-2 space-y-6">
              <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
                <History size={16} className="text-primary" /> Case Event & Comments Timeline
              </h3>

              {/* Timeline steps */}
              <div className="space-y-6 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-800">
                {caseData.timeline?.map((evt: any) => (
                  <div key={evt.id} className="flex gap-4 relative">
                    <div className="h-7 w-7 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 z-10 text-primary">
                      <Sparkles size={12} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-200">{evt.event_description}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-semibold">
                        Logged by {evt.performed_by} • {new Date(evt.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Comments box */}
              <div className="border-t border-slate-900 pt-6 space-y-4">
                <h4 className="text-xs font-extrabold text-slate-400">Analyst Remarks</h4>
                
                <div className="space-y-3 max-h-40 overflow-y-auto pr-2">
                  {caseData.comments?.map((c: any) => (
                    <div key={c.id} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl text-xs">
                      <p className="text-slate-300 leading-relaxed">{c.comment_text}</p>
                      <p className="text-[9px] text-slate-500 font-bold mt-1.5 uppercase">
                        {c.user_name} • {new Date(c.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                  {(!caseData.comments || caseData.comments.length === 0) && (
                    <p className="text-xs text-slate-500 py-2 font-semibold">No comments added.</p>
                  )}
                </div>

                <form onSubmit={handleAddComment} className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Type comments..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    className="p-2.5 bg-primary hover:bg-blue-700 text-white rounded-xl transition-all glow-primary"
                  >
                    <Send size={12} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Chatbot floating Widget */}
        <AskAIChat caseData={caseData} />
      </main>
    </div>
  );
};
export default CaseDetail;
