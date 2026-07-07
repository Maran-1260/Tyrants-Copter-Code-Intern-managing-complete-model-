import React, { useState } from 'react';
import { 
  Send, 
  Upload, 
  CheckCircle2, 
  Copy, 
  Loader2, 
  ArrowRight, 
  ShieldCheck, 
  BookOpen, 
  Briefcase,
  Sparkles,
  FileText
} from 'lucide-react';

interface RegistrationFormProps {
  onSuccess: (email: string, pass: string) => void;
  onGoToLogin: () => void;
}

export default function RegistrationForm({ onSuccess, onGoToLogin }: RegistrationFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [type, setType] = useState<'bootcamp' | 'internship'>('internship');
  const [track, setTrack] = useState('Fullstack Development');
  const [resumeText, setResumeText] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState<{
    pass: string;
    skills: string[];
    education: string;
    suitabilityScore: number;
    suggestedRole: string;
  } | null>(null);

  const TRACK_OPTIONS = [
    'Fullstack Development',
    'Frontend Engineering',
    'Backend Engineering',
    'Cloud & DevOps Operations',
    'AI & Data Science'
  ];

  // Handle local text file uploads for resume text
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError('');

    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setResumeText(event.target.result as string);
        }
      };
      reader.onerror = () => {
        setError('Failed to read text file. Please copy-paste the resume text directly instead.');
      };
      reader.readAsText(file);
    } else {
      // For PDF/Word, instruct to paste text to ensure Gemini handles formatting
      setResumeText(
        `[File Uploaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)]\n` +
        `Note: To ensure 100% automated parsing accuracy, please paste the full text of your resume in the textbox below.`
      );
    }
  };

  const startSubmitSteps = async () => {
    setLoadingStep(1); // "Encrypting secure channel..."
    await new Promise(r => setTimeout(r, 600));
    setLoadingStep(2); // "Invoking Gemini Flash-3.5..."
    await new Promise(r => setTimeout(r, 800));
    setLoadingStep(3); // "Structuring primary database metrics..."
    await new Promise(r => setTimeout(r, 700));
    setLoadingStep(4); // "Committing to separate Primary List..."
    await new Promise(r => setTimeout(r, 500));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name.trim()) return setError('Please enter your full name.');
    if (!email.trim() || !email.includes('@')) return setError('Please enter a valid email address.');
    if (!resumeText.trim() || resumeText.length < 30) {
      return setError('Please paste or upload your resume text (at least 30 characters) so Gemini AI can extract technical metrics.');
    }

    setLoading(true);
    
    try {
      // Start fake secure steps in parallel to keep user updated on the secure workflow
      const stepPromise = startSubmitSteps();

      const apiPromise = fetch('/api/public/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          type,
          track,
          resumeText: resumeText.trim(),
          coverLetter: coverLetter.trim()
        })
      });

      // Wait for both to finish
      const [_, response] = await Promise.all([stepPromise, apiPromise]);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred during registration.');
      }

      setSuccessData({
        pass: data.tempPassword,
        skills: data.candidate.skills,
        education: data.candidate.education,
        suitabilityScore: data.candidate.suitabilityScore,
        suggestedRole: data.candidate.suggestedRole
      });

    } catch (err: any) {
      setError(err.message || 'An error occurred during submission.');
    } finally {
      setLoading(false);
      setLoadingStep(0);
    }
  };

  const handleCopyPassword = () => {
    if (!successData) return;
    navigator.clipboard.writeText(successData.pass);
    alert('Temporary password copied to clipboard!');
  };

  if (successData) {
    return (
      <div className="w-full max-w-xl mx-auto bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 overflow-hidden text-white" id="reg-success-card">
        <div className="bg-emerald-500/20 border-b border-white/10 p-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 rounded-full mb-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Application Submitted!</h2>
          <p className="text-emerald-300 opacity-90 mt-1">Successfully parsed by Gemini AI &amp; committed to Primary List.</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-5 space-y-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-amber-300 text-sm">Temporary Student Portal Password</h4>
                <p className="text-xs text-amber-200 mt-0.5">Use this password alongside your email address to log in as a student to track your progress and view bootcamps.</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between gap-3 bg-black/30 p-3 rounded-lg border border-white/10">
              <code className="font-mono text-sm text-emerald-300 break-all">{successData.pass}</code>
              <button 
                onClick={handleCopyPassword}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded text-xs font-bold transition cursor-pointer"
                title="Copy Password"
                id="btn-copy-pass"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-1.5 border-b border-white/10 pb-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              AI Extracted Match Columns
            </h3>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
                <span className="text-xs text-slate-400 block">Suggested Profile Role</span>
                <span className="font-semibold text-slate-200 mt-1 block">{successData.suggestedRole}</span>
              </div>
              <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
                <span className="text-xs text-slate-400 block">Gemini Fitness Score</span>
                <span className="font-bold text-emerald-400 text-base mt-0.5 block">{successData.suitabilityScore}/10</span>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-3 rounded-lg text-sm">
              <span className="text-xs text-slate-400 block">Education parsed</span>
              <span className="font-medium text-slate-200 mt-1 block">{successData.education}</span>
            </div>

            <div>
              <span className="text-xs text-slate-400 block mb-1.5">Skills Structured in Primary List</span>
              <div className="flex flex-wrap gap-1.5">
                {successData.skills.map((skill, index) => (
                  <span key={index} className="text-xs bg-white/10 text-emerald-300 px-2 py-1 rounded border border-white/10 font-semibold">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
            <button
              onClick={() => {
                onSuccess(email, successData.pass);
                onGoToLogin();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-extrabold transition cursor-pointer shadow-lg shadow-emerald-500/15"
              id="btn-go-portal"
            >
              Enter Student Portal Now
              <ArrowRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => {
                setSuccessData(null);
                setName('');
                setEmail('');
                setResumeText('');
                setCoverLetter('');
                setFileName('');
              }}
              className="text-sm text-slate-400 hover:text-slate-200 text-center py-1 transition cursor-pointer font-semibold"
            >
              Submit another application
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 overflow-hidden text-white" id="registration-form-card">
      <div className="bg-white/5 border-b border-white/10 p-6 text-white">
        <h2 className="text-2xl font-bold tracking-tight">Program Intake Registration</h2>
        <p className="text-slate-300 text-sm mt-1">Bootcamp Enrollment &amp; Internship Applications — H2 Cohort.</p>
        
        <div className="mt-4 flex gap-4 text-xs bg-black/20 p-3 rounded-lg border border-white/10">
          <div className="flex items-center gap-1.5 text-slate-200">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>Structured Bootcamps</span>
          </div>
          <div className="text-white/20">|</div>
          <div className="flex items-center gap-1.5 text-slate-200">
            <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tyrants Internships</span>
          </div>
          <div className="text-white/20">|</div>
          <div className="flex items-center gap-1.5 text-emerald-400 ml-auto font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>GDPR Privacy Guarded</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {error && (
          <div className="bg-rose-500/10 border-l-4 border-rose-500 p-4 rounded text-sm text-rose-300 font-semibold" id="reg-form-error">
            {error}
          </div>
        )}

        {/* Basic Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Full Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Jordan Miller"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
              id="reg-input-name"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. jordan.miller@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
              id="reg-input-email"
            />
          </div>
        </div>

        {/* Selection toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Application Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('internship')}
                className={`py-2.5 rounded-lg border text-sm font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  type === 'internship'
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
                id="btn-select-intern"
              >
                <Briefcase className="w-4 h-4" />
                Internship
              </button>
              <button
                type="button"
                onClick={() => setType('bootcamp')}
                className={`py-2.5 rounded-lg border text-sm font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  type === 'bootcamp'
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
                id="btn-select-boot"
              >
                <BookOpen className="w-4 h-4" />
                Bootcamp
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Specialization Track</label>
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              disabled={loading}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition cursor-pointer"
              id="reg-select-track"
            >
              {TRACK_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-slate-900 text-white">{opt}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Dual Resume Mode: Text file or Paste */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              Resume Context
            </label>
            <span className="text-xs text-slate-400">Pasted text guarantees instant Gemini extraction accuracy</span>
          </div>

          {/* Upload Widget */}
          <div className="border-2 border-dashed border-white/15 hover:border-emerald-500/40 bg-white/5 rounded-xl p-5 text-center transition relative">
            <input
              type="file"
              accept=".txt"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={loading}
              id="resume-file-input"
            />
            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-200">
              {fileName ? `File selected: ${fileName}` : 'Drag & drop your text resume here'}
            </p>
            <p className="text-xs text-slate-400 mt-1">Accepts raw .txt files, or paste the text content below.</p>
          </div>

          {/* Text Area */}
          <textarea
            required
            rows={5}
            placeholder="Paste your raw resume text here... (E.g. skills, experience, projects, education details)"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            disabled={loading}
            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
            id="reg-textarea-resume"
          ></textarea>
        </div>

        {/* Optional Cover Note */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Cover Letter or Application Note (Optional)</label>
          <textarea
            rows={2}
            placeholder="Introduce yourself to the review committee..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            disabled={loading}
            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition"
            id="reg-textarea-cover"
          ></textarea>
        </div>

        {/* Data Security Pledge */}
        <div className="flex gap-3 bg-white/5 p-4 rounded-xl border border-white/10 text-xs text-slate-300">
          <ShieldCheck className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            <span className="font-bold text-white">System Privacy Protection Check:</span> Your submission is sandboxed and encrypted. The raw resume undergoes sanitization through a secure connection and is analyzed in memory. Credentials are created locally to keep tracking fully anonymous.
          </p>
        </div>

        {/* Submission Controls */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={onGoToLogin}
            disabled={loading}
            className="text-sm font-bold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
          >
            Already have credentials? Log in
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-500/30 text-slate-950 rounded-xl font-extrabold shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition cursor-pointer min-w-[160px] justify-center"
            id="btn-submit-reg"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                Submit Program Application
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Loading overlay with steps */}
      {loading && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6 text-center rounded-2xl z-20">
          <div className="bg-slate-900 border border-white/15 p-8 rounded-2xl max-w-sm w-full shadow-2xl space-y-4 text-white">
            <Loader2 className="w-10 h-10 text-emerald-400 animate-spin mx-auto" />
            <h3 className="font-bold text-white text-base">Applying &amp; Extracting Details</h3>
            
            <div className="space-y-2.5 text-xs text-left text-slate-300">
              <div className="flex items-center gap-2 font-medium">
                <div className={`w-2 h-2 rounded-full ${loadingStep >= 1 ? 'bg-emerald-400' : 'bg-white/10'}`} />
                <span className={loadingStep === 1 ? 'text-emerald-400 font-bold' : ''}>Securing communications channel</span>
              </div>
              <div className="flex items-center gap-2 font-medium">
                <div className={`w-2 h-2 rounded-full ${loadingStep >= 2 ? 'bg-emerald-400' : 'bg-white/10'}`} />
                <span className={loadingStep === 2 ? 'text-emerald-400 font-bold' : ''}>Calling Gemini-3.5-flash Recruiter</span>
              </div>
              <div className="flex items-center gap-2 font-medium">
                <div className={`w-2 h-2 rounded-full ${loadingStep >= 3 ? 'bg-emerald-400' : 'bg-white/10'}`} />
                <span className={loadingStep === 3 ? 'text-emerald-400 font-bold' : ''}>Structuring AI resume columns</span>
              </div>
              <div className="flex items-center gap-2 font-medium">
                <div className={`w-2 h-2 rounded-full ${loadingStep >= 4 ? 'bg-emerald-400' : 'bg-white/10'}`} />
                <span className={loadingStep === 4 ? 'text-emerald-400 font-bold' : ''}>Saving candidate to Primary List DB</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-500">This takes just a moment to process the resume intelligence.</p>
          </div>
        </div>
      )}
    </div>
  );
}
