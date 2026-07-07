import React, { useState, useEffect } from 'react';
import { 
  User, 
  Briefcase, 
  Calendar, 
  Sparkles, 
  Loader2, 
  ChevronRight, 
  Clock, 
  Download, 
  Send, 
  BookOpen, 
  HelpCircle,
  FileCheck2,
  FileQuestion,
  GraduationCap
} from 'lucide-react';
import { Candidate, BootcampSession, WeeklyReport } from '../types.js';

interface StudentPortalProps {
  token: string;
  user: { id: string; email: string; name: string; role: string };
  onLogout: () => void;
  // Included to support HR/Admin reviewing specific student portals seamlessly
  customStudentEmail?: string;
  isReviewMode?: boolean;
}

export default function StudentPortal({ token, user, onLogout, customStudentEmail, isReviewMode = false }: StudentPortalProps) {
  const [profile, setProfile] = useState<Candidate | null>(null);
  const [sessions, setSessions] = useState<BootcampSession[]>([]);
  const [reports, setReports] = useState<WeeklyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Weekly report form states
  const [weekNumber, setWeekNumber] = useState('1');
  const [reportContent, setContent] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState('');
  const [showLetter, setShowLetter] = useState(false);

  const fetchPortalData = async () => {
    setLoading(true);
    setError('');
    try {
      const emailQuery = customStudentEmail ? `?email=${encodeURIComponent(customStudentEmail)}` : '';
      
      const profilePromise = fetch(`/api/portal/student/profile${emailQuery}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const sessionsPromise = fetch(`/api/portal/student/sessions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const reportsPromise = fetch(`/api/portal/student/reports`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const [profRes, sessRes, repRes] = await Promise.all([profilePromise, sessionsPromise, reportsPromise]);

      if (!profRes.ok) {
        throw new Error('Could not find your candidate application in the Primary List. Have you registered yet?');
      }

      const profData = await profRes.json();
      const sessData = await sessRes.json();
      const repData = await repRes.json();

      setProfile(profData.profile);
      setSessions(sessData.sessions || []);
      setReports(repData.reports || []);

    } catch (err: any) {
      setError(err.message || 'Error occurred fetching portal workspace data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortalData();
  }, [token, customStudentEmail]);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setReportSuccess('');
    
    if (!reportContent.trim() || reportContent.length < 20) {
      setError('Please write at least 20 characters of detail regarding your weekly study or tasks.');
      return;
    }

    setReportSubmitting(true);
    try {
      const response = await fetch('/api/portal/student/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          weekNumber: Number(weekNumber),
          content: reportContent.trim()
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to submit report.');

      setReportSuccess(`Weekly report ${weekNumber} successfully saved to portal records!`);
      setContent('');
      
      // Reload reports
      const updatedReports = await fetch(`/api/portal/student/reports`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const repData = await updatedReports.json();
      setReports(repData.reports || []);

    } catch (err: any) {
      setError(err.message || 'Report submission failed.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const getStatusStepClass = (step: string) => {
    if (!profile) return 'text-gray-400 bg-gray-150';
    const current = profile.status;

    if (current === 'accepted') {
      return 'bg-emerald-500 text-white border-emerald-500 font-bold';
    }

    if (current === 'rejected') {
      if (step === 'decision') return 'bg-rose-500 text-white border-rose-500 font-bold';
      return 'bg-emerald-500 text-white border-emerald-500 font-bold';
    }

    if (current === 'shortlisted') {
      if (step === 'register') return 'bg-emerald-500 text-white border-emerald-500 font-bold';
      if (step === 'interview') return 'bg-amber-500 text-white border-amber-500 font-bold';
      return 'bg-gray-100 text-gray-400 border-gray-300';
    }

    // Pending
    if (step === 'register') return 'bg-indigo-600 text-white border-indigo-600 font-bold';
    return 'bg-gray-100 text-gray-400 border-gray-300';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-300 min-h-[400px]">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mx-auto" />
          <p className="text-sm font-medium">Securing profile and retrieving structured lists...</p>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-2xl text-center space-y-4 max-w-md mx-auto text-white">
        <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center mx-auto text-rose-400">
          <FileQuestion className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-white text-lg">No Applications Found</h3>
        <p className="text-sm text-slate-300 leading-relaxed">{error}</p>
        {!isReviewMode && (
          <button
            onClick={onLogout}
            className="w-full py-2 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-lg text-sm font-semibold transition cursor-pointer"
          >
            Back to Home
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8" id="student-portal">
      {/* Upper Status Cards */}
      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timeline Access Progression */}
          <div className="lg:col-span-2 bg-white/10 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 p-6 space-y-5" id="timeline-card">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-bold text-white text-sm uppercase tracking-wider">Evaluation Process Tracker</h3>
                <p className="text-xs text-slate-300 mt-0.5">Role-Based evaluation milestone mapping</p>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${
                profile.status === 'accepted' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' :
                profile.status === 'shortlisted' ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' :
                profile.status === 'rejected' ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' :
                'bg-indigo-500/10 border-indigo-500/20 text-indigo-300'
              }`}>
                {profile.status === 'accepted' ? 'Accepted' :
                 profile.status === 'shortlisted' ? 'Shortlisted' :
                 profile.status === 'rejected' ? 'Rejected' :
                 'Resume Screening'}
              </span>
            </div>

            {/* Steps Timeline Grid */}
            <div className="grid grid-cols-3 gap-4 text-center relative pt-2">
              <div className="space-y-2 relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto border-2 ${getStatusStepClass('register')}`}>
                  1
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Registered</h4>
                  <p className="text-[10px] text-slate-400">Gemini Extracted</p>
                </div>
              </div>

              <div className="space-y-2 relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto border-2 ${getStatusStepClass('interview')}`}>
                  2
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">HR Review</h4>
                  <p className="text-[10px] text-slate-400">Co-Pilot &amp; Fit Review</p>
                </div>
              </div>

              <div className="space-y-2 relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto border-2 ${getStatusStepClass('decision')}`}>
                  3
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Cohort Choice</h4>
                  <p className="text-[10px] text-slate-400">Final Seat Assignment</p>
                </div>
              </div>
            </div>

            {/* Official PDF Letter Trigger */}
            {profile.status === 'accepted' && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center justify-between gap-4 mt-2 backdrop-blur-md">
                <div className="flex items-start gap-3">
                  <FileCheck2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Your Acceptance Letter is Ready!</h4>
                    <p className="text-[10px] text-emerald-300 mt-0.5">Download your official cohort certificate letter signed by Alex Rivera.</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowLetter(true)}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-lg text-xs flex items-center gap-1 transition shrink-0 cursor-pointer shadow-xs"
                  id="btn-show-letter"
                >
                  <Download className="w-3.5 h-3.5" />
                  View Letter
                </button>
              </div>
            )}
          </div>

          {/* Quick Metrics Subset view */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 p-6 space-y-4" id="stats-subset-card">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider">My Registered Seat</h3>
            
            <div className="space-y-3.5">
              <div className="bg-white/5 p-3 rounded-lg border border-white/10 flex items-center justify-between text-white">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block uppercase">Program Track</span>
                  <span className="font-bold text-slate-200 text-xs mt-0.5 block">{profile.track}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/10 text-emerald-400 flex items-center justify-center">
                  {profile.type === 'bootcamp' ? <BookOpen className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Evaluated score</span>
                  <span className="font-extrabold text-emerald-400 text-sm mt-0.5 block">{profile.suitabilityScore} / 10</span>
                </div>
                <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Applications count</span>
                  <span className="font-extrabold text-white text-sm mt-0.5 block">1 Valid</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* acceptance letter lightbox modal */}
      {showLetter && profile && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-55 overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-white/15 overflow-hidden text-white" id="letterhead-modal">
            <div className="p-8 space-y-6" id="printable-letter font-sans">
              {/* Letterhead Frame */}
              <div className="border-4 border-double border-emerald-500/40 p-8 rounded-xl space-y-6 relative bg-black/40">
                <div className="flex justify-between items-start border-b-2 border-emerald-500/40 pb-4">
                  <div>
                    <h1 className="font-extrabold text-white text-xl tracking-tight uppercase">Tyrants Engineering Authority</h1>
                    <p className="text-[10px] text-emerald-400 font-mono mt-0.5">Secure Internship &amp; Bootcamp Committee</p>
                  </div>
                  <div className="text-right text-[10px] text-slate-400 font-mono">
                    <p>Serial ID: CT-2026-{profile.id.toUpperCase()}</p>
                    <p>Date: {new Date(profile.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
                  <p className="font-semibold text-white">Dear {profile.name},</p>
                  <p>
                    We are pleased to inform you that your application has been officially parsed and selected for the intensive 
                    <span className="font-bold text-emerald-400"> {profile.track} {profile.type.toUpperCase()}</span> cohort program.
                  </p>
                  <p>
                    Based on your Gemini evaluated resume skills (<span className="font-mono text-xs">{profile.skills.slice(0, 4).join(', ')}</span>) 
                    and a robust fitness match of <span className="font-bold">{profile.suitabilityScore}/10</span>, we believe your background aligns 
                    perfectly with our technical team structures.
                  </p>
                  <p>
                    This letter certifies your acceptance. Please log into the Student Portal regularly to review the schedule and complete 
                    assigned curriculum milestones.
                  </p>
                  <p className="font-semibold text-white pt-2">Sincerely,</p>
                </div>

                <div className="flex justify-between items-end pt-4 border-t border-white/20">
                  <div className="space-y-1">
                    <p className="font-serif italic text-lg text-emerald-400 font-semibold select-none">Alex Rivera</p>
                    <p className="text-[10px] text-slate-400 font-medium">Alex Rivera — Program Director</p>
                  </div>
                  <div className="w-16 h-16 border-2 border-dashed border-white/20 rounded-full flex items-center justify-center text-[10px] font-bold text-emerald-450/60 uppercase tracking-widest rotate-12">
                    Verified
                  </div>
                </div>
              </div>

              {/* modal buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Print Acceptance Form
                </button>
                <button
                  onClick={() => setShowLetter(false)}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Close Letter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Tabbed Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Side: Profile & Curriculum details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parsed Profile Metrics Card */}
          {profile && (
            <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 p-6 space-y-4">
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">AI Extracted Summary</h3>
              
              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Highest Education</span>
                  <span className="font-medium text-slate-200 mt-0.5 block">{profile.education}</span>
                </div>
                
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Years of Practical Tech Experience</span>
                  <span className="font-bold text-emerald-400 mt-0.5 block">{profile.experienceYears} Years</span>
                </div>

                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">Top Skills List</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {profile.skills.map((s, idx) => (
                      <span key={idx} className="bg-white/10 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-medium border border-white/10">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
                  <span className="text-slate-300 font-bold block uppercase text-[10px]">Gemini Match Fit Justification</span>
                  <p className="text-slate-300 leading-relaxed mt-1 italic font-medium">"{profile.fitReason}"</p>
                </div>
              </div>
            </div>
          )}

          {/* Curriculum Guide subset */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 p-6 space-y-4">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider">H2 Learning Path Guide</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              We leverage role-based tracking to teach production cloud architecture mechanics including high-concurrency Node layers and client interfaces.
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Week 1-2: Advanced Types, Structs &amp; APIs</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-550" />
                <span>Week 3-4: Docker Containerization &amp; DevOps</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-550" />
                <span>Week 5-6: Real-time Communication Tunnels</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Bootcamp calendar and Weekly report submission */}
        <div className="lg:col-span-3 space-y-6">
          {/* Bootcamp Sessions Calendar */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 p-6 space-y-4" id="bootcamp-sessions-card">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
              <Calendar className="w-4.5 h-4.5 text-emerald-400" />
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">Scheduled Bootcamp Training Sessions</h3>
            </div>

            {sessions.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">No interactive sessions currently scheduled.</p>
            ) : (
              <div className="space-y-4">
                {sessions.map((sess) => (
                  <div key={sess.id} className="border-l-4 border-emerald-500 pl-4 py-1.5 space-y-1 text-xs">
                    <div className="flex justify-between items-start gap-4">
                      <h4 className="font-bold text-white">{sess.title}</h4>
                      <span className="bg-white/10 text-emerald-300 border border-white/10 text-[10px] px-2 py-0.5 rounded font-mono shrink-0">
                        {sess.date} @ {sess.time}
                      </span>
                    </div>
                    <p className="text-slate-300 line-clamp-2">{sess.topic}</p>
                    <div className="flex justify-between items-center pt-1 text-[10px] text-slate-400">
                      <span>Instructor: <strong className="text-slate-200 font-semibold">{sess.instructor}</strong></span>
                      {sess.webinarLink && (
                        <a 
                          href={sess.webinarLink}
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-0.5 transition"
                        >
                          Join Webinar
                          <ChevronRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weekly report workflow */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 p-6 space-y-5" id="weekly-reports-card">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">Weekly Project Report</h3>
              <span className="text-[10px] text-slate-400 font-semibold font-mono">Logged: {user.name}</span>
            </div>

            {/* Reports List */}
            {reports.length > 0 && (
              <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Submitted Logs:</span>
                {reports.map((rep) => (
                  <div key={rep.id} className="bg-white/5 border border-white/10 p-3.5 rounded-lg space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">Week {rep.weekNumber} Report</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(rep.submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed font-mono whitespace-pre-wrap text-[11px]">{rep.content}</p>
                    {rep.feedback ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded text-emerald-300">
                        <span className="font-bold block text-[10px] uppercase">Staff Feedback:</span>
                        <p className="mt-0.5 italic">{rep.feedback}</p>
                      </div>
                    ) : (
                      <span className="text-[10px] text-amber-400 italic block font-semibold">● Waiting for HR / Staff feedback</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Report Form */}
            {!isReviewMode && (
              <form onSubmit={handleReportSubmit} className="space-y-4 border-t border-white/10 pt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">New Log Entry:</span>
                
                {reportSuccess && (
                  <div className="bg-emerald-500/10 border-l-4 border-emerald-500 p-3 rounded text-xs text-emerald-300 font-semibold">
                    {reportSuccess}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                  <div className="md:col-span-1 space-y-1">
                    <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">Week No.</label>
                    <select
                      value={weekNumber}
                      onChange={(e) => setWeekNumber(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition cursor-pointer font-bold"
                    >
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <option key={num} value={num} className="bg-slate-900 text-white font-semibold">Week {num}</option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-3 space-y-1">
                    <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">Weekly detail context</label>
                    <input
                      type="text"
                      required
                      placeholder="Summarize tasks completed, core challenges and learnings..."
                      value={reportContent}
                      onChange={(e) => setContent(e.target.value)}
                      disabled={reportSubmitting}
                      className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-slate-500 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
                      id="report-input-content"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={reportSubmitting}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    id="btn-submit-report"
                  >
                    {reportSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Report Log
                        <Send className="w-3.5 h-3.5 text-slate-950" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
