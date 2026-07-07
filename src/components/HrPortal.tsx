import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Sparkles, 
  ChevronRight, 
  Loader2, 
  UserCheck2, 
  BookOpen, 
  Briefcase, 
  GraduationCap, 
  Send, 
  Plus, 
  UserMinus,
  MessageSquare,
  Lock,
  Eye,
  EyeOff,
  User,
  ExternalLink,
  ClipboardList,
  CheckCircle2,
  CalendarDays
} from 'lucide-react';
import { Candidate, BootcampSession, WeeklyReport } from '../types.js';

interface HrPortalProps {
  token: string;
  user: { id: string; name: string; email: string; role: string };
  // Passed if admin wants to render HR view within Admin dashboard
  isAdminOverride?: boolean;
}

export default function HrPortal({ token, user, isAdminOverride = false }: HrPortalProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [reports, setReports] = useState<WeeklyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search / Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterTrack, setFilterTrack] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [maskPii, setMaskPii] = useState(false); // Compliance PII Masking

  // Selected Candidate Drawer & AI Copilot Chat State
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'hr' | 'ai'; text: string }>>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // New Bootcamp Session Form
  const [sessTitle, setSessTitle] = useState('');
  const [sessDate, setSessDate] = useState('');
  const [sessTime, setSessTime] = useState('');
  const [sessTopic, setSessTopic] = useState('');
  const [sessLink, setSessLink] = useState('');
  const [sessSuccess, setSessSuccess] = useState('');
  const [sessLoading, setSessLoading] = useState(false);

  // Report Feedback State
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [reportFeedback, setReportFeedback] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  // Active Main Tabs: "primary-list" | "bootcamp-scheduler" | "weekly-logs"
  const [activeTab, setActiveTab] = useState<'primary-list' | 'bootcamp-scheduler' | 'weekly-logs'>('primary-list');

  const fetchHrData = async () => {
    setLoading(true);
    setError('');
    try {
      const candRes = await fetch('/api/portal/hr/candidates', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const repRes = await fetch('/api/portal/student/reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!candRes.ok || !repRes.ok) {
        throw new Error('Failed to load HR workspace files. Check your secure session role rights.');
      }

      const candData = await candRes.json();
      const repData = await repRes.json();

      setCandidates(candData.candidates || []);
      setReports(repData.reports || []);

    } catch (err: any) {
      setError(err.message || 'Error loading secure directories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHrData();
  }, [token]);

  const handleUpdateStatus = async (id: string, newStatus: Candidate['status']) => {
    try {
      const res = await fetch(`/api/portal/hr/candidates/${id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) throw new Error('Status modification failed.');

      const data = await res.json();
      
      // Update local state smoothly
      setCandidates(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
      if (selectedCandidate && selectedCandidate.id === id) {
        setSelectedCandidate(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred.');
    }
  };

  const handleAdminDelete = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to permanently delete this candidate from the Primary List? This action is irreversible.')) {
      return;
    }

    try {
      const res = await fetch(`/api/portal/admin/candidates/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Purge failed.');

      alert(data.message);
      setCandidates(prev => prev.filter(c => c.id !== id));
      if (selectedCandidate?.id === id) {
        setSelectedCandidate(null);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSendCopilotMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandidate || !chatMessage.trim() || chatLoading) return;

    const userMsg = chatMessage.trim();
    setChatMessage('');
    setChatHistory(prev => [...prev, { sender: 'hr', text: userMsg }]);
    setChatLoading(true);

    try {
      const res = await fetch(`/api/portal/hr/candidates/${selectedCandidate.id}/copilot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMsg })
      });

      const data = await res.json();
      setChatHistory(prev => [...prev, { sender: 'ai', text: data.reply }]);

    } catch (err) {
      setChatHistory(prev => [...prev, { sender: 'ai', text: 'AI communication tunnel timeout.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setSessSuccess('');
    setSessLoading(true);

    try {
      const res = await fetch('/api/portal/hr/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: sessTitle,
          date: sessDate,
          time: sessTime,
          topic: sessTopic,
          webinarLink: sessLink || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed scheduling session.');

      setSessSuccess('Bootcamp training session scheduled successfully! Students can instantly view this in their portal.');
      setSessTitle('');
      setSessDate('');
      setSessTime('');
      setSessTopic('');
      setSessLink('');

    } catch (err: any) {
      alert(err.message || 'Error occurred.');
    } finally {
      setSessLoading(false);
    }
  };

  const handleProvideFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReportId || !reportFeedback.trim()) return;

    setFeedbackSuccess('');
    setFeedbackLoading(true);

    try {
      const res = await fetch(`/api/portal/hr/reports/${activeReportId}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ feedback: reportFeedback.trim() })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Feedback submission failed.');

      setFeedbackSuccess('Feedback submitted successfully!');
      setReportFeedback('');
      
      // Reload reports locally
      setReports(prev => prev.map(r => r.id === activeReportId ? { ...r, feedback: data.report.feedback } : r));
      setTimeout(() => {
        setActiveReportId(null);
        setFeedbackSuccess('');
      }, 1000);

    } catch (err: any) {
      alert(err.message);
    } finally {
      setFeedbackLoading(false);
    }
  };

  // Filter computation
  const filteredCandidates = candidates.filter(cand => {
    const searchLower = searchTerm.toLowerCase();
    const skillsString = cand.skills.join(' ').toLowerCase();
    const matchesSearch = 
      cand.name.toLowerCase().includes(searchLower) ||
      cand.email.toLowerCase().includes(searchLower) ||
      cand.track.toLowerCase().includes(searchLower) ||
      cand.education.toLowerCase().includes(searchLower) ||
      skillsString.includes(searchLower);

    const matchesType = filterType === 'all' || cand.type === filterType;
    const matchesTrack = filterTrack === 'all' || cand.track === filterTrack;
    const matchesStatus = filterStatus === 'all' || cand.status === filterStatus;

    return matchesSearch && matchesType && matchesTrack && matchesStatus;
  });

  // Calculate unique tracks from candidates list
  const uniqueTracks = Array.from(new Set(candidates.map(c => c.track)));

  // Generate anonymous candidate identifier
  const getCandidateCode = (email: string) => {
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    const code = Math.abs(hash).toString(16).substring(0, 4).toUpperCase();
    return `CAND-${code}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-gray-500 min-h-[400px]">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
          <p className="text-sm font-medium">Loading Primary List candidate profiles &amp; log directory files...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="hr-portal-view">
      {/* Mini Workspace Menu Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-150 pb-3 gap-3">
        <div className="flex items-center gap-2">
          <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-wide uppercase">
            {user.role.toUpperCase()} Portal
          </span>
          <h2 className="text-xl font-bold tracking-tight text-gray-900">Talent Desk workspace</h2>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => { setActiveTab('primary-list'); setSelectedCandidate(null); }}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'primary-list' ? 'bg-white text-indigo-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Primary List ({candidates.length})
          </button>
          <button
            onClick={() => { setActiveTab('bootcamp-scheduler'); }}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'bootcamp-scheduler' ? 'bg-white text-indigo-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Class Scheduler
          </button>
          <button
            onClick={() => { setActiveTab('weekly-logs'); }}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'weekly-logs' ? 'bg-white text-indigo-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Student Logs ({reports.length})
          </button>
        </div>
      </div>

      {/* ERROR FEEDBACK BAR */}
      {error && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-3.5 rounded text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* --- TAB A: PRIMARY LIST DIRECTORY --- */}
      {activeTab === 'primary-list' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          
          {/* Data grid side */}
          <div className="xl:col-span-2 space-y-4">
            
            {/* Control & Search Panel */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-150 p-4 space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search candidates by name, email, or skills (e.g. React)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-250 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>

                {/* Secure PII Masking Mode */}
                <button
                  type="button"
                  onClick={() => setMaskPii(!maskPii)}
                  className={`px-3 py-1.5 rounded-lg text-xs border font-medium flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                    maskPii 
                      ? 'bg-amber-50 border-amber-300 text-amber-800 font-bold' 
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                  title="Compliance masking toggles real identities for unbiased evaluation"
                >
                  {maskPii ? (
                    <>
                      <EyeOff className="w-4 h-4 text-amber-600" />
                      PII Masking Active
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 text-gray-500" />
                      Mask Candidate PII
                    </>
                  )}
                </button>
              </div>

              {/* Filters grid */}
              <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
                <div>
                  <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full p-2 bg-gray-50 border border-gray-255 rounded focus:outline-none cursor-pointer font-medium text-gray-700"
                  >
                    <option value="all">All Registrations</option>
                    <option value="bootcamp">Bootcamp Seats</option>
                    <option value="internship">Internship Applicants</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Track Choice</label>
                  <select
                    value={filterTrack}
                    onChange={(e) => setFilterTrack(e.target.value)}
                    className="w-full p-2 bg-gray-50 border border-gray-255 rounded focus:outline-none cursor-pointer font-medium text-gray-700"
                  >
                    <option value="all">All Specialties</option>
                    {uniqueTracks.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Evals Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full p-2 bg-gray-50 border border-gray-255 rounded focus:outline-none cursor-pointer font-medium text-gray-700"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Resume Screening</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="accepted">Accepted Seats</option>
                    <option value="rejected">Rejected Entries</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Candidate Datagrid List */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-150 overflow-hidden" id="candidates-datagrid">
              {filteredCandidates.length === 0 ? (
                <div className="p-8 text-center text-gray-400 space-y-1.5">
                  <p className="font-semibold text-sm">No matched candidates found.</p>
                  <p className="text-xs">Adjust your search or filter settings above.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-gray-400 font-bold border-b border-gray-100 uppercase tracking-wider text-[10px]">
                        <th className="p-3">Candidate ID / Code</th>
                        <th className="p-3">Specialty Track</th>
                        <th className="p-3 text-center">Gemini Score</th>
                        <th className="p-3">Status</th>
                        <th className="p-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredCandidates.map((cand) => (
                        <tr 
                          key={cand.id} 
                          onClick={() => {
                            setSelectedCandidate(cand);
                            setChatHistory([]);
                          }}
                          className={`hover:bg-indigo-50/20 transition cursor-pointer ${
                            selectedCandidate?.id === cand.id ? 'bg-indigo-50/30' : ''
                          }`}
                        >
                          <td className="p-3 space-y-0.5">
                            <span className="font-bold text-gray-900 block text-xs">
                              {maskPii ? getCandidateCode(cand.email) : cand.name}
                            </span>
                            <span className="text-gray-400 font-mono block text-[10px] break-all max-w-[200px]">
                              {maskPii ? '[EMAIL_PROTECTED]' : cand.email}
                            </span>
                          </td>

                          <td className="p-3">
                            <span className="font-semibold text-gray-700 block">{cand.track}</span>
                            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-0.5 inline-block mt-0.5 uppercase">
                              {cand.type}
                            </span>
                          </td>

                          <td className="p-3 text-center">
                            <span className={`inline-block font-extrabold text-xs px-2.5 py-1 rounded-full ${
                              cand.suitabilityScore >= 8 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                              cand.suitabilityScore >= 6 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {cand.suitabilityScore}/10
                            </span>
                          </td>

                          <td className="p-3">
                            <select
                              value={cand.status}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => handleUpdateStatus(cand.id, e.target.value as Candidate['status'])}
                              className={`p-1 rounded font-bold uppercase text-[9px] cursor-pointer focus:outline-none border ${
                                cand.status === 'accepted' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                cand.status === 'shortlisted' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                cand.status === 'rejected' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                                'bg-indigo-50 text-indigo-800 border-indigo-200'
                              }`}
                            >
                              <option value="pending">Screening</option>
                              <option value="shortlisted">Shortlisted</option>
                              <option value="accepted">Accepted</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          </td>

                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCandidate(cand);
                                  setChatHistory([]);
                                }}
                                className="p-1 text-indigo-600 hover:bg-indigo-50 rounded transition"
                                title="Analyze resume metrics"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>

                              {/* Only Admin role can delete database entries */}
                              {(user.role === 'admin' || isAdminOverride) && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAdminDelete(cand.id);
                                  }}
                                  className="p-1 text-rose-600 hover:bg-rose-50 rounded transition"
                                  title="Permanently Delete (Admin-only)"
                                >
                                  <UserMinus className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Detailed Resume Workspace / AI Copilot */}
          <div className="space-y-4">
            {selectedCandidate ? (
              <div className="bg-white rounded-xl shadow-md border border-gray-150 overflow-hidden space-y-4" id="detailed-candidate-drawer">
                <div className="bg-slate-900 p-5 text-white flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-bold text-sm tracking-tight">
                      {maskPii ? getCandidateCode(selectedCandidate.email) : selectedCandidate.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      Applied: {new Date(selectedCandidate.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedCandidate(null)}
                    className="text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    Close Panel
                  </button>
                </div>

                <div className="p-5 space-y-5 max-h-[640px] overflow-y-auto text-xs">
                  {/* AI Quick stats grid */}
                  <div className="bg-indigo-900/5 border border-indigo-150 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-indigo-900 uppercase flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        Gemini Recruiter Analysis
                      </span>
                      <span className="bg-indigo-600 text-white font-extrabold px-2 py-0.5 rounded text-[10px]">
                        FIT: {selectedCandidate.suitabilityScore}/10
                      </span>
                    </div>

                    <p className="text-gray-700 italic leading-relaxed font-medium">
                      "{selectedCandidate.fitReason}"
                    </p>
                    
                    <div className="space-y-1.5 pt-1.5 border-t border-indigo-100">
                      <span className="text-[10px] font-bold text-gray-400 block uppercase">Strengths checklist</span>
                      <ul className="space-y-1 list-disc list-inside text-gray-600 pl-1 font-semibold">
                        {selectedCandidate.strengths.slice(0, 3).map((st, i) => (
                          <li key={i}>{st}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Skills lists */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-gray-400 block uppercase">Extracted Specialties &amp; Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedCandidate.skills.map((sk, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded border border-slate-200">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Academic / Studies parsed */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 block uppercase">Highest Academic Metric</span>
                    <p className="font-semibold text-gray-800">{selectedCandidate.education}</p>
                  </div>

                  {/* Raw resume collapse */}
                  <div className="space-y-2 border-t border-gray-100 pt-3">
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase">
                      <span>Full Resume text</span>
                      <span>{selectedCandidate.experienceYears} Years Extracted</span>
                    </div>
                    <pre className="bg-slate-50 border border-slate-100 p-3 rounded-lg overflow-x-auto font-mono text-[10px] text-gray-600 leading-normal max-h-[120px] overflow-y-auto whitespace-pre-wrap">
                      {selectedCandidate.resumeText}
                    </pre>
                  </div>

                  {/* interactive Chat-with-Resume Gemini Workspace */}
                  <div className="border-t border-gray-100 pt-4 space-y-3">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      AI Copilot Review Chat
                    </span>
                    
                    {/* Chat Bubble log */}
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 max-h-[160px] overflow-y-auto space-y-2 font-sans text-[11px] leading-relaxed">
                      <p className="text-gray-500 italic text-[10px]">Ask Gemini specifics regarding this candidate's history, projects, or matching readiness.</p>
                      
                      {chatHistory.map((ch, idx) => (
                        <div key={idx} className={`p-2 rounded-lg ${
                          ch.sender === 'hr' 
                            ? 'bg-indigo-50 border border-indigo-150 text-indigo-950 font-medium ml-4' 
                            : 'bg-white border border-gray-150 text-gray-800 mr-4 shadow-2xs font-mono text-[10px]'
                        }`}>
                          <strong className="block text-[9px] uppercase text-gray-400 mb-0.5">
                            {ch.sender === 'hr' ? 'HR Specialist' : 'Gemini Agent'}
                          </strong>
                          {ch.text}
                        </div>
                      ))}

                      {chatLoading && (
                        <div className="flex items-center gap-1 text-gray-400 py-1 font-semibold italic text-[10px]">
                          <Loader2 className="w-3 h-3 animate-spin text-indigo-500" />
                          <span>Gemini is reading resume...</span>
                        </div>
                      )}
                    </div>

                    {/* Chat send form */}
                    <form onSubmit={handleSendCopilotMessage} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="E.g. Is Jordan familiar with git branch flows?"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        disabled={chatLoading}
                        className="flex-1 bg-gray-50 border border-gray-250 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={chatLoading || !chatMessage.trim()}
                        className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition cursor-pointer shrink-0 disabled:bg-indigo-300"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border-2 border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-400 space-y-2.5 h-full flex flex-col justify-center min-h-[300px]" id="candidate-placeholder">
                <User className="w-8 h-8 text-gray-300 mx-auto" />
                <div>
                  <h4 className="font-bold text-gray-600 text-sm">No Candidate Row Chosen</h4>
                  <p className="text-xs mt-1">Select any candidate from the list to view parsed AI columns and start a co-pilot review chat.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB B: CLASS SCHEDULER --- */}
      {activeTab === 'bootcamp-scheduler' && (
        <div className="max-w-xl mx-auto bg-white rounded-xl shadow-xs border border-gray-150 p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Schedule Bootcamp training</h3>
              <p className="text-xs text-gray-500 mt-0.5">Propagates instantly to student curriculum timelines</p>
            </div>
          </div>

          {sessSuccess && (
            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3.5 rounded text-xs text-emerald-800 font-medium">
              {sessSuccess}
            </div>
          )}

          <form onSubmit={handleCreateSession} className="space-y-4 text-xs font-semibold text-gray-700">
            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase text-gray-500 font-bold">Class / Webinar Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Real-time Networks with WebSocket and Socket.io"
                value={sessTitle}
                onChange={(e) => setSessTitle(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase text-gray-500 font-bold">Session Date</label>
                <input
                  type="date"
                  required
                  value={sessDate}
                  onChange={(e) => setSessDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase text-gray-500 font-bold">Time Frame (UTC)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 14:00 - 15:30 UTC"
                  value={sessTime}
                  onChange={(e) => setSessTime(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase text-gray-500 font-bold">Curriculum Topics and Description</label>
              <textarea
                required
                rows={3}
                placeholder="Detail what technical modules, libraries, or assignments will be covered..."
                value={sessTopic}
                onChange={(e) => setSessTopic(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
              ></textarea>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase text-gray-500 font-bold">Video/Webinar Link (Optional)</label>
              <input
                type="url"
                placeholder="e.g. https://zoom.us/j/12345"
                value={sessLink}
                onChange={(e) => setSessLink(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={sessLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                {sessLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Propagating schedule...
                  </>
                ) : (
                  <>
                    Publish Bootcamp Session
                    <Plus className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- TAB C: WEEKLY STUDENT LOGS --- */}
      {activeTab === 'weekly-logs' && (
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="bg-white rounded-xl shadow-xs border border-gray-150 p-5 space-y-2">
            <h3 className="font-bold text-sm uppercase tracking-wider text-gray-900">Registered Student Activity Logs</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Verify submitted weekly status logs from students. Provide constructive evaluations or assign project seat feedback below.
            </p>
          </div>

          {reports.length === 0 ? (
            <div className="bg-slate-50 border border-gray-200 p-8 rounded-xl text-center text-gray-400 font-semibold text-xs">
              No weekly logs have been submitted by active students yet.
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((rep) => (
                <div key={rep.id} className="bg-white rounded-xl border border-gray-150 shadow-xs overflow-hidden">
                  <div className="bg-slate-50 p-4 border-b border-gray-100 flex justify-between items-center text-xs">
                    <div>
                      <strong className="text-gray-900 text-sm font-bold block">{rep.studentName}</strong>
                      <span className="text-[10px] text-gray-400 block font-mono">Student ID: {rep.studentId}</span>
                    </div>
                    <span className="bg-indigo-50 border border-indigo-100 font-bold text-indigo-700 px-3 py-1 rounded-lg">
                      Week {rep.weekNumber} Report
                    </span>
                  </div>

                  <div className="p-5 space-y-4 text-xs">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Submitted content</span>
                      <p className="text-gray-700 font-mono leading-relaxed bg-slate-50 p-3 rounded border border-slate-100">
                        {rep.content}
                      </p>
                    </div>

                    {rep.feedback ? (
                      <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg text-emerald-800">
                        <strong className="text-[10px] uppercase font-bold block">Staff feedback logged:</strong>
                        <p className="mt-1 font-medium">{rep.feedback}</p>
                      </div>
                    ) : (
                      <div className="space-y-3 pt-2">
                        {activeReportId === rep.id ? (
                          <form onSubmit={handleProvideFeedback} className="space-y-3">
                            {feedbackSuccess && (
                              <div className="bg-emerald-50 text-emerald-800 p-2.5 rounded font-medium">
                                {feedbackSuccess}
                              </div>
                            )}
                            <div className="space-y-1">
                              <label className="block text-[10px] uppercase text-indigo-700 font-bold">Write feedback for student</label>
                              <textarea
                                required
                                rows={2}
                                placeholder="E.g. Great progress on the API modeling. Keep focus on testing the database safety model."
                                value={reportFeedback}
                                onChange={(e) => setReportFeedback(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-50 border border-gray-250 rounded-lg focus:outline-none"
                              />
                            </div>
                            <div className="flex justify-end gap-2 text-[11px]">
                              <button
                                type="button"
                                onClick={() => setActiveReportId(null)}
                                className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={feedbackLoading}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded cursor-pointer flex items-center gap-1 font-semibold"
                              >
                                {feedbackLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                Submit Feedback
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveReportId(rep.id);
                              setReportFeedback('');
                            }}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold rounded-lg cursor-pointer transition shadow-xs flex items-center gap-1.5"
                          >
                            <ClipboardList className="w-3.5 h-3.5" />
                            Evaluate &amp; Provide Feedback
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
