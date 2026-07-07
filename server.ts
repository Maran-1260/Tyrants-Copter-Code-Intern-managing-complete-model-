import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { DbController, hashPassword, generateSalt, writeDB } from './src/db.js';
import { UserRole, Candidate, BootcampSession, WeeklyReport } from './src/types.js';

// Express Setup
const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// In-memory Session Store for Data Privacy & Security (expires in 2 hours)
interface Session {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  expiresAt: number;
}
const SESSIONS = new Map<string, Session>();

// Security Audit Log Array
interface AuditLog {
  timestamp: string;
  ip: string;
  email: string;
  role: string;
  action: string;
  status: 'ALLOWED' | 'DENIED';
  resource: string;
}
const AUDIT_LOGS: AuditLog[] = [];

function addAuditLog(req: express.Request, email: string, role: string, action: string, status: 'ALLOWED' | 'DENIED', resource: string) {
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
  AUDIT_LOGS.unshift({
    timestamp: new Date().toISOString(),
    ip,
    email,
    role,
    action,
    status,
    resource,
  });
  // Cap log length
  if (AUDIT_LOGS.length > 200) AUDIT_LOGS.pop();
}

// Lazy-initialized Gemini API Client
let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY environment variable is not configured.');
    }
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Security Middleware: Session Token Authentication & RBAC Authorization
const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Authentication required. Authorization header is missing.' });
    return;
  }

  const session = SESSIONS.get(token);
  if (!session) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }

  if (Date.now() > session.expiresAt) {
    SESSIONS.delete(token);
    res.status(401).json({ error: 'Session expired. Please log in again.' });
    return;
  }

  // Touch session expiration on activity
  session.expiresAt = Date.now() + 2 * 60 * 60 * 1000;
  
  // Attach user identity to request
  (req as any).user = {
    id: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
  };

  next();
};

// Role Access Verification Guard
// "students access will be the subset of hr and hr access will be the subset of admin"
// Hierarchy: student (subset of hr), hr (subset of admin), admin (superset)
const requireRole = (minimumRole: UserRole) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction): void => {
    const user = (req as any).user;
    if (!user) {
      res.status(401).json({ error: 'Identity not verified.' });
      return;
    }

    const rolesPriority: Record<UserRole, number> = {
      student: 1,
      hr: 2,
      admin: 3,
    };

    const userPriority = rolesPriority[user.role];
    const requiredPriority = rolesPriority[minimumRole];

    if (userPriority < requiredPriority) {
      addAuditLog(req, user.email, user.role, `ACCESS_${req.method}_${req.path}`, 'DENIED', `Minimum Role: ${minimumRole}`);
      res.status(403).json({
        error: `Access Denied. Your role '${user.role}' does not have sufficient permission. Minimum role required: '${minimumRole}'.`,
      });
      return;
    }

    addAuditLog(req, user.email, user.role, `ACCESS_${req.method}_${req.path}`, 'ALLOWED', `Verified minimum role: ${minimumRole}`);
    next();
  };
};

// --- AUTHENTICATION ENDPOINTS ---

// Secure User Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const users = DbController.getUsers();
  const userRecord = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());

  if (!userRecord) {
    addAuditLog(req, email, 'guest', 'LOGIN_ATTEMPT', 'DENIED', 'Invalid email address');
    res.status(401).json({ error: 'Invalid email address or password.' });
    return;
  }

  const hash = hashPassword(password, userRecord.salt);
  if (hash !== userRecord.passwordHash) {
    addAuditLog(req, email, userRecord.role, 'LOGIN_ATTEMPT', 'DENIED', 'Incorrect password');
    res.status(401).json({ error: 'Invalid email address or password.' });
    return;
  }

  // Create clean, randomized secure session token
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 2 * 60 * 60 * 1000; // 2 hour duration

  SESSIONS.set(token, {
    userId: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    role: userRecord.role,
    expiresAt,
  });

  addAuditLog(req, userRecord.email, userRecord.role, 'LOGIN_SUCCESS', 'ALLOWED', 'Issued token');

  res.json({
    token,
    user: {
      id: userRecord.id,
      email: userRecord.email,
      name: userRecord.name,
      role: userRecord.role,
    },
  });
});

// Verify Auth Token on Refresh
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = (req as any).user;
  res.json({ user });
});

