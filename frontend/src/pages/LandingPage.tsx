import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { 
  ShieldCheck, 
  Search, 
  Cpu, 
  Volume2, 
  FileText, 
  Zap, 
  Users, 
  Activity, 
  Lock, 
  CheckCircle,
  HelpCircle,
  Play,
  ArrowRight,
  TrendingUp,
  Award,
  Sparkles,
  X,
  ChevronUp
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "99.8%", label: "Deepfake Detection Accuracy" },
    { value: "450M+", label: "Identities Verified Annually" },
    { value: "<250ms", label: "Real-Time Pipeline Latency" },
    { value: "65%", label: "Reduction in KYC Overhead Costs" }
  ];

  const features = [
    {
      icon: Cpu,
      title: "Computer Vision Deepfake Detection",
      desc: "Scans images and video frames for high-frequency GAN pixel fingerprints, lighting anomalies, and convolutional pattern edits."
    },
    {
      icon: ShieldCheck,
      title: "Presentation Attack Liveness",
      desc: "Triggers texture analysis and micro-motion mapping to detect replay screens, printed paper print attacks, and synthetic mask spoofs."
    },
    {
      icon: FileText,
      title: "KYC Document OCR Verification",
      desc: "Extracts identity particulars using EasyOCR, checking against structural alignment, font irregularities, and QR checksum hashes."
    },
    {
      icon: Volume2,
      title: "Synthetic Audio cloned Voice Detection",
      desc: "Audits audio wav/mp3 formats, extracting pitch jitter, vocal energy, and MFCC patterns to expose simulated text-to-speech clones."
    },
    {
      icon: Lock,
      title: "SHAP Explainable Risk Engine",
      desc: "Interprets aggregated vectors with SHAP values, tracing precisely which signals (e.g. face distance, moire) shifted risk outputs."
    },
    {
      icon: Zap,
      title: "Automated Case Workflow Management",
      desc: "Dispatches critical webhooks, flags blacklists, and packages audit history into download-ready PDF compliance files."
    }
  ];

  const faqData = [
    {
      q: "How does TruthLens achieve such high accuracy?",
      a: "TruthLens uses a multi-modal ensemble model. Instead of relying on a single signal, our engine correlates visual GAN artifacts, side-by-side face embedding distance, voice cloning indicators, and document OCR alignment. When these parameters are combined, spoofing attacks are easily exposed."
    },
    {
      q: "Can the platform be integrated into existing CRM/KYC systems?",
      a: "Yes. TruthLens exposes modular RESTful APIs (e.g., /upload, /analyze, /verify). For high-volume setups, we support AWS S3 uploads and webhook triggers that push results directly into tools like Salesforce, Slack, or databases."
    },
    {
      q: "Does TruthLens store candidate biometric data?",
      a: "Data privacy is a core pillar. All uploads are processed and can be configured for automatic deletion post-verification. The platform supports encrypted local storage, is fully compliant with GDPR and CCPA, and supports self-hosted local databases."
    },
    {
      q: "What happens if a neural model is unsure?",
      a: "If the calculated risk falls within a threshold limit (e.g., 40-70%), the case is escalated for review. Analysts can inspect features, query our Ask AI chatbot, and override status results."
    }
  ];

  return (
    <div className="bg-slate-950 text-white min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-40 md:pb-36 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6 text-center md:text-left"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full text-xs font-bold text-primary">
              <Sparkles size={14} />
              <span>Next-Gen Identity Shield Platform</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
              Expose deepfakes.<br />
              Secure your <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">Identity flow</span>.
            </h1>
            <p className="text-slate-400 text-base md:text-lg max-w-xl">
              TruthLens AI uses advanced multi-modal models to audit photos, video timelines, audio clips, and KYC documents in milliseconds. Prevent fraud, comply with regulations, and protect your platform with explainable AI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <button 
                onClick={() => navigate('/register')}
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-95 text-white px-8 py-4 rounded-2xl font-extrabold shadow-lg glow-primary flex items-center justify-center gap-2"
              >
                <span>Deploy Sandbox Access</span>
                <ArrowRight size={16} />
              </button>
              <a 
                href="#how-it-works"
                className="border border-slate-800 hover:bg-slate-900 text-slate-300 hover:text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2"
              >
                <Play size={16} fill="currentColor" />
                <span>See How it Works</span>
              </a>
            </div>
          </motion.div>

          {/* Hero Visual Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="glass-panel p-6 border-slate-800/80 max-w-[480px] mx-auto glow-secondary relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                </div>
                <span className="text-xs font-semibold text-slate-500">TRUTHLENS AI VERIFICATION ENGINE v1.4</span>
              </div>
              {/* Fake Dashboard View */}
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-950/60 p-4 border border-slate-800/40 rounded-xl">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase">Verification Candidate</h4>
                    <p className="text-sm font-extrabold text-slate-200">Deepak Chahar (Deepfake)</p>
                  </div>
                  <span className="bg-red-500/10 border border-red-500/20 text-red-500 px-2.5 py-1 rounded text-[10px] font-bold">REJECTED</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/60 p-4 border border-slate-800/40 rounded-xl flex flex-col justify-between h-24">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase">Fraud Probability</span>
                    <span className="text-2xl font-extrabold text-red-500">96.5%</span>
                  </div>
                  <div className="bg-slate-950/60 p-4 border border-slate-800/40 rounded-xl flex flex-col justify-between h-24">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase">Alert Status</span>
                    <span className="text-sm font-bold text-slate-300">Slack Webhook Dispatched</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Vocal Clone Signature</span>
                    <span className="text-red-400 font-bold">Detected (88%)</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-red-500 h-full w-[88%]"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Face Match similarity</span>
                    <span className="text-red-400 font-bold">Mismatch (38%)</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-red-500 h-full w-[38%]"></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-slate-900 bg-slate-950/30">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="text-center space-y-2">
              <h3 className="text-3xl md:text-4xl font-extrabold text-white bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{stat.value}</h3>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold">Complete Multi-Modal Protection Suite</h2>
          <p className="text-slate-400 text-sm md:text-base">
            Identity fraud is not limited to static details. TruthLens analyzes all candidate inputs to ensure your onboarding funnel is safe.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="glass-card p-6 border-slate-800/50 hover:scale-[1.02] transition-all duration-300">
                <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-5">
                  <Icon size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-100 mb-3">{feat.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works & AI detection Process */}
      <section id="how-it-works" className="py-24 bg-slate-900/30 border-y border-slate-900 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold">The AI Fraud Detection Process</h2>
            <p className="text-slate-400 text-sm md:text-base">
              From upload to risk score in four transparent, developer-friendly steps.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="space-y-4">
              <div className="h-10 w-10 bg-primary text-white rounded-full flex items-center justify-center font-black text-sm">1</div>
              <h3 className="text-lg font-bold text-slate-100">Upload Media</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Submit documents, photos, audio wavs, or videos to the platform through the Upload Center or REST API endpoints.
              </p>
            </div>
            <div className="space-y-4">
              <div className="h-10 w-10 bg-secondary text-white rounded-full flex items-center justify-center font-black text-sm">2</div>
              <h3 className="text-lg font-bold text-slate-100">Subsystem Audits</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Computer vision checks for GAN artifacts. EasyOCR pulls passport details. Vocal analyzers dissect pitch flatness and speech energy.
              </p>
            </div>
            <div className="space-y-4">
              <div className="h-10 w-10 bg-accent text-white rounded-full flex items-center justify-center font-black text-sm">3</div>
              <h3 className="text-lg font-bold text-slate-100">SHAP Risk Engine</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                The core classifier calculates Shapley values for each trigger, weighting scores to classify risk level.
              </p>
            </div>
            <div className="space-y-4">
              <div className="h-10 w-10 bg-emerald-500 text-white rounded-full flex items-center justify-center font-black text-sm">4</div>
              <h3 className="text-lg font-bold text-slate-100">Real-Time Alerts</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                High-risk actions dispatch webhooks, alert Slack channels, email security ops, and compile a PDF verification report.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-6 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold">Plans Tailored for Modern Operations</h2>
          <p className="text-slate-400 text-sm md:text-base">
            Start free in sandbox mode and scale seamlessly as verification volumes expand.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Plan 1 */}
          <div className="glass-card p-8 border-slate-800/40 relative flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-200">Sandbox</h3>
              <p className="text-slate-500 text-xs mt-1">For testing and developers</p>
              <div className="my-6">
                <span className="text-4xl font-black">$0</span>
                <span className="text-slate-500 text-xs">/month</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-400 border-t border-slate-900 pt-6">
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> 100 verifications / month</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Image Deepfake & OCR checks</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Core API endpoints access</li>
                <li className="flex items-center gap-2 text-slate-600"><X size={14} /> Video / audio analysis</li>
                <li className="flex items-center gap-2 text-slate-600"><X size={14} /> Custom Slack webhook alerts</li>
              </ul>
            </div>
            <button 
              onClick={() => navigate('/register')}
              className="w-full py-3 mt-8 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-white transition-colors"
            >
              Get Sandbox Credentials
            </button>
          </div>

          {/* Plan 2 */}
          <div className="glass-card p-8 border-primary/50 bg-slate-900/60 relative flex flex-col justify-between glow-primary">
            <span className="absolute -top-3 right-6 bg-primary text-white text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full">POPULAR</span>
            <div>
              <h3 className="text-lg font-extrabold text-slate-100">Professional</h3>
              <p className="text-slate-400 text-xs mt-1">For growing Fintech & HR teams</p>
              <div className="my-6">
                <span className="text-4xl font-black">$450</span>
                <span className="text-slate-400 text-xs">/month</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-6">
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> 10,000 verifications / month</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Multi-modal Image, Doc, Face Match</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Liveness checks (anti-spoof)</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Real-time webhooks & notifications</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> PDF Compliance reports</li>
              </ul>
            </div>
            <button 
              onClick={() => navigate('/register')}
              className="w-full py-3 mt-8 bg-primary hover:bg-blue-700 rounded-xl text-xs font-bold text-white transition-colors glow-primary"
            >
              Start Free Trial
            </button>
          </div>

          {/* Plan 3 */}
          <div className="glass-card p-8 border-slate-800/40 relative flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-200">Enterprise</h3>
              <p className="text-slate-500 text-xs mt-1">For banks and government entities</p>
              <div className="my-6">
                <span className="text-4xl font-black">Custom</span>
                <span className="text-slate-500 text-xs">/annual contract</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-400 border-t border-slate-900 pt-6">
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Unlimited verifications</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Dedicated GPU compute queues</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> Custom AI threshold calibrations</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> AWS S3 and Local DB hosting support</li>
                <li className="flex items-center gap-2"><CheckCircle size={14} className="text-primary" /> 24/7 Priority SLA engineering support</li>
              </ul>
            </div>
            <button 
              onClick={() => navigate('/register')}
              className="w-full py-3 mt-8 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-white transition-colors"
            >
              Schedule Sales Call
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="py-24 bg-slate-900/30 border-t border-slate-900 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-extrabold">Frequently Asked Questions</h2>
            <p className="text-slate-400 text-sm">Everything you need to know about Deepfakes and KYC compliance checks.</p>
          </div>
          
          <div className="space-y-4">
            {faqData.map((faq, idx) => (
              <div key={idx} className="bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden transition-all duration-300">
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-5 flex items-center justify-between text-left font-bold text-slate-200 hover:text-white"
                >
                  <span className="text-sm md:text-base flex items-center gap-3">
                    <HelpCircle size={18} className="text-primary shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronUp size={18} className={`text-slate-500 transform transition-transform duration-300 ${activeFaq === idx ? '' : 'rotate-180'}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-5 text-xs md:text-sm text-slate-400 leading-relaxed border-t border-slate-900 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-12 text-slate-500">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <span className="font-extrabold text-base text-white">TruthLens AI</span>
            </div>
            <p className="text-xs leading-relaxed">
              Leading the security industry in deepfake video auditing, synthetic audio cloning detection, and automated KYC validation.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Products</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-slate-300">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-slate-300">How it Works</a></li>
              <li><a href="#pricing" className="hover:text-slate-300">Pricing Tiers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Security & Trust</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="hover:text-slate-300 cursor-pointer">GDPR Compliance</span></li>
              <li><span className="hover:text-slate-300 cursor-pointer">SOC 2 Registry</span></li>
              <li><span className="hover:text-slate-300 cursor-pointer">Privacy Policies</span></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Contact Info</h4>
            <p className="text-xs leading-relaxed">
              Email: compliance@truthlens.ai<br />
              Location: 100 Vercel Way, Silicon Valley, CA
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 border-t border-slate-900 mt-12 pt-6 text-center text-xs">
          <p>© 2026 TruthLens AI. All rights reserved. Empowered by Google DeepMind Advanced Agentic Coding.</p>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;
