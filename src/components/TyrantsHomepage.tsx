import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Search, 
  ArrowRight, 
  ChevronRight, 
  Terminal, 
  MessageSquare, 
  Layers, 
  Cloud, 
  Cpu, 
  Database, 
  ShieldCheck, 
  Network, 
  Briefcase, 
  GraduationCap, 
  BookOpen, 
  ArrowDownCircle, 
  Info,
  Check,
  Send
} from 'lucide-react';

interface TyrantsHomepageProps {
  onGetStarted: () => void;
  onGoToLogin: () => void;
  registrationFormElement: React.ReactNode;
}

export default function TyrantsHomepage({ 
  onGetStarted, 
  onGoToLogin, 
  registrationFormElement 
}: TyrantsHomepageProps) {
  // Assistant simulation states
  const [assistantQuery, setAssistantQuery] = useState('');
  const [assistantResponse, setAssistantResponse] = useState<string | null>(null);
  const [isAssistantThinking, setIsAssistantThinking] = useState(false);

  // Chart token tabs
  const [chartTab, setChartTab] = useState<'tokens' | 'pixels'>('tokens');

  // Interactive Code vs chatbot states
  const [chatStep, setChatStep] = useState(0);

  // Suggested questions for Tyrants Assistant
  const SUGGESTED_QUESTIONS = [
    "What is Tyrants Vector Index?",
    "Does Tyrants support candidate suitability matching?",
    "How does the H2 Cohort intake operate?",
    "Is my personal data encrypted in Tyrants database?"
  ];

  const handleAssistantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistantQuery.trim()) return;
    triggerAssistantResponse(assistantQuery);
  };

  const triggerAssistantResponse = (query: string) => {
    setIsAssistantThinking(true);
    setAssistantResponse(null);
    
    // Simulate real database-focused semantic response
    setTimeout(() => {
      const q = query.toLowerCase();
      let reply = "I parsed your query using Tyrants' real-time index. ";
      
      if (q.includes('vector') || q.includes('index')) {
        reply += "Tyrants uses a high-concurrency vector index optimized for cosine similarity. In this workspace, it translates candidate resumes into embeddings, enabling HR to perform immediate, semantic matches against specialized tracks.";
      } else if (q.includes('match') || q.includes('suitability') || q.includes('score')) {
        reply += "Suitability scoring ranges from 1 to 10. Our integrated Gemini AI parses the education, skills, and experience years of applicants, assigning a score and generating detailed HR fit justifications based on track alignment.";
      } else if (q.includes('h2') || q.includes('cohort') || q.includes('intake') || q.includes('apply')) {
        reply += "Our H2 Cohort intake is currently open! Candidates can register for the Bootcamp or SaaS Internship tracks. Registration triggers automated AI parsing, instantly creating standard Student Portal credentials.";
      } else if (q.includes('encrypt') || q.includes('security') || q.includes('privacy') || q.includes('data')) {
        reply += "Yes, absolutely. Tyrants implements AES-256 local database encryption. All personal data is sanitized, sandboxed in-memory during Gemini parsing, and guarded by role-based privilege checks.";
      } else {
        reply += "Tyrants is an AI-ready data platform tailored for SaaS Engineering bootcamps and internship pipelines. You can submit your resume in the 'Start Shipping' section below to see how our vector platform processes your profile in real-time!";
      }
      
      setAssistantResponse(reply);
      setIsAssistantThinking(false);
    }, 850);
  };

  // Auto-cycle chat steps to make chatbot feel alive
  useEffect(() => {
    const interval = setInterval(() => {
      setChatStep(prev => (prev + 1) % 3);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full space-y-24 text-white" id="tyrants-marketing-home">
      {/* 1. TOP COMPOSITE ALERT BLOG BANNER */}
      <div className="w-full bg-emerald-950/80 border-y border-emerald-500/20 py-2 px-4 backdrop-blur-md text-center text-xs text-emerald-300 font-semibold flex flex-wrap justify-center items-center gap-2 relative z-10" id="blog-top-alert">
        <span className="bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded tracking-wide">
          BLOG
        </span>
        <span>Retrieval accuracy is now a competitive advantage. Explore vector indices.</span>
        <a href="#vector-section" className="inline-flex items-center gap-0.5 hover:underline text-emerald-400 font-bold ml-1 cursor-pointer">
          Read research papers <ChevronRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 2. MAIN HERO SECTION */}
      <div className="max-w-6xl mx-auto px-4 text-center space-y-8 relative pt-6" id="hero-marketing-panel">
        {/* Subtle grid background accent */}
        <div className="absolute inset-0 -top-12 z-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none opacity-40" />

        {/* Brand milestone badge */}
        <div className="inline-flex items-center gap-1.5 text-xs bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full font-bold uppercase tracking-wider backdrop-blur-md text-slate-300 hover:border-emerald-500/30 transition relative z-10 cursor-default">
          <span className="bg-emerald-500 text-slate-950 text-[9px] font-extrabold px-1.5 py-0.2 rounded shrink-0">
            NEW
          </span>
          <span>Celebrating 10 Years of Tyrants Atlas</span>
          <ArrowRight className="w-3 h-3 text-emerald-400 shrink-0" />
        </div>

        {/* Large premium heading */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] max-w-4xl mx-auto text-white relative z-10 font-sans">
          One data platform. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-300 to-cyan-400 font-extrabold drop-shadow-lg">
            Unlimited AI potential.
          </span>
        </h1>

        {/* Description subtitle */}
        <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed relative z-10">
          Combine operational data, vectors, and stream processing in a unified platform. Optimized for secure role-based recruitment, resume extraction, and pipeline monitoring.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-wrap justify-center items-center gap-4 relative z-10">
          <a
            href="#registration-section"
            className="px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-extrabold shadow-xl shadow-emerald-500/20 transition cursor-pointer flex items-center gap-2"
          >
            Get Started
            <ArrowDownCircle className="w-4 h-4 text-slate-950" />
          </a>
          <button
            onClick={onGoToLogin}
            className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/15 text-white rounded-xl font-bold transition cursor-pointer flex items-center gap-2 backdrop-blur-md"
          >
            Staff &amp; Student Portal
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* 3. INTERACTIVE SEARCH / CHAT ASSISTANT INPUT */}
        <div className="max-w-2xl mx-auto relative z-10 pt-4" id="hero-assistant-box">
          <form onSubmit={handleAssistantSubmit} className="relative bg-slate-900/80 border border-white/10 hover:border-emerald-500/30 rounded-2xl shadow-xl p-1.5 flex items-center gap-2 backdrop-blur-md transition">
            <span className="pl-3.5 text-slate-400">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </span>
            <input
              type="text"
              placeholder="Ask Tyrants Assistant about matching, tracks, or security..."
              value={assistantQuery}
              onChange={(e) => setAssistantQuery(e.target.value)}
              className="flex-1 bg-transparent px-2 py-3 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="p-3 bg-white/10 hover:bg-emerald-500 hover:text-slate-950 rounded-xl transition text-slate-300 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick suggestions */}
          <div className="flex flex-wrap justify-center gap-2 mt-3 text-xs">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setAssistantQuery(q);
                  triggerAssistantResponse(q);
                }}
                className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-3 py-1 text-[11px] text-slate-300 transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Assistant Answer Box */}
          {(isAssistantThinking || assistantResponse) && (
            <div className="mt-4 bg-slate-900 border border-emerald-500/20 rounded-2xl p-5 text-left shadow-2xl relative animate-fade-in text-sm">
              <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-300 border border-emerald-500/20 font-bold uppercase">
                <Cpu className="w-3 h-3 text-emerald-400 animate-spin" />
                <span>Tyrants Engine</span>
              </div>
              <h4 className="font-bold text-slate-200 mb-2 flex items-center gap-1.5 text-xs uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Assistant Answer
              </h4>
              
              {isAssistantThinking ? (
                <div className="flex items-center gap-2 text-slate-400 py-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce delay-150" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce delay-300" />
                  <span className="text-xs italic pl-1 font-semibold">Retrieving platform vector records...</span>
                </div>
              ) : (
                <p className="text-slate-300 leading-relaxed font-sans">{assistantResponse}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4. TOTAL USAGE INTERACTIVE WIDGET (PAGINATION CARD METRICS) */}
      <div className="max-w-5xl mx-auto px-4 relative z-10" id="usage-widget">
        <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-slate-950/80 px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500" />
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-xs text-slate-400 font-mono ml-2 font-semibold">usage-metrics.tyrants.io</span>
            </div>
            
            {/* Tokens vs Pixels Tabs */}
            <div className="flex bg-black/30 p-0.5 rounded-lg border border-white/10 text-xs font-bold font-mono">
              <button 
                onClick={() => setChartTab('tokens')}
                className={`px-3 py-1 rounded-md transition cursor-pointer ${chartTab === 'tokens' ? 'bg-white/10 text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Tokens
              </button>
              <button 
                onClick={() => setChartTab('pixels')}
                className={`px-3 py-1 rounded-md transition cursor-pointer ${chartTab === 'pixels' ? 'bg-white/10 text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Pixels
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-bold">Total Usage</span>
              <span className="text-3xl font-extrabold text-white tracking-tight mt-1 block font-mono">
                {chartTab === 'tokens' ? '714,919' : '2,843,105'}
                <span className="text-xs text-slate-500 ml-1.5 font-normal">
                  {chartTab === 'tokens' ? 'Tokens Evaluated' : 'Pixels Encoded'}
                </span>
              </span>
            </div>

            {/* Custom SVG Bar Chart */}
            <div className="h-44 flex items-end gap-1.5 md:gap-3.5 border-b border-white/10 pb-2 pt-4 relative" id="usage-bar-chart">
              {/* Grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[8px] text-slate-500 font-mono">
                <div className="border-t border-white/5 w-full pt-1">1,000,000</div>
                <div className="border-t border-white/5 w-full pt-1">500,000</div>
                <div className="border-t border-white/5 w-full pt-1">250,000</div>
                <div className="border-t border-white/5 w-full pt-1">0</div>
              </div>

              {/* Individual bars */}
              {[40, 65, 30, 85, 45, 55, 75, 50, 90, 60, 40, 70, 85, 65, 55, 95, 75, 45, 80, 60].map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col justify-end h-full relative group">
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-slate-950 border border-white/10 px-2 py-0.5 rounded text-[9px] font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition z-10">
                    {chartTab === 'tokens' ? `${val * 10},000 T` : `${val * 30}K P`}
                  </div>
                  {/* Free component (cyan) */}
                  <div 
                    className="w-full bg-cyan-400/80 group-hover:bg-cyan-400 transition-all rounded-t-xs"
                    style={{ height: `${val * 0.6}%` }}
                  />
                  {/* Paid component (emerald) */}
                  <div 
                    className="w-full bg-emerald-500/80 group-hover:bg-emerald-400 transition-all"
                    style={{ height: `${val * 0.3}%` }}
                  />
                </div>
              ))}
            </div>

            {/* Legend & X-Axis labels */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-cyan-400" /> Free usage</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Paid usage</span>
              </div>
              <span className="text-[10px] text-slate-500 uppercase font-bold">Active 2026 Evaluation Log cycles</span>
            </div>
          </div>
        </div>

        {/* Monochromatic Partners logos row */}
        <div className="mt-8 flex flex-wrap justify-center items-center gap-x-12 gap-y-6 text-slate-500 text-xs font-extrabold uppercase tracking-widest text-center" id="partners-marketing-row">
          <div className="flex items-center gap-1.5 hover:text-slate-300 transition">
            <span>FACTORY</span>
            <span className="text-[8px] bg-slate-800 text-slate-400 border border-slate-700 rounded px-1.5 py-0.2 tracking-normal uppercase shrink-0 font-mono">Case Study</span>
          </div>
          <div className="hover:text-slate-300 transition">MERCOR</div>
          <div className="hover:text-slate-300 transition">Hugging Face</div>
          <div className="flex items-center gap-1.5 hover:text-slate-300 transition">
            <span>Fireworks AI</span>
            <span className="text-[8px] bg-slate-800 text-slate-400 border border-slate-700 rounded px-1.5 py-0.2 tracking-normal uppercase shrink-0 font-mono">Case Study</span>
          </div>
          <div className="hover:text-slate-300 transition">ANTHROPIC</div>
        </div>
      </div>

      {/* 5. VECTOR SEARCH USE CASES (CODE VS CHATBOT SIDE-BY-SIDE) */}
      <div className="max-w-6xl mx-auto px-4 relative z-10" id="vector-section">
        <div className="text-center space-y-3 mb-12">
          <span className="text-emerald-400 uppercase font-bold tracking-widest text-xs block">Vector Search Use Cases</span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Tyrants Atlas: The modern, AI-ready data platform
          </h2>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Tyrants integrates operational and vector databases in a single, unified platform. Use vector representations of your resume data to perform semantic search, build recommendation engines, design Q&A systems, detect anomalies, or provide context for gen AI Apps.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left: Code aggregation pipeline frame */}
          <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="bg-slate-950/80 px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-400" />
                aggregate-candidates.json
              </span>
              <span className="text-[10px] bg-slate-800 text-emerald-400 px-2 py-0.5 rounded uppercase font-bold font-mono">
                Vector Index Query
              </span>
            </div>
            
            <div className="p-6 font-mono text-xs overflow-x-auto text-slate-300 leading-relaxed bg-black/40">
              <pre>{`db.candidates.aggregate([
  {
    "\$vectorSearch": {
      "index": `}<span className="text-emerald-400">"tyrants_recruiter_index"</span>{`,
      "queryVector": [0.035, -0.12, 0.44, 0.08, -0.21, 0.92],
      "path": `}<span className="text-emerald-400">"resume_embedding"</span>{`,
      "limit": 5,
      "numCandidates": 20
    }
  }
])`}</pre>
              <div className="mt-4 pt-4 border-t border-white/15">
                <span className="text-slate-500 font-semibold block text-[10px] uppercase font-mono mb-1.5"># Results Output:</span>
                <pre className="text-cyan-400 text-[11px]">{`{
  "_id": "ObjectId('5ebf04b48b0a5b45bd244b7r')",
  "name": "Jordan Miller",
  "track": "Fullstack Development",
  "suitabilityScore": 9,
  "fitReason": "Outstanding candidate with practical project experience..."
}`}</pre>
              </div>
            </div>
          </div>

          {/* Right: Live Interactive Chatbot widget representation */}
          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4 relative">
            <h3 className="font-bold text-white text-base flex items-center gap-1.5 border-b border-white/10 pb-2 uppercase tracking-wider text-xs">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              Recruiter Co-Pilot Simulation
            </h3>

            <div className="space-y-4 min-h-[220px] flex flex-col justify-end">
              {/* Message 1 (User) */}
              <div className="space-y-1 text-right">
                <span className="text-[9px] text-slate-500 font-mono block">Me</span>
                <div className="inline-block bg-emerald-500 text-slate-950 px-3.5 py-2 rounded-xl rounded-tr-none text-xs font-semibold text-left max-w-xs shadow">
                  I need help finding a student who understands React, Node, and Docker for our SaaS team.
                </div>
              </div>

              {/* Message 2 (Assistant thinking / output) */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono block">Tyrants Bot</span>
                <div className="inline-block bg-white/5 border border-white/10 text-slate-200 px-3.5 py-2.5 rounded-xl rounded-tl-none text-xs leading-relaxed max-w-sm shadow-md">
                  <span className="text-emerald-300 font-bold block mb-1">🔍 Scanning Primary Database index...</span>
                  {chatStep === 0 && (
                    <span>Initiated cosine similarities matches against 3 registered candidates. Retrieving highest scores.</span>
                  )}
                  {chatStep === 1 && (
                    <span>Found <strong>Jordan Miller</strong> (Fullstack Development). Suitability Score: <strong>9/10</strong>. Experience: 1 Year. Skills match: React, Node.js, Express.</span>
                  )}
                  {chatStep === 2 && (
                    <span>Found <strong>Marcus Vance</strong> (Cloud &amp; DevOps). Suitability Score: <strong>8/10</strong>. Skills match: Docker, CI/CD, AWS. Excellent fit for SaaS deployment.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <div className="flex-1 bg-black/20 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-500 font-mono">
                Ask anything...
              </div>
              <button className="p-2 bg-emerald-500 text-slate-950 rounded-xl hover:bg-emerald-400 transition cursor-not-allowed">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 6. DEPLOY YOUR WAY PANEL (HORIZONTAL LAYOUT CARDS) */}
      <div className="max-w-6xl mx-auto px-4 relative z-10" id="deploy-section">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4 pr-4">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-snug">
              Deploy Your Way
            </h3>
            <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
              On-premises, on any cloud, or hybrid, Tyrants gives you freedom to run anywhere. Connect securely and export easily.
            </p>
            <div className="flex items-center gap-1 text-xs text-emerald-400 font-bold hover:underline cursor-pointer">
              <span>Product documentation</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
            {/* Visual pager indicator */}
            <div className="flex gap-1.5 pt-4">
              <span className="w-6 h-1.5 bg-emerald-500 rounded-full" />
              <span className="w-1.5 h-1.5 bg-slate-700 rounded-full" />
              <span className="w-1.5 h-1.5 bg-slate-700 rounded-full" />
            </div>
          </div>

          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card 1 */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-emerald-500/20 transition group">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 font-bold">
                  <Cloud className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-sm text-white uppercase tracking-wider block">Tyrants Atlas</h4>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Fully managed cloud database and data services that simplify and accelerate candidate matching pipelines.
                </p>
              </div>
              <div className="pt-6 flex items-center gap-1 text-xs font-bold text-slate-300 group-hover:text-emerald-400 transition cursor-pointer">
                <span>Learn More</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-emerald-500/20 transition group">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 font-bold">
                  <Database className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-sm text-white uppercase tracking-wider block">Community Edition</h4>
                <p className="text-slate-400 text-xs leading-relaxed">
                  A free, source-available, self-managed version of the Tyrants' core engine for testing.
                </p>
              </div>
              <div className="pt-6 flex items-center gap-1 text-xs font-bold text-slate-300 group-hover:text-emerald-400 transition cursor-pointer">
                <span>Learn More</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-emerald-500/20 transition group">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 font-bold">
                  <Terminal className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-sm text-white uppercase tracking-wider block">Tyrants CLI</h4>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Use our powerful CLI tool to perform semantic aggregations, audit logs, and trigger local evaluations.
                </p>
              </div>
              <div className="pt-6 flex items-center gap-1 text-xs font-bold text-slate-300 group-hover:text-emerald-400 transition cursor-pointer">
                <span>Learn More</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7. WORKS SEAMLESSLY WITH TECH STACK (GOOGLE CLOUD, AWS, ETC) */}
      <div className="max-w-6xl mx-auto px-4 text-center space-y-10 relative z-10" id="tech-stack-section">
        <div className="space-y-3">
          <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Works seamlessly with your tech stack
          </h3>
          <p className="text-slate-400 text-xs md:text-sm max-w-xl mx-auto">
            Tyrants integrates with 100+ of your favorite technologies. From orchestration layers to LLM frameworks.
          </p>
        </div>

        {/* Tech stack logo grid mockup */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 text-xs">
          {[
            { name: 'Google Cloud', color: 'border-emerald-500/10 hover:border-emerald-500/30' },
            { name: 'Microsoft Azure', color: 'border-blue-500/10 hover:border-blue-500/30' },
            { name: 'Accenture', color: 'border-purple-500/10 hover:border-purple-500/30' },
            { name: 'HashiCorp', color: 'border-slate-500/10 hover:border-slate-500/30' },
            { name: 'Confluent', color: 'border-orange-500/10 hover:border-orange-500/30' },
            { name: 'LangChain', color: 'border-yellow-500/10 hover:border-yellow-500/30' },
            { name: 'Capgemini', color: 'border-teal-500/10 hover:border-teal-500/30' },
            { name: 'Fireworks AI', color: 'border-pink-500/10 hover:border-pink-500/30' },
            { name: 'TCS', color: 'border-indigo-500/10 hover:border-indigo-500/30' },
            { name: 'Tech Mahindra', color: 'border-rose-500/10 hover:border-rose-500/30' },
            { name: 'Datadog', color: 'border-indigo-500/10 hover:border-indigo-500/30' },
            { name: 'Docker Hub', color: 'border-sky-500/10 hover:border-sky-500/30' }
          ].map((tech, idx) => (
            <div 
              key={idx} 
              className={`bg-slate-900 border ${tech.color} rounded-xl py-4 px-3 flex flex-col items-center justify-center font-bold text-slate-300 transition hover:bg-slate-950/80 cursor-default`}
            >
              <span>{tech.name}</span>
            </div>
          ))}
        </div>

        {/* Brand enterprise validation line */}
        <div className="pt-6 flex flex-wrap justify-center items-center gap-3 text-xs text-slate-400 font-semibold" id="builders-trusted">
          <span>Loved by builders, trusted by enterprises:</span>
          <span className="text-white font-extrabold tracking-tight">VS&amp;Co</span>
          <span className="text-white/20">|</span>
          <span className="text-white font-extrabold tracking-tight">Toyota Connected</span>
          <span className="text-white/20">|</span>
          <span className="text-white font-extrabold tracking-tight">LGU+</span>
          <span className="text-white/20">|</span>
          <span className="text-white font-extrabold tracking-tight">Novo Nordisk</span>
          <span className="text-white/20">|</span>
          <span className="text-white font-extrabold tracking-tight">Coinbase</span>
        </div>
      </div>

      {/* 8. TESTIMONIAL & STATS CAROUSEL */}
      <div className="max-w-4xl mx-auto px-4 text-center bg-slate-900 border border-white/10 rounded-2xl p-8 md:p-10 relative z-10" id="testimonial-section">
        {/* Avail stats */}
        <div className="grid grid-cols-2 gap-4 pb-8 mb-8 border-b border-white/10">
          <div>
            <span className="text-3xl md:text-4xl font-extrabold text-emerald-400 block font-mono">99.99%</span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block mt-1 font-bold">Availability for Students</span>
          </div>
          <div>
            <span className="text-3xl md:text-4xl font-extrabold text-emerald-400 block font-mono">9M+</span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block mt-1 font-bold">Evaluations Parsed</span>
          </div>
        </div>

        {/* Quote text */}
        <blockquote className="space-y-4">
          <p className="text-slate-300 text-sm md:text-base leading-relaxed italic">
            "We use Tyrants as the core database for our intake services, so any new cohort or program we build, we automatically say, 'We are going to use Tyrants as the core platform', knowing that it's going to give us the reliability and the scalability that we're going to need."
          </p>
          <cite className="block not-italic text-xs font-bold text-emerald-400 uppercase tracking-widest mt-4">
            - AUTOMOTIVE RECRUITING LEAD
          </cite>
        </blockquote>
      </div>

      {/* 9. THE CORE PROGRAM INTAKE REGISTRATION FORM ENCLOSURE */}
      <div className="max-w-4xl mx-auto px-4 pt-4 relative z-10 scroll-mt-28" id="registration-section">
        <div className="text-center space-y-3 mb-8">
          <span className="text-emerald-400 uppercase font-bold tracking-widest text-xs block">Start Here</span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white font-sans">
            Start shipping AI-native
          </h2>
          <p className="text-slate-400 text-xs md:text-sm max-w-md mx-auto">
            Submit your resume details securely below. Our integrated Gemini matching service will parse your experience directly into the Primary List database in seconds.
          </p>
        </div>

        {/* Embed registrationFormElement */}
        <div className="animate-fade-in relative z-10">
          {registrationFormElement}
        </div>
      </div>
    </div>
  );
}