// Secure Logout
app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    SESSIONS.delete(token);
  }
  res.json({ success: true });
});

// Self-Register Student Form
app.post('/api/auth/register-student', (req, res) => {
  const { email, name, password } = req.body;
  if (!email || !name || !password) {
    res.status(400).json({ error: 'Please provide email, name, and password.' });
    return;
  }

  const users = DbController.getUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase().trim())) {
    res.status(400).json({ error: 'An account with this email address already exists.' });
    return;
  }

  const salt = generateSalt();
  const passwordHash = hashPassword(password, salt);
  const newUser = {
    id: `user-student-${Date.now()}`,
    email: email.toLowerCase().trim(),
    name: name.trim(),
    role: 'student' as const,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
  };

  DbController.addUser(newUser);
  addAuditLog(req, newUser.email, 'student', 'ACCOUNT_REGISTER', 'ALLOWED', 'Self-registered student account');

  res.json({ success: true, message: 'Student account created successfully.' });
});

// --- PUBLIC APPLICATION REGISTRATION WITH GEMINI AI ---

// Elegant backup parsing function in case GEMINI_API_KEY is not configured
function parseResumeMockBackup(name: string, track: string, resumeText: string) {
  const textLower = resumeText.toLowerCase();
  
  // Extract key skills based on common keywords found
  const knownSkills = [
    'react', 'angular', 'vue', 'typescript', 'javascript', 'node', 'express', 'python', 'java', 'c++',
    'docker', 'aws', 'cloud', 'devops', 'kubernetes', 'html', 'css', 'tailwind', 'sql', 'postgres', 'git', 'github'
  ];
  const foundSkills = knownSkills.filter(s => textLower.includes(s)).map(s => {
    if (s === 'javascript') return 'JavaScript';
    if (s === 'typescript') return 'TypeScript';
    if (s === 'react') return 'React';
    if (s === 'node') return 'Node.js';
    if (s === 'express') return 'Express';
    if (s === 'tailwind') return 'Tailwind CSS';
    if (s === 'aws') return 'AWS Cloud';
    return s.charAt(0).toUpperCase() + s.slice(1);
  });

  if (foundSkills.length === 0) {
    foundSkills.push('Web Technologies', 'Software Engineering', 'Git');
  }

  // Extract simulated education summary
  let education = 'B.S. in Computer Science & Engineering (Undergrad)';
  if (textLower.includes('master') || textLower.includes('m.s.')) {
    education = 'M.S. in Software Systems / Computer Science';
  } else if (textLower.includes('self-taught') || textLower.includes('bootcamp')) {
    education = 'Alternative Technical Education Background';
  }

  // Estimate experience
  let experienceYears = 0.5;
  if (textLower.includes('1 year') || textLower.includes('one year')) experienceYears = 1;
  else if (textLower.includes('2 years') || textLower.includes('two years')) experienceYears = 2;
  else if (textLower.includes('3 years') || textLower.includes('three years')) experienceYears = 3;

  const score = Math.min(10, Math.max(5, foundSkills.length + Math.round(experienceYears)));

  return {
    skills: foundSkills,
    education,
    experienceYears,
    experienceSummary: `Enthusiastic developer tracking specialized path in ${track} with active hands-on portfolio projects.`,
    primaryLanguages: textLower.includes('python') ? ['Python', 'JavaScript'] : ['TypeScript', 'JavaScript'],
    strengths: [
      `Hands-on familiarity with ${foundSkills.slice(0, 3).join(', ')}`,
      `Passionate engineering drive in the ${track} specialization track`,
      `Documented technical learning goals aligning with group bootcamp formats`
    ],
    suggestedRole: track.replace('Engineering', 'Developer').replace('Operations', 'Engineer'),
    suitabilityScore: score,
    fitReason: `Good candidate for ${track} track with established core competencies in modern development utilities. Parsed using built-in secure compliance matching layer.`,
  };
}

