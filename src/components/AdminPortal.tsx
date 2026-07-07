import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Settings, 
  History, 
  Trash2, 
  UserCog, 
  Loader2, 
  Clock, 
  Database,
  Lock,
  Power,
  Eye,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Award,
  BookOpen,
  Briefcase
} from 'lucide-react';

interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'hr' | 'admin';
  createdAt: string;
}

interface AuditLog {
  timestamp: string;
  ip: string;
  email: string;
  role: string;
  action: string;
  status: 'ALLOWED' | 'DENIED';
  resource: string;
}

interface AdminPortalProps {
  token: string;
  user: { id: string; name: string; email: string; role: string };
}

export default function AdminPortal({ token, user }: AdminPortalProps) {
  const [metrics, setMetrics] = useState<{
    totalCandidates: number;
    bootcamps: number;
    internships: number;
    statusCounts: { pending: number; shortlisted: number; accepted: number; rejected: number };
    averageScore: number;
    totalSessions: number;
    totalAccounts: number;
  } | null>(null);

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<{
    registrationOpen: boolean;
    piiMaskingDefault: boolean;
    encryptionStatus: string;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Administrative active tab: "overview" | "user-accounts" | "security-audit"
  const [activeTab, setActiveTab] = useState<'overview' | 'user-accounts' | 'security-audit'>('overview');

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const statsRes = await fetch('/api/portal/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usersRes = await fetch('/api/portal/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const auditRes = await fetch('/api/portal/admin/security-audit', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!statsRes.ok || !usersRes.ok || !auditRes.ok) {
        throw new Error('Administrative authorization denied. Your account does not have Admin clearance.');
      }

      const statsData = await statsRes.json();
      const usersData = await usersRes.json();
      const auditData = await auditRes.json();

      setMetrics(statsData.metrics);
      setUsers(usersData.users || []);
      setAuditLogs(auditData.logs || []);
      setSettings(auditData.settings || null);

    } catch (err: any) {
      setError(err.message || 'Error occurred syncing administrative files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  const handleChangeRole = async (userId: string, newRole: 'student' | 'hr' | 'admin') => {
    try {
      const res = await fetch(`/api/portal/admin/users/${userId}/role`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update user role.');

      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      
      // Update stats and audit log list after role change
      const auditRes = await fetch('/api/portal/admin/security-audit', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const auditData = await auditRes.json();
      setAuditLogs(auditData.logs || []);

    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleRegistration = async () => {
    if (!settings) return;
    const updatedStatus = !settings.registrationOpen;
    try {
      const res = await fetch('/api/portal/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ registrationOpen: updatedStatus })
      });

      const data = await res.json();
      if (!res.ok) throw new Error('Settings update failed.');

      setSettings(prev => prev ? { ...prev, registrationOpen: data.settings.registrationOpen } : null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleTogglePiiDefault = async () => {
    if (!settings) return;
    const updatedStatus = !settings.piiMaskingDefault;
    try {
      const res = await fetch('/api/portal/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ piiMaskingDefault: updatedStatus })
      });

      const data = await res.json();
      if (!res.ok) throw new Error('Settings update failed.');

      setSettings(prev => prev ? { ...prev, piiMaskingDefault: data.settings.piiMaskingDefault } : null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-gray-500 min-h-[400px]">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
          <p className="text-sm font-medium">Securing administrative dashboards, roles, and audit databases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="admin-portal-view">
      {/* Admin Operations Subbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-150 pb-3 gap-3">
        <div className="flex items-center gap-2">
          <span className="bg-indigo-950 text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-wide uppercase border border-indigo-700">
            ADMIN Office
          </span>
          <h2 className="text-xl font-bold tracking-tight text-gray-900">System Oversight Workspace</h2>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold font-sans">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'overview' ? 'bg-white text-indigo-950 shadow-xs' : 'text-gray-600 hover:text-gray-950'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Control Overview
          </button>
          <button
            onClick={() => setActiveTab('user-accounts')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'user-accounts' ? 'bg-white text-indigo-950 shadow-xs' : 'text-gray-600 hover:text-gray-950'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            User Roles ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('security-audit')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'security-audit' ? 'bg-white text-indigo-950 shadow-xs' : 'text-gray-600 hover:text-gray-950'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            RBAC Audit Logs
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-3.5 rounded text-xs text-rose-800">
          {error}
        </div>
      )}

      {/* --- TAB A: CONTROL OVERVIEW & STATS --- */}
      {activeTab === 'overview' && metrics && (
        <div className="space-y-6">
          {/* Key Metric Blocks */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xs">
              <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Total Candidates</span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-2xl font-extrabold text-gray-900">{metrics.totalCandidates}</span>
                <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold font-mono">100% Parsed</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-150 shadow-xs">
              <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Bootcamp Seats</span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-2xl font-extrabold text-indigo-600">{metrics.bootcamps}</span>
                <span className="text-[10px] text-gray-400 font-medium font-mono flex items-center gap-0.5">
                  <BookOpen className="w-3 h-3 text-indigo-400" /> Tracked
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-xs border border-gray-150">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Internship Seats</span>
              <div className="flex items-center justify-between mt-2">
                <span className="font-extrabold text-indigo-600 text-2xl">{metrics.internships}</span>
                <div className="w-6 h-6 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Briefcase className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-xs border border-gray-150 p-6">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Avg Gemini Fitness Score</span>
              <span className="font-extrabold text-indigo-600 text-2xl mt-1 block">{metrics.averageScore} / 10</span>
            </div>
          </div>

          {/* Sub-grids: Funnel Ratio & Settings Controller */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Funnel Ratios grid */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-150 p-5 space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-1.5 text-gray-900">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                Application Evaluation Funnel Analysis
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold">
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-center">
                  <span className="text-gray-400 font-bold block uppercase text-[10px] mb-1">Resume Screening</span>
                  <span className="text-base font-bold text-gray-800">{metrics.statusCounts.pending}</span>
                </div>
                
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-center">
                  <span className="text-amber-600 font-bold block uppercase text-[10px] mb-1">Shortlisted</span>
                  <span className="text-base font-bold text-amber-800">{metrics.statusCounts.shortlisted}</span>
                </div>

                <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-center">
                  <span className="text-emerald-600 font-bold block uppercase text-[10px] mb-1">Accepted Cohort</span>
                  <span className="text-base font-bold text-emerald-800">{metrics.statusCounts.accepted}</span>
                </div>

                <div className="bg-rose-50 border border-rose-100 rounded-lg p-3 text-center">
                  <span className="text-rose-600 font-bold block uppercase text-[10px] mb-1">Rejected Entries</span>
                  <span className="text-base font-bold text-rose-800">{metrics.statusCounts.rejected}</span>
                </div>
              </div>

              {/* Progress bars representing relative sizes */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Funnel Ratios:</span>
                
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-600">Shortlist to Screen Ratio</span>
                    <span className="font-bold">
                      {metrics.totalCandidates > 0 
                        ? ((metrics.statusCounts.shortlisted / metrics.totalCandidates) * 100).toFixed(0) 
                        : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full rounded-full" 
                      style={{ width: `${metrics.totalCandidates > 0 ? (metrics.statusCounts.shortlisted / metrics.totalCandidates) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-600">Direct Cohort Acceptance Rate</span>
                    <span className="font-bold">
                      {metrics.totalCandidates > 0 
                        ? ((metrics.statusCounts.accepted / metrics.totalCandidates) * 100).toFixed(0) 
                        : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full" 
                      style={{ width: `${metrics.totalCandidates > 0 ? (metrics.statusCounts.accepted / metrics.totalCandidates) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick settings configuration panel */}
            <div className="bg-white rounded-xl border border-gray-150 p-5 space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-1.5 text-gray-900">
                <Settings className="w-4 h-4 text-indigo-500" />
                Administrative Switches
              </h3>

              {settings && (
                <div className="space-y-4 text-xs font-semibold">
                  {/* Public Registration switch */}
                  <div className="flex items-center justify-between gap-4 p-2 bg-slate-50 border border-slate-100 rounded-lg">
                    <div className="space-y-0.5">
                      <span className="text-gray-700 block">Registration Form Access</span>
                      <span className="text-[10px] text-gray-400 block font-normal">Controls intake applicant status</span>
                    </div>
                    
                    <button
                      onClick={handleToggleRegistration}
                      className={`p-1 px-3.5 rounded-full text-[10px] font-bold uppercase transition flex items-center gap-1 cursor-pointer ${
                        settings.registrationOpen 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      <Power className="w-3 h-3" />
                      {settings.registrationOpen ? 'Open' : 'Closed'}
                    </button>
                  </div>

                  {/* Compliance PII Masking Default switch */}
                  <div className="flex items-center justify-between gap-4 p-2 bg-slate-50 border border-slate-100 rounded-lg">
                    <div className="space-y-0.5">
                      <span className="text-gray-700 block">Force Bias Mitigation Mode</span>
                      <span className="text-[10px] text-gray-400 block font-normal">Auto-masks PII for HR specialists</span>
                    </div>
                    
                    <button
                      onClick={handleTogglePiiDefault}
                      className={`p-1 px-3.5 rounded-full text-[10px] font-bold uppercase transition flex items-center gap-1 cursor-pointer ${
                        settings.piiMaskingDefault 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      {settings.piiMaskingDefault ? 'Active' : 'Disabled'}
                    </button>
                  </div>

                  {/* Backup verification stats */}
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg space-y-1.5">
                    <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-[10px] uppercase">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      Privacy Protection Audit
                    </div>
                    <p className="text-[10px] text-indigo-700 leading-normal font-normal">
                      Local SQLite file storage is continuously verified. Backups are committed atomically using temporary buffer staging.
                    </p>
                    <span className="inline-block text-[9px] bg-indigo-600 text-white font-mono rounded px-1.5 py-0.5 uppercase">
                      Status: {settings.encryptionStatus}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB B: USER ACCOUNT ROLES --- */}
      {activeTab === 'user-accounts' && (
        <div className="bg-white rounded-xl border border-gray-150 overflow-hidden" id="user-accounts-manager">
          <div className="p-4 bg-slate-50 border-b border-gray-100 flex justify-between items-center text-xs">
            <div>
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Registered System Accounts</h3>
              <p className="text-gray-400 mt-0.5">Adjust account levels to test different subset views of the applet.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-gray-400 font-bold border-b border-gray-150 uppercase tracking-wider text-[10px]">
                  <th className="p-3">User Identity</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Current Authorization Role</th>
                  <th className="p-3">Created Date</th>
                  <th className="p-3">Access Subset Boundary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-3">
                      <strong className="text-gray-800 text-xs">{u.name}</strong>
                      <span className="text-[9px] font-mono text-gray-400 block mt-0.5 uppercase">ID: {u.id}</span>
                    </td>
                    
                    <td className="p-3 text-gray-600 font-mono text-[11px]">
                      {u.email}
                    </td>

                    <td className="p-3">
                      <select
                        value={u.role}
                        disabled={u.id === user.id} // Prevent self-demotion
                        onChange={(e) => handleChangeRole(u.id, e.target.value as 'student' | 'hr' | 'admin')}
                        className={`p-1.5 rounded font-bold uppercase text-[9px] cursor-pointer focus:outline-none border ${
                          u.role === 'admin' ? 'bg-indigo-950 text-white border-indigo-950' :
                          u.role === 'hr' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' :
                          'bg-emerald-50 text-emerald-800 border-emerald-200'
                        } disabled:opacity-60 disabled:cursor-not-allowed`}
                      >
                        <option value="student">Student</option>
                        <option value="hr">HR Specialist</option>
                        <option value="admin">System Admin</option>
                      </select>
                    </td>

                    <td className="p-3 text-gray-400 font-mono text-[10px]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="p-3 text-gray-500 font-medium">
                      {u.role === 'admin' && 'Superset (All program metrics, settings & purges)'}
                      {u.role === 'hr' && 'Middle subset (Review directories, chat, schedule classes)'}
                      {u.role === 'student' && 'Minimal subset (View personal status, file progress reports)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB C: SECURITY RBAC AUDIT LOGS --- */}
      {activeTab === 'security-audit' && (
        <div className="bg-white rounded-xl border border-gray-150 overflow-hidden" id="security-rbac-audit">
          <div className="p-4 bg-slate-50 border-b border-gray-150 flex justify-between items-center text-xs">
            <div>
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Access Log Audit trail</h3>
              <p className="text-gray-400 mt-0.5">Automated privacy records auditing every single API and RBAC action.</p>
            </div>
            
            <button
              onClick={fetchAdminData}
              className="p-1.5 hover:bg-slate-200 text-gray-600 rounded-lg flex items-center gap-1 cursor-pointer transition border border-gray-200 font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync Logs
            </button>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No security audits recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-gray-400 font-bold border-b border-gray-100 uppercase tracking-wider text-[10px]">
                    <th className="p-3">Audit Timestamp</th>
                    <th className="p-3">Identity User</th>
                    <th className="p-3">Action Type / Request</th>
                    <th className="p-3">Access Outcome</th>
                    <th className="p-3">Verification Info</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-mono text-[10px]">
                  {auditLogs.map((log, idx) => (
                    <tr 
                      key={idx} 
                      className={`hover:bg-slate-50/50 transition ${
                        log.status === 'DENIED' ? 'bg-rose-50/40' : ''
                      }`}
                    >
                      <td className="p-3 text-gray-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>

                      <td className="p-3 space-y-0.5">
                        <strong className="text-gray-800 font-bold block">{log.email}</strong>
                        <span className="text-[9px] uppercase bg-slate-100 text-slate-500 rounded px-1.5 py-0.2 inline-block">
                          {log.role}
                        </span>
                      </td>

                      <td className="p-3 text-gray-700 font-semibold break-all">
                        {log.action}
                      </td>

                      <td className="p-3">
                        <span className={`inline-block font-extrabold px-2 py-0.5 rounded text-[9px] ${
                          log.status === 'ALLOWED' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse'
                        }`}>
                          {log.status}
                        </span>
                      </td>

                      <td className="p-3 text-gray-400 max-w-[200px] break-all">
                        {log.resource} ({log.ip})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
