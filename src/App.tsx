import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  UserSquare2, 
  Unlock, 
  ChevronRight, 
  LogOut, 
  Briefcase, 
  GraduationCap, 
  Database,
  Building,
  AlertCircle,
  Users,
  Calendar,
  Lock,
  Eye,
  Info
} from 'lucide-react';
import { User, UserRole } from './types.js';
import RegistrationForm from './components/RegistrationForm.js';
import LoginForm from './components/LoginForm.js';
import StudentPortal from './components/StudentPortal.js';
import HrPortal from './components/HrPortal.js';
import AdminPortal from './components/AdminPortal.js';
import TyrantsHomepage from './components/TyrantsHomepage.js';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);
  const [isMeLoading, setIsMeLoading] = useState(!!token);
  
  // Navigation states: 'apply' | 'login' | 'portal'
  const [currentView, setCurrentView] = useState<'apply' | 'login' | 'portal'>(
    token ? 'portal' : 'apply'
  );

  // Auto pre-fills when registering a new student
  const [prefilledEmail, setPrefilledEmail] = useState('');
  const [prefilledPassword, setPrefilledPassword] = useState('');

  // Sandbox Role Toggles for HR/Admin to easily preview subsets!
  // "students access will be the subset of hr and hr access will be the subset of admin"
  const [sandboxRole, setSandboxRole] = useState<UserRole | null>(null);

  // Authenticate session on refresh
  useEffect(() => {
    if (!token) return;
    
    const verifySession = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
          throw new Error('Session expired');
        }
        
        const data = await response.json();
        setUser(data.user);
        setCurrentView('portal');
      } catch (err) {
        // Clear expired token
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setCurrentView('login');
      } finally {
        setIsMeLoading(false);
      }
    };

    verifySession();
  }, [token]);

  const handleLoginSuccess = (newToken: string, loggedInUser: User) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(loggedInUser);
    setSandboxRole(loggedInUser.role); // Initialize sandbox toggle with real role
    setCurrentView('portal');
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    }
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setSandboxRole(null);
    setCurrentView('login');
  };

  const handleRegistrationCompleted = (email: string, pass: string) => {
    setPrefilledEmail(email);
    setPrefilledPassword(pass);
  };

  // Determine active view role
  // This supports Admin viewing HR/Student subset layouts, and HR viewing Student subset layouts!
  const activeWorkingRole = sandboxRole || (user ? user.role : null);

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-white flex flex-col justify-between selection:bg-indigo-500/30 relative overflow-x-hidden" id="main-application-frame">
      {/* DECORATIVE AMBIENT BLURS */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-indigo-950/40 via-slate-950 to-emerald-950/30 pointer-events-none" />
      <div className="absolute top-[-150px] left-[-150px] w-96 h-96 bg-indigo-600 rounded-full blur-[130px] opacity-15 pointer-events-none" />
      <div className="absolute bottom-[-150px] right-[-150px] w-96 h-96 bg-emerald-600 rounded-full blur-[130px] opacity-15 pointer-events-none" />
      
      {/* GLOBAL SYSTEM SECURITY ALERT & ROLE WORKSPACE HEADER */}
      <header className="relative z-10 bg-white/5 backdrop-blur-xl border-b border-white/10 shadow-lg text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-500 to-emerald-500 p-2 rounded-xl text-white shadow-md flex items-center justify-center">
              <Building className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h1 className="font-extrabold tracking-tight text-sm uppercase text-white tracking-wider">Tyrants</h1>
              <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-widest">Atlas Data Platform</p>
            </div>
          </div>

          {/* Navigation Controls depending on Session Status */}
          <div className="flex items-center gap-3 text-xs font-semibold">
            {currentView === 'apply' && (
              <button
                onClick={() => setCurrentView('login')}
                className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl transition cursor-pointer flex items-center gap-1.5 border border-white/10 hover:border-white/20 backdrop-blur-md"
                id="header-btn-to-login"
              >
                <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                Staff / Student Workspace
              </button>
            )}

            {currentView === 'login' && (
              <button
                onClick={() => setCurrentView('apply')}
                className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl transition cursor-pointer flex items-center gap-1.5 border border-white/10 hover:border-white/20 backdrop-blur-md"
                id="header-btn-to-apply"
              >
                <GraduationCap className="w-4 h-4 text-emerald-400" />
                Intake Registrations Form
              </button>
            )}

            {currentView === 'portal' && user && (
              <div className="flex flex-wrap items-center gap-3 bg-white/5 p-1.5 px-3 rounded-xl border border-white/10 text-xs backdrop-blur-md">
                {/* Persona greeting badge */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-slate-400">Session ID:</span>
                  <strong className="text-white text-xs">{user.name}</strong>
                  <span className="bg-white/10 border border-white/15 text-emerald-300 font-bold text-[9px] px-1.5 py-0.2 rounded uppercase shrink-0">
                    {user.role}
                  </span>
                </div>

                <div className="h-4 w-px bg-white/10" />

                {/* Secure Logout Trigger */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-rose-400 hover:text-rose-300 transition cursor-pointer font-bold text-[11px]"
                  id="header-btn-logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* PORTAL SIMULATOR WORKSPACE RAIL: Only visible to HR & Admins to verify Subsets! */}
      {currentView === 'portal' && user && (user.role === 'hr' || user.role === 'admin') && (
        <div className="relative z-10 bg-white/5 border-b border-white/10 text-white py-2 px-4 shadow-md backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong className="font-bold text-emerald-400">Sandbox Subset Selector:</strong> Simulate Middle &amp; Lower privilege levels to verify that Student access is a strict subset of HR, and HR is a subset of Admin.
              </span>
            </div>

            {/* Sandbox Role Select buttons */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 font-semibold uppercase block shrink-0">Active subset preview:</span>
              <div className="flex bg-black/20 p-0.5 rounded-lg border border-white/10 font-bold text-[10px]">
                {/* Admin Mode (Only if real role is admin) */}
                {user.role === 'admin' && (
                  <button
                    onClick={() => setSandboxRole('admin')}
                    className={`px-2 py-1 rounded transition cursor-pointer ${
                      activeWorkingRole === 'admin' ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Admin Suite
                  </button>
                )}
                
                {/* HR Mode (Visible to both Admin and HR) */}
                {(user.role === 'admin' || user.role === 'hr') && (
                  <button
                    onClick={() => setSandboxRole('hr')}
                    className={`px-2 py-1 rounded transition cursor-pointer ${
                      activeWorkingRole === 'hr' ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    HR Subset
                  </button>
                )}

                {/* Student Mode (All) */}
                <button
                  onClick={() => setSandboxRole('student')}
                  className={`px-2 py-1 rounded transition cursor-pointer ${
                    activeWorkingRole === 'student' ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Student Subset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CORE FRAME CONTAINER */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* VIEW 1: TYRANTS ATLAS MARKETING HOME & PROGRAM INTAKE */}
        {currentView === 'apply' && (
          <TyrantsHomepage 
            onGetStarted={() => {
              const element = document.getElementById('registration-section');
              if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            onGoToLogin={() => setCurrentView('login')}
            registrationFormElement={
              <RegistrationForm 
                onSuccess={handleRegistrationCompleted}
                onGoToLogin={() => setCurrentView('login')}
              />
            }
          />
        )}

        {/* VIEW 2: LOG IN ROUTING WORKSPACE */}
        {currentView === 'login' && (
          <div className="py-10 animate-fade-in">
            <LoginForm 
              onLoginSuccess={handleLoginSuccess}
              onGoToRegister={() => setCurrentView('apply')}
              initialEmail={prefilledEmail}
              initialPassword={prefilledPassword}
            />
          </div>
        )}

        {/* VIEW 3: AUTHENTICATED PORTAL CHANNELS */}
        {currentView === 'portal' && token && user && (
          <div className="space-y-6 animate-fade-in" id="portal-workspace-root">
            
            {/* Display boundaries descriptions to users */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs text-slate-300 backdrop-blur-md">
              <div className="flex gap-2.5">
                <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold text-white">Role-Based Access Policy Verification</p>
                  <p className="font-sans leading-relaxed text-slate-300">
                    Student controls are the subset of HR. HR controls are the subset of Admin. Real-time RBAC locks are verified at each REST endpoint.
                  </p>
                </div>
              </div>

              {sandboxRole && sandboxRole !== user.role && (
                <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-1.5 px-3 rounded-lg text-[10px] font-bold uppercase shrink-0 flex items-center gap-1 animate-pulse">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Simulated Subset Active
                </div>
              )}
            </div>

            {/* Render subset screens exactly based on active Working Role */}
            <div id="active-rbac-portal">
              {activeWorkingRole === 'student' && (
                <StudentPortal 
                  token={token} 
                  user={user} 
                  onLogout={handleLogout}
                />
              )}

              {activeWorkingRole === 'hr' && (
                <HrPortal 
                  token={token} 
                  user={user} 
                />
              )}

              {activeWorkingRole === 'admin' && (
                <AdminPortal 
                  token={token} 
                  user={user} 
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* SECURE FOOTER METADATA */}
      <footer className="relative z-10 bg-white/5 border-t border-white/10 py-6 text-xs text-slate-400 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left font-sans">
          <div className="space-y-1">
            <p className="font-bold text-slate-200">Tyrants Systems &amp; Atlas Intake Office</p>
            <p className="text-[10px] text-slate-500">Powered by server-side Gemini-3.5-flash matching infrastructure.</p>
          </div>
          <div className="flex items-center gap-4 text-[10px] text-slate-500">
            <span>● 256-bit Local Database Encrypted</span>
            <span>● RBAC Subset Compliant</span>
            <span>● GDPR Sanitized</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