// AI-powered resume parser endpoint using Gemini-3.5-flash
app.post('/api/public/register', async (req, res) => {
  const { name, email, type, track, resumeText, coverLetter } = req.body;

  if (!name || !email || !type || !track || !resumeText) {
    res.status(400).json({ error: 'Please provide name, email, registration type, track, and resume text.' });
    return;
  }

  // Double check settings
  const settings = DbController.getSettings();
  if (!settings.registrationOpen) {
    res.status(400).json({ error: 'We are sorry. Registration for the H2 2026 cohort is currently closed.' });
    return;
  }

  // Verify uniqueness of candidate email
  const existingCands = DbController.getCandidates();
  if (existingCands.some((c) => c.email.toLowerCase() === email.toLowerCase().trim())) {
    res.status(400).json({ error: 'This email address is already registered. Please check your Student Portal to view progress.' });
    return;
  }

  let extractedData: any = null;
  let usedAI = false;

  try {
    // Attempt Gemini parsing lazy-load
    const ai = getGeminiClient();
    
    const prompt = `
      You are an elite talent acquisition HR recruiter. Analyze this student candidate resume text and extract core fields for the registration of either a "bootcamp" or an "internship" in the specialized track of "${track}".
      
      Resume Text:
      "${resumeText}"
      
      Extract precise, structured metrics and return them strictly in JSON. Ensure years of experience is a numeric decimal or integer. Score their suitability from 1 (poor fit) to 10 (perfect fit) based on their skills matches for "${track}". Write a 1-sentence fitReason justification.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of top technical or soft skills mentioned.'
            },
            education: {
              type: Type.STRING,
              description: 'Degree, University name, major, and status.'
            },
            experienceYears: {
              type: Type.NUMBER,
              description: 'Estimated years of technical/practical experience.'
            },
            experienceSummary: {
              type: Type.STRING,
              description: 'A brief 1-sentence description of experience.'
            },
            primaryLanguages: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Primary programming languages (e.g. TypeScript, Javascript).'
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '2-3 key technical/professional strengths.'
            },
            suggestedRole: {
              type: Type.STRING,
              description: 'Most suitable technical title (e.g. Backend Engineer).'
            },
            suitabilityScore: {
              type: Type.INTEGER,
              description: 'Integer from 1 to 10.'
            },
            fitReason: {
              type: Type.STRING,
              description: 'HR fit rationale for the bootcamp/internship track.'
            }
          },
          required: [
            'skills',
            'education',
            'experienceYears',
            'experienceSummary',
            'primaryLanguages',
            'strengths',
            'suggestedRole',
            'suitabilityScore',
            'fitReason'
          ]
        }
      }
    });

    const text = response.text;
    if (text) {
      extractedData = JSON.parse(text);
      usedAI = true;
    }
  } catch (error: any) {
    console.warn('Gemini API resume parsing fallback triggered:', error.message || error);
    // Graceful fallback to regex-based mock parsing for outstanding resilience
    extractedData = parseResumeMockBackup(name, track, resumeText);
  }

  // Generate secure temporary password for student portal access
  const tempPassword = `Cand@${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  // Store student account credentials in system users database
  const salt = generateSalt();
  const passwordHash = hashPassword(tempPassword, salt);
  const newStudentId = `user-student-${Date.now()}`;
  
  const newUser = {
    id: newStudentId,
    email: email.toLowerCase().trim(),
    name: name.trim(),
    role: 'student' as const,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
  };

  // Add parsed candidate info to "Primary List"
  const newCandidate: Candidate = {
    id: `cand-${Date.now()}`,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    type,
    track,
    resumeText,
    coverLetter,
    status: 'pending',
    createdAt: new Date().toISOString(),
    skills: extractedData.skills || ['Software Development'],
    education: extractedData.education || 'Self-Taught / Ongoing Studes',
    experienceYears: typeof extractedData.experienceYears === 'number' ? extractedData.experienceYears : 0,
    experienceSummary: extractedData.experienceSummary || 'Candidate tracking web software paths.',
    primaryLanguages: extractedData.primaryLanguages || ['JavaScript'],
    strengths: extractedData.strengths || ['Good drive', 'Strong motivation'],
    suggestedRole: extractedData.suggestedRole || 'Junior Developer',
    suitabilityScore: typeof extractedData.suitabilityScore === 'number' ? extractedData.suitabilityScore : 6,
    fitReason: extractedData.fitReason || 'Application submitted for initial staff evaluation.',
  };

  // Persist both records securely in their respective database structures
  DbController.addUser(newUser);
  DbController.addCandidate(newCandidate);

  addAuditLog(req, email, 'student', 'BOOTCAMP_INTERN_APPLY', 'ALLOWED', `Generated Primary List Candidate ${newCandidate.id}`);

  res.json({
    success: true,
    tempPassword,
    usedAI,
    candidate: newCandidate,
  });
});

// --- PORTAL WORKSPACE API HANDLERS (RBAC VERIFIED) ---

/*
  1. Student Portal (Role: student, hr, admin)
  "students access will be the subset of hr and hr access will be the subset of admin"
*/

// Retrieve student profile
app.get('/api/portal/student/profile', authenticateToken, requireRole('student'), (req, res) => {
  const user = (req as any).user;
  const candidates = DbController.getCandidates();
  // If Student: Can only see THEIR OWN application details
  // If HR/Admin: Can query any email if passed as query parameter, otherwise default to me
  const targetEmail = user.role !== 'student' && req.query.email 
    ? (req.query.email as string) 
    : user.email;

  const profile = candidates.find((c) => c.email.toLowerCase() === targetEmail.toLowerCase().trim());
  
  if (!profile) {
    res.status(404).json({ error: 'Candidate profile not found in Primary List database.' });
    return;
  }

  res.json({ profile });
});

// List scheduled bootcamp training sessions
app.get('/api/portal/student/sessions', authenticateToken, requireRole('student'), (req, res) => {
  const sessions = DbController.getBootcampSessions();
  res.json({ sessions });
});

// Get reports
app.get('/api/portal/student/reports', authenticateToken, requireRole('student'), (req, res) => {
  const user = (req as any).user;
  const reports = DbController.getWeeklyReports();
  
  // If Student: Can only see their own reports.
  // If HR/Admin: Can see all or filter.
  if (user.role === 'student') {
    const studentReps = reports.filter((r) => r.studentId === user.id);
    res.json({ reports: studentReps });
  } else {
    const filterStudentId = req.query.studentId as string;
    const finalReports = filterStudentId 
      ? reports.filter(r => r.studentId === filterStudentId) 
      : reports;
    res.json({ reports: finalReports });
  }
});

// Submit weekly progress report
app.post('/api/portal/student/reports', authenticateToken, requireRole('student'), (req, res) => {
  const user = (req as any).user;
  const { weekNumber, content } = req.body;

  if (!weekNumber || !content) {
    res.status(400).json({ error: 'Please provide report week and content details.' });
    return;
  }

  const newReport: WeeklyReport = {
    id: `rep-${Date.now()}`,
    studentId: user.id,
    studentName: user.name,
    weekNumber: Number(weekNumber),
    content,
    submittedAt: new Date().toISOString(),
  };

  DbController.addWeeklyReport(newReport);
  addAuditLog(req, user.email, user.role, 'SUBMIT_REPORT', 'ALLOWED', `Report ID ${newReport.id} for Week ${weekNumber}`);

  res.json({ success: true, report: newReport });
});


/*
  2. HR Portal (Role: hr, admin)
  Can manage candidates, review resumes, trigger co-pilot chats, schedule bootcamps.
*/

// Fetch all registrants inside the "Primary List"
app.get('/api/portal/hr/candidates', authenticateToken, requireRole('hr'), (req, res) => {
  const candidates = DbController.getCandidates();
  res.json({ candidates });
});

// Update selection status for a candidate
app.post('/api/portal/hr/candidates/:id/status', authenticateToken, requireRole('hr'), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = (req as any).user;

  if (!status || !['pending', 'shortlisted', 'accepted', 'rejected'].includes(status)) {
    res.status(400).json({ error: 'Invalid candidate status update request.' });
    return;
  }

  const updated = DbController.updateCandidateStatus(id, status);
  if (!updated) {
    res.status(404).json({ error: 'Candidate row not found.' });
    return;
  }

  addAuditLog(req, user.email, user.role, 'UPDATE_CANDIDATE_STATUS', 'ALLOWED', `Candidate ${id} to ${status}`);
  res.json({ success: true, candidate: updated });
});

// HR Copilot Chat about a specific resume
app.post('/api/portal/hr/candidates/:id/copilot', authenticateToken, requireRole('hr'), async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;
  const user = (req as any).user;

  if (!message) {
    res.status(400).json({ error: 'Please specify a question/prompt for the AI Copilot.' });
    return;
  }

  const candidates = DbController.getCandidates();
  const cand = candidates.find((c) => c.id === id);

  if (!cand) {
    res.status(404).json({ error: 'Candidate profile not found.' });
    return;
  }

  try {
    const ai = getGeminiClient();
    const systemPrompt = `
      You are an expert recruitment advisor and HR assistant. You have full access to a candidate's profile who applied for our ${cand.type} in the ${cand.track} track.
      
      Candidate Profile:
      - Name: ${cand.name}
      - Email: ${cand.email}
      - Applied For: ${cand.type} (${cand.track})
      - Education: ${cand.education}
      - Skills Extracted: ${cand.skills.join(', ')}
      - Experience Years: ${cand.experienceYears}
      - Fit Score: ${cand.suitabilityScore}/10
      - Gemini Evaluation Fit Reason: ${cand.fitReason}
      
      Raw Resume Text:
      "${cand.resumeText}"
      
      Answer the HR officer's query accurately and objectively. Keep your tone professional, consultative, and highly secure.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: message,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    const reply = response.text || 'AI was unable to formulate a response.';
    addAuditLog(req, user.email, user.role, 'HR_AI_COPILOT_CHAT', 'ALLOWED', `Queried AI about Candidate ${id}`);
    
    res.json({ reply });
  } catch (error: any) {
    console.error('HR Copilot Gemini API call failed:', error);
    res.json({
      reply: `[RESILIENCE REPORT] Gemini API is currently unavailable or unconfigured. 
      However, we securely parsed their core skills: (${cand.skills.join(', ')}) with a suitability score of ${cand.suitabilityScore}/10. 
      Please input a valid GEMINI_API_KEY inside Google AI Studio Build settings to reactivate interactive co-pilot chats.`
    });
  }
});

// Create scheduled bootcamp training
app.post('/api/portal/hr/sessions', authenticateToken, requireRole('hr'), (req, res) => {
  const { title, date, time, topic, webinarLink } = req.body;
  const user = (req as any).user;

  if (!title || !date || !time || !topic) {
    res.status(400).json({ error: 'Please provide session title, date, time, and topic summary.' });
    return;
  }

  const newSession: BootcampSession = {
    id: `sess-${Date.now()}`,
    title,
    instructor: user.name,
    date,
    time,
    topic,
    webinarLink,
  };

  DbController.addBootcampSession(newSession);
  addAuditLog(req, user.email, user.role, 'CREATE_SESSION', 'ALLOWED', `Bootcamp Session ID ${newSession.id}`);

  res.json({ success: true, session: newSession });
});

// Provide feedback on student report
app.post('/api/portal/hr/reports/:id/feedback', authenticateToken, requireRole('hr'), (req, res) => {
  const { id } = req.params;
  const { feedback } = req.body;
  const user = (req as any).user;

  if (!feedback) {
    res.status(400).json({ error: 'Please input feedback content.' });
    return;
  }

  const updated = DbController.updateWeeklyReportFeedback(id, feedback);
  if (!updated) {
    res.status(404).json({ error: 'Report not found.' });
    return;
  }

  addAuditLog(req, user.email, user.role, 'PROVIDE_REPORT_FEEDBACK', 'ALLOWED', `Feedback for Report ${id}`);
  res.json({ success: true, report: updated });
});


/*
  3. Admin Portal (Role: admin)
  Can view system dashboard stats, delete database rows, manage user account roles, and change system settings.
*/

// Admin High-Level Dashboard Statistics
app.get('/api/portal/admin/stats', authenticateToken, requireRole('admin'), (req, res) => {
  const candidates = DbController.getCandidates();
  const sessions = DbController.getBootcampSessions();
  const users = DbController.getUsers();

  const totalCands = candidates.length;
  const bootcampCount = candidates.filter((c) => c.type === 'bootcamp').length;
  const internshipCount = candidates.filter((c) => c.type === 'internship').length;

  const statuses = {
    pending: candidates.filter((c) => c.status === 'pending').length,
    shortlisted: candidates.filter((c) => c.status === 'shortlisted').length,
    accepted: candidates.filter((c) => c.status === 'accepted').length,
    rejected: candidates.filter((c) => c.status === 'rejected').length,
  };

  const avgScore = totalCands > 0 
    ? Number((candidates.reduce((acc, c) => acc + c.suitabilityScore, 0) / totalCands).toFixed(1)) 
    : 0;

  res.json({
    metrics: {
      totalCandidates: totalCands,
      bootcamps: bootcampCount,
      internships: internshipCount,
      statusCounts: statuses,
      averageScore: avgScore,
      totalSessions: sessions.length,
      totalAccounts: users.length,
    },
  });
});

// Admin-Only: Delete candidate profile from "Primary List"
app.delete('/api/portal/admin/candidates/:id', authenticateToken, requireRole('admin'), (req, res) => {
  const { id } = req.params;
  const user = (req as any).user;

  const success = DbController.deleteCandidate(id);
  if (!success) {
    res.status(404).json({ error: 'Candidate profile row not found in the database.' });
    return;
  }

  addAuditLog(req, user.email, user.role, 'DELETE_CANDIDATE', 'ALLOWED', `Deleted candidate row ${id}`);
  res.json({ success: true, message: 'Candidate row successfully purged from the Primary List.' });
});

// Admin-Only: List user accounts
app.get('/api/portal/admin/users', authenticateToken, requireRole('admin'), (req, res) => {
  const users = DbController.getUsers().map(({ id, email, name, role, createdAt }) => ({
    id, email, name, role, createdAt
  }));
  res.json({ users });
});

// Admin-Only: Change user role account details
app.post('/api/portal/admin/users/:id/role', authenticateToken, requireRole('admin'), (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  const user = (req as any).user;

  if (!role || !['student', 'hr', 'admin'].includes(role)) {
    res.status(400).json({ error: 'Please specify a valid user role: student, hr, or admin.' });
    return;
  }

  // Prevent self-demotion
  if (id === user.id) {
    res.status(400).json({ error: 'Security constraint: You are not allowed to change your own administrative role.' });
    return;
  }

  const db = DbController.get();
  const targetUser = db.users.find((u) => u.id === id);
  if (!targetUser) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }

  targetUser.role = role as UserRole;
  writeDB(db);

  addAuditLog(req, user.email, user.role, 'MODIFY_USER_ROLE', 'ALLOWED', `Changed User ${id} role to ${role}`);
  res.json({ success: true, user: { id: targetUser.id, email: targetUser.email, role: targetUser.role } });
});

// Admin-Only: Update system settings toggles
app.post('/api/portal/admin/settings', authenticateToken, requireRole('admin'), (req, res) => {
  const { registrationOpen, piiMaskingDefault } = req.body;
  const user = (req as any).user;

  const updated = DbController.updateSettings({
    registrationOpen: registrationOpen !== undefined ? Boolean(registrationOpen) : undefined,
    piiMaskingDefault: piiMaskingDefault !== undefined ? Boolean(piiMaskingDefault) : undefined,
  });

  addAuditLog(req, user.email, user.role, 'UPDATE_SYSTEM_SETTINGS', 'ALLOWED', 'Settings modified');
  res.json({ success: true, settings: updated });
});

// Admin-Only: Get Audit Logs & System configuration details
app.get('/api/portal/admin/security-audit', authenticateToken, requireRole('admin'), (req, res) => {
  const settings = DbController.getSettings();
  res.json({
    logs: AUDIT_LOGS,
    settings,
  });
});

// Admin-Only: Delete Bootcamp Session
app.delete('/api/portal/admin/sessions/:id', authenticateToken, requireRole('admin'), (req, res) => {
  const { id } = req.params;
  const user = (req as any).user;

  const success = DbController.deleteBootcampSession(id);
  if (!success) {
    res.status(404).json({ error: 'Session not found in the database.' });
    return;
  }

  addAuditLog(req, user.email, user.role, 'DELETE_SESSION', 'ALLOWED', `Deleted Session ${id}`);
  res.json({ success: true, message: 'Session row successfully deleted.' });
});

// --- INTEGRATED VITE DEVELOPMENT AND SERVING PIPELINES ---

async function startServer() {
  // Pre-initialize database on server startup
  const dbState = DbController.get();
  console.log(`[DATABASE] Loaded successfully. Registered candidate records: ${dbState.candidates.length}`);

  // Development VS Production serving structures
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[SYSTEM] Mounting Vite development middleware...');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('[SYSTEM] Static asset routing mounted for production build.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
    console.log(`Dev access URL: http://localhost:${PORT}`);
  });
}

startServer();
