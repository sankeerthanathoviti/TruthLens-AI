import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import api from '../utils/api';
import { 
  UploadCloud, 
  FileText, 
  Image, 
  Video, 
  Volume2, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

interface FileUploadState {
  file: File;
  type: 'document' | 'selfie' | 'video' | 'audio';
  progress: number;
  serverPath: string | null;
  error: string | null;
}

export const UploadCenter: React.FC = () => {
  const [candidateName, setCandidateName] = useState('');
  const [idType, setIdType] = useState('Passport');
  const [idNumber, setIdNumber] = useState('');
  
  const [uploads, setUploads] = useState<Record<string, FileUploadState>>({});
  const [loading, setLoading] = useState(false);
  const [pipelineError, setPipelineError] = useState('');
  const navigate = useNavigate();

  const fileInputRefs = {
    document: useRef<HTMLInputElement>(null),
    selfie: useRef<HTMLInputElement>(null),
    video: useRef<HTMLInputElement>(null),
    audio: useRef<HTMLInputElement>(null)
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const uploadToBackend = async (file: File, key: 'document' | 'selfie' | 'video' | 'audio') => {
    const formData = new FormData();
    formData.append('file', file);

    // Initial update
    setUploads((prev) => ({
      ...prev,
      [key]: { file, type: key, progress: 10, serverPath: null, error: null }
    }));

    try {
      // Simulate progressive upload visually for UX since local APIs are ultra-fast
      const interval = setInterval(() => {
        setUploads((prev) => {
          const item = prev[key];
          if (!item || item.progress >= 85) {
            clearInterval(interval);
            return prev;
          }
          return { ...prev, [key]: { ...item, progress: item.progress + 15 } };
        });
      }, 150);

      const response = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      clearInterval(interval);

      setUploads((prev) => ({
        ...prev,
        [key]: { 
          ...prev[key], 
          progress: 100, 
          serverPath: response.data.saved_path, 
          error: null 
        }
      }));
    } catch (err: any) {
      console.error(err);
      setUploads((prev) => ({
        ...prev,
        [key]: { 
          ...prev[key], 
          progress: 0, 
          serverPath: null, 
          error: err.response?.data?.detail || 'Failed to upload media file.' 
        }
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, key: 'document' | 'selfie' | 'video' | 'audio') => {
    const files = e.target.files;
    if (files && files.length > 0) {
      uploadToBackend(files[0], key);
    }
  };

  const handleDrop = (e: React.DragEvent, key: 'document' | 'selfie' | 'video' | 'audio') => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      uploadToBackend(files[0], key);
    }
  };

  const removeFile = (key: 'document' | 'selfie' | 'video' | 'audio') => {
    setUploads((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    if (fileInputRefs[key].current) {
      fileInputRefs[key].current!.value = '';
    }
  };

  const runAnalysisPipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName) {
      setPipelineError('Candidate name is required to run verification.');
      return;
    }

    if (!uploads.document?.serverPath || !uploads.selfie?.serverPath) {
      setPipelineError('Please upload both the KYC Document and Live Selfie to begin matching.');
      return;
    }

    try {
      setPipelineError('');
      setLoading(true);

      const params = new URLSearchParams();
      params.append('candidate_name', candidateName);
      params.append('id_type', idType);
      params.append('id_number', idNumber);
      params.append('document_path', uploads.document.serverPath);
      params.append('selfie_path', uploads.selfie.serverPath);
      
      if (uploads.video?.serverPath) {
        params.append('video_path', uploads.video.serverPath);
      }
      if (uploads.audio?.serverPath) {
        params.append('audio_path', uploads.audio.serverPath);
      }

      const response = await api.post('/cases/verify-pipeline', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      // Redirect to case audit report detail
      navigate(`/cases/${response.data.id}`);
    } catch (err: any) {
      console.error(err);
      setPipelineError(err.response?.data?.detail || 'Failed to execute multi-modal risk scoring check.');
    } finally {
      setLoading(false);
    }
  };

  const renderDropZone = (
    key: 'document' | 'selfie' | 'video' | 'audio', 
    label: string, 
    accepts: string,
    Icon: any,
    req = false
  ) => {
    const uploadItem = uploads[key];

    return (
      <div 
        className="space-y-2"
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, key)}
      >
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-slate-400">
            {label} {req && <span className="text-red-500">*</span>}
          </span>
          {uploadItem?.progress === 100 && (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 size={12} /> Uploaded
            </span>
          )}
        </div>

        {!uploadItem ? (
          <div 
            onClick={() => fileInputRefs[key].current?.click()}
            className="h-32 border-2 border-dashed border-slate-800 hover:border-primary/50 bg-slate-900/20 hover:bg-slate-900/40 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 gap-2 p-4 text-center"
          >
            <div className="p-2 bg-slate-800 rounded-xl text-slate-400 group-hover:text-primary"><Icon size={20} /></div>
            <p className="text-[10px] text-slate-400">Drag & drop or <span className="text-primary font-bold">browse</span></p>
            <p className="text-[8px] text-slate-500">Supports: {accepts.replace(/\./g, ' ').toUpperCase()}</p>
            <input
              type="file"
              ref={fileInputRefs[key]}
              accept={accepts}
              onChange={(e) => handleFileChange(e, key)}
              className="hidden"
            />
          </div>
        ) : (
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-slate-800 rounded-xl text-primary shrink-0"><Icon size={18} /></div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">{uploadItem.file.name}</p>
                <p className="text-[9px] text-slate-500 font-semibold">{(uploadItem.file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {uploadItem.progress < 100 ? (
                <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden shrink-0">
                  <div className="bg-primary h-full transition-all duration-300" style={{ width: `${uploadItem.progress}%` }}></div>
                </div>
              ) : (
                <button 
                  type="button"
                  onClick={() => removeFile(key)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>
        )}
        {uploadItem?.error && (
          <p className="text-[10px] text-red-500 font-bold flex items-center gap-1">
            <AlertCircle size={10} /> {uploadItem.error}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="border-b border-slate-900 pb-5 mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight">Identity Verification Center</h1>
          <p className="text-xs text-slate-400">Initiate automated facial verification and media deepfake scans</p>
        </div>

        {pipelineError && (
          <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{pipelineError}</span>
          </div>
        )}

        <form onSubmit={runAnalysisPipeline} className="grid lg:grid-cols-3 gap-6">
          {/* Left panel: candidate form details */}
          <div className="glass-panel p-6 border-slate-800/80 space-y-4 lg:col-span-1">
            <h3 className="font-extrabold text-sm border-b border-slate-900 pb-3 flex items-center gap-2">
              <Sparkles size={16} className="text-primary" /> Candidate Particulars
            </h3>
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Candidate Name *</label>
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Amit Sharma"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-primary"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">ID Document Type</label>
              <select
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-primary"
              >
                <option value="Passport">International Passport</option>
                <option value="Aadhaar Card">Aadhaar Card (India)</option>
                <option value="PAN Card">PAN Card (India)</option>
                <option value="Driving License">Driving License</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Document Number (Optional)</label>
              <input
                type="text"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder="Z1234567 or 5432 9876 1234"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-primary"
              />
              <p className="text-[10px] text-slate-500 font-semibold">
                Will be cross-referenced against extracted document OCR text fields.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-blue-700 disabled:bg-blue-800/50 disabled:cursor-not-allowed text-white py-3 rounded-xl text-xs font-bold transition-all duration-300 glow-primary flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Running Deepfake Models...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={16} />
                  <span>Execute Verification Pipeline</span>
                </>
              )}
            </button>
          </div>

          {/* Right panel: media uploads grid */}
          <div className="glass-panel p-6 border-slate-800/80 lg:col-span-2 space-y-6">
            <div>
              <h3 className="font-extrabold text-sm mb-1">Upload Media Files</h3>
              <p className="text-[10px] text-slate-400">Upload primary documents and selfie feeds. Optional video/audio enables deepfake detection.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {renderDropZone('document', 'KYC Document Scan', '.jpg,.png,.pdf', FileText, true)}
              {renderDropZone('selfie', 'Live Verification Selfie', '.jpg,.png', Image, true)}
              {renderDropZone('video', 'verification video recording', '.mp4,.mov', Video)}
              {renderDropZone('audio', 'voice verification statement', '.wav,.mp3', Volume2)}
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};
export default UploadCenter;
