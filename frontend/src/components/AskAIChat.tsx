import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, X, ChevronUp } from 'lucide-react';

interface AskAIChatProps {
  caseData: any;
}

interface Message {
  sender: 'ai' | 'user';
  text: string;
  timestamp: Date;
}

export const AskAIChat: React.FC<AskAIChatProps> = ({ caseData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: `Hello! I am your TruthLens Copilot. Ask me anything about ${caseData.candidate_name}'s verification case (ID: ${caseData.id}).`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = {
      sender: 'user',
      text: input,
      timestamp: new Date()
    };
    
    setMessages((prev) => [...prev, userMsg]);
    const userQuery = input.toLowerCase();
    setInput('');
    setIsTyping(true);

    // Simulate AI response based on case analysis results
    setTimeout(() => {
      let aiText = "I apologize, I didn't quite capture that. You can ask me questions about 'risk score', 'document tampering', 'face similarity', 'liveness check', 'video analysis', or 'what action to take'.";
      
      const results = caseData.analysis_results || {};
      const riskSummary = results.risk_engine || {};
      const docAnalysis = results.document_analysis || {};
      const faceAnalysis = results.face_matching || {};
      const voiceAnalysis = results.voice_analysis || {};
      const videoAnalysis = results.video_analysis || {};
      const liveness = results.liveness_detection || {};

      if (userQuery.includes('risk') || userQuery.includes('score') || userQuery.includes('why')) {
        const reasons = riskSummary.reasons || [];
        aiText = `The risk score is currently ${caseData.risk_score}% (${caseData.risk_level}). Here are the core triggers:\n\n` + 
                 reasons.map((r: string, idx: number) => `${idx + 1}. ${r}`).join('\n') + 
                 `\n\nThe Explainable AI model (SHAP) attributes the highest impact offsets to: ${Object.entries(riskSummary.shap_analysis?.shap_values || {})
                   .sort((a: any, b: any) => b[1] - a[1])
                   .slice(0, 2)
                   .map(([k, v]) => `${k} (+${v} risk)`)
                   .join(', ')}.`;
      } 
      else if (userQuery.includes('document') || userQuery.includes('tamper') || userQuery.includes('ocr') || userQuery.includes('id')) {
        const checks = docAnalysis.tampering_checks || {};
        aiText = `Document Analysis Audit details for ${docAnalysis.ocr_data?.document_type || 'ID Card'}:\n` +
                 `- Tampering Probability: ${Math.round(docAnalysis.tampering_probability * 100)}%\n` +
                 `- Font Alterations: ${checks.font_inconsistencies ? '⚠️ DETECTED' : '✅ Clear'}\n` +
                 `- QR Code Matching: ${checks.qr_code_validation || 'N/A'}\n` +
                 `- Reprint Artifacts: ${checks.copy_reprint_artifact ? '⚠️ DETECTED' : '✅ Clear'}\n` +
                 `- Forgery Flags: ${checks.forgery_indicators ? '⚠️ DETECTED' : '✅ Clear'}.\n\n` +
                 `Extracted OCR Name: "${docAnalysis.ocr_data?.full_name || 'N/A'}" | Number: "${docAnalysis.ocr_data?.id_number || 'N/A'}".`;
      }
      else if (userQuery.includes('face') || userQuery.includes('match') || userQuery.includes('similar')) {
        aiText = `Facial verification between ID Photo and Selfie yields a matching confidence of ${faceAnalysis.match_percentage || 0}%.\n` +
                 `- Cosine Similarity: ${faceAnalysis.cosine_similarity || 0}\n` +
                 `- Euclidean Distance: ${faceAnalysis.face_distance || 0}\n` +
                 `- Status: ${faceAnalysis.verification_status || 'N/A'}.\n` +
                 (faceAnalysis.mismatch_alerts?.length > 0 
                   ? `⚠️ Alerts: ${faceAnalysis.mismatch_alerts.join(', ')}` 
                   : `✅ Facial features align properly within acceptable threshold tolerances.`);
      }
      else if (userQuery.includes('liveness') || userQuery.includes('spoof') || userQuery.includes('live')) {
        aiText = `Liveness evaluation classified the candidate selfie stream as "${liveness.liveness_status || 'Unknown'}" with ${Math.round((liveness.confidence_score || 0)*100)}% confidence.\n` +
                 `- Skin Texture Score: ${liveness.metrics?.skin_texture_score || 'N/A'}\n` +
                 `- Moire Screen Pattern: ${liveness.metrics?.moire_pattern_detected ? '⚠️ DETECTED (Screen Replay Spoof Indicator)' : '✅ Clear'}\n` +
                 `- Blinks Detected: ${liveness.metrics?.blink_count ?? 0} times.`;
      }
      else if (userQuery.includes('video') || userQuery.includes('lip') || userQuery.includes('timeline')) {
        const segments = videoAnalysis.suspicious_segments || [];
        aiText = `Video Deepfake analysis reveals a deepfake probability of ${Math.round((videoAnalysis.deepfake_probability || 0)*100)}%.\n` +
                 `- Face Swap Detected: ${videoAnalysis.face_swap_detected ? '⚠️ YES' : '✅ No'}\n` +
                 `- Lip Sync Discrepancy: ${videoAnalysis.lip_sync_inconsistent ? '⚠️ YES (Audio/Video Out-of-Sync)' : '✅ No'}\n` +
                 `- Suspicious Timeline Segments: ${segments.length > 0 
                    ? segments.map((s: any) => `Seconds ${s.start_time_sec}-${s.end_time_sec}: ${s.description}`).join('; ') 
                    : 'None'}.`;
      }
      else if (userQuery.includes('voice') || userQuery.includes('audio') || userQuery.includes('speech')) {
        aiText = `Voice analysis evaluated the candidate speech file:\n` +
                 `- Voice Cloning Probability: ${Math.round((voiceAnalysis.deepfake_probability || 0)*100)}%\n` +
                 `- Transcription: "${voiceAnalysis.speech_to_text || 'N/A'}"\n` +
                 `- Pitch Flatlines/Robotic Signature: ${voiceAnalysis.voice_cloning_detected ? '⚠️ DETECTED' : '✅ Clear'}\n` +
                 `- Speech Emotion: ${voiceAnalysis.emotion_detected || 'Neutral'}.`;
      }
      else if (userQuery.includes('action') || userQuery.includes('do') || userQuery.includes('resolve') || userQuery.includes('suggest')) {
        if (caseData.risk_level === 'Critical' || caseData.risk_level === 'High') {
          aiText = `Based on the risk level (${caseData.risk_level} at ${caseData.risk_score}%), I suggest a REJECTION. The multi-modal analysis shows high-confidence alerts for deepfake/spoof manipulations. If escalated, proceed to verify in-person identity.`;
        } else if (caseData.risk_level === 'Medium') {
          aiText = `This case lies in the Medium risk band. I suggest ESCALATING this review to a Senior KYC Manager or requesting a secondary verification selfie video with real-time gesture queries.`;
        } else {
          aiText = `This case is flagged Safe (${caseData.risk_score}%). Recommended action: APPROVE verification.`;
        }
      }

      setMessages((prev) => [...prev, {
        sender: 'ai',
        text: aiText,
        timestamp: new Date()
      }]);
      setIsTyping(false);
    }, 900);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Closed Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-5 py-3 rounded-full shadow-2xl hover:opacity-90 transition-all duration-300 hover:scale-105"
        >
          <Bot size={20} className="animate-bounce" />
          <span className="text-sm font-bold">Ask AI Copilot</span>
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-[360px] h-[480px] bg-slate-900 border border-slate-800 rounded-2xl flex flex-col shadow-2xl overflow-hidden glass-panel">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-secondary p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Bot size={22} />
              <div>
                <h4 className="font-extrabold text-sm leading-tight">TruthLens Copilot</h4>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                  <span className="text-[10px] text-blue-100 font-medium">Analyzing Case #{caseData.id}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center text-primary border border-slate-700 shrink-0">
                    <Bot size={14} />
                  </div>
                )}
                <div className={`p-3 rounded-2xl text-xs max-w-[80%] whitespace-pre-line leading-relaxed ${
                  msg.sender === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-slate-800/80 text-slate-100 rounded-tl-none border border-slate-700/50'
                }`}>
                  {msg.text}
                </div>
                {msg.sender === 'user' && (
                  <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center text-white shrink-0 text-[10px] font-bold">
                    ME
                  </div>
                )}
              </div>
            ))}
            
            {isTyping && (
              <div className="flex gap-2 justify-start">
                <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center text-primary border border-slate-700 shrink-0">
                  <Bot size={14} />
                </div>
                <div className="bg-slate-800/80 p-3 rounded-2xl rounded-tl-none border border-slate-700/50 flex gap-1">
                  <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                  <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce delay-100"></span>
                  <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce delay-200"></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Form input */}
          <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about liveness, tamper details, risk score..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="p-2 bg-primary hover:bg-blue-700 text-white rounded-xl transition-colors glow-primary"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
export default AskAIChat;
