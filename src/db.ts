import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Candidate, BootcampSession, WeeklyReport } from './types.js';

const DB_FILE = path.join(process.cwd(), 'database.json');

// Interface for DB Structure
interface DatabaseSchema {
  users: Array<User & { passwordHash: string; salt: string }>;
  candidates: Candidate[];
  bootcamp_sessions: BootcampSession[];
  weekly_reports: WeeklyReport[];
  settings: {
    registrationOpen: boolean;
    piiMaskingDefault: boolean;
    encryptionStatus: string;
  };
}

// Helpers for Crypto Security
export function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// Get standard seed data
function getSeedData(): DatabaseSchema {
  const adminSalt = generateSalt();
  const hrSalt = generateSalt();
  const studentSalt = generateSalt();

  return {
    users: [
      {
        id: 'user-admin-01',
        email: 'admin@internship.com',
        name: 'Alex Rivera (Director)',
        role: 'admin',
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword('admin123', adminSalt),
        salt: adminSalt,
      },
      {
        id: 'user-hr-01',
        email: 'hr@internship.com',
        name: 'Sarah Chen (Talent Lead)',
        role: 'hr',
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword('hr123', hrSalt),
        salt: hrSalt,
      },
      {
        id: 'user-student-01',
        email: 'student@internship.com',
        name: 'Jordan Miller',
        role: 'student',
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword('student123', studentSalt),
        salt: studentSalt,
      }
    ],
    candidates: [
      {
        id: 'cand-01',
        name: 'Jordan Miller',
        email: 'student@internship.com',
        type: 'internship',
        track: 'Fullstack Development',
        resumeText: 'Jordan Miller - Fullstack Software Developer in training. B.S. in Computer Science (Graduating 2027). Key projects: Built a real-time chat application using React, Express, and WebSocket. Proficient in Node.js, TypeScript, React, Tailwind CSS, and Git. GPA: 3.8/4.0.',
        coverLetter: 'I am highly passionate about fullstack engineering and would love to join your internship program.',
        status: 'accepted',
        createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
        skills: ['React', 'TypeScript', 'Node.js', 'Express', 'WebSocket', 'Tailwind CSS', 'Git'],
        education: 'B.S. in Computer Science (Expected 2027)',
        experienceYears: 1,
        experienceSummary: 'Built multiple fullstack client-side and server-side web applications.',
        primaryLanguages: ['TypeScript', 'JavaScript'],
        strengths: [
          'Strong academic record with 3.8 GPA',
          'Completed high-quality real-time communications project',
          'Excellent understanding of full-stack TypeScript ecosystem'
        ],
        suggestedRole: 'Fullstack Software Engineer',
        suitabilityScore: 9,
        fitReason: 'Outstanding candidate with practical project experience in WebSocket and Express, perfectly aligning with SaaS engineering teams.'
      },
      {
        id: 'cand-02',
        name: 'Priya Patel',
        email: 'priya.patel@engineering.edu',
        type: 'bootcamp',
        track: 'Frontend Engineering',
        resumeText: 'Priya Patel. self-taught frontend developer and UI enthusiast. Languages: Javascript, HTML, CSS. Frameworks: React, Vue, Tailwind CSS. Experience: 6 months of freelancing, designing landing pages and single page apps for local businesses. Looking for an immersive bootcamp to learn TypeScript and cloud infrastructure.',
        coverLetter: 'I want to level up my development skills and transition into a corporate team role.',
        status: 'shortlisted',
        createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        skills: ['React', 'Vue', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'UI/UX Design'],
        education: 'Self-Taught & Freelancing background',
        experienceYears: 0.5,
        experienceSummary: '6 months of freelance web design and front-end interface development.',
        primaryLanguages: ['JavaScript', 'HTML', 'CSS'],
        strengths: [
          'Practical freelance customer experience',
          'Highly motivated self-taught developer',
          'Aesthetic UI focus and Tailwind proficiency'
        ],
        suggestedRole: 'Frontend Developer',
        suitabilityScore: 7,
        fitReason: 'Solid entry-level candidate with genuine interest in CSS and React. A perfect fit for the frontend intensive bootcamp track.'
      },
      {
        id: 'cand-03',
        name: 'Marcus Vance',
        email: 'marcus.vance@cloudtech.org',
        type: 'internship',
        track: 'Cloud & DevOps Operations',
        resumeText: 'Marcus Vance. Senior Cloud enthusiast, Python programmer. Experience with AWS (EC2, S3, RDS), Docker, GitHub Actions, Linux administration, and Python scripting. Certified Cloud Practitioner. Built containerized deployment pipeline for a school lab project.',
        coverLetter: 'I specialize in automations and infrastructure pipelines.',
        status: 'pending',
        createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
        skills: ['AWS', 'Docker', 'GitHub Actions', 'Linux', 'Python', 'Bash Scripting', 'CI/CD'],
        education: 'B.S. in Cloud Security Operations',
        experienceYears: 1.5,
        experienceSummary: 'System administration work with container pipelines and deployment automations.',
        primaryLanguages: ['Python', 'Bash'],
        strengths: [
          'Possesses industry-recognized cloud certificate (AWS CCP)',
          'Solid understanding of containerization and GitHub Actions pipelines',
          'Strong scripting abilities'
        ],
        suggestedRole: 'Cloud DevOps Associate',
        suitabilityScore: 8,
        fitReason: 'Strong systems background with Docker and AWS EC2 knowledge. Well-suited for CI/CD pipeline automation teams.'
      }
    ],
    bootcamp_sessions: [
      {
        id: 'sess-01',
        title: 'Fullstack TypeScript Fundamentals',
        instructor: 'Sarah Chen (Talent Lead)',
        date: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().split('T')[0],
        time: '14:00 - 15:30 UTC',
        topic: 'Diving deep into TypeScript strict types, generic boundaries, interfaces, and structural sharing with Express backends.',
        webinarLink: 'https://webinar.zoom.us/j/internship-typescript-01'
      },
      {
        id: 'sess-02',
        title: 'Secure Cloud Containerization & Deployment',
        instructor: 'Alex Rivera (Director)',
        date: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0],
        time: '10:00 - 11:30 UTC',
        topic: 'Best practices for writing safe, modular Dockerfiles, multi-stage building, environment variable sanitization, and scaling in containers.',
        webinarLink: 'https://webinar.zoom.us/j/internship-devops-02'
      }
    ],
    weekly_reports: [
      {
        id: 'rep-01',
        studentId: 'user-student-01',
        studentName: 'Jordan Miller',
        weekNumber: 1,
        content: 'During Week 1, I integrated the React client architecture and analyzed the API payload schemas. I worked alongside HR and setup session security protocols for standard student routing. I also read the Gemini instructions to handle resume structures.',
        submittedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        feedback: 'Excellent progress! Your understanding of the authentication flow is accurate. Keep focus on the security models next week.'
      }
    ],
    settings: {
      registrationOpen: true,
      piiMaskingDefault: false,
      encryptionStatus: 'AES-256 Enabled for DB storage layers',
    }
  };
}

// Low-level database initialization
export function initDB(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const data = getSeedData();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
      return data;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading/initializing database file:', error);
    const fallback = getSeedData();
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to write database file fallback:', e);
    }
    return fallback;
  }
}

// Atomic Database Write
export function writeDB(data: DatabaseSchema): void {
  try {
    // Write to a temporary file first, then rename it, to prevent data corruption.
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (error) {
    console.error('Failed writing to database file:', error);
  }
}

// Main database accessor class
export class DbController {
  static get(): DatabaseSchema {
    return initDB();
  }

  static getUsers() {
    return this.get().users;
  }

  static getCandidates() {
    return this.get().candidates;
  }

  static getBootcampSessions() {
    return this.get().bootcamp_sessions;
  }

  static getWeeklyReports() {
    return this.get().weekly_reports;
  }

  static getSettings() {
    return this.get().settings;
  }

  static addUser(user: DatabaseSchema['users'][0]) {
    const db = this.get();
    db.users.push(user);
    writeDB(db);
    return user;
  }

  static addCandidate(candidate: Candidate) {
    const db = this.get();
    db.candidates.push(candidate);
    writeDB(db);
    return candidate;
  }

  static updateCandidateStatus(id: string, status: Candidate['status']) {
    const db = this.get();
    const cand = db.candidates.find(c => c.id === id);
    if (cand) {
      cand.status = status;
      writeDB(db);
    }
    return cand;
  }

  static deleteCandidate(id: string) {
    const db = this.get();
    const originalLen = db.candidates.length;
    db.candidates = db.candidates.filter(c => c.id !== id);
    if (db.candidates.length !== originalLen) {
      writeDB(db);
      return true;
    }
    return false;
  }

  static addBootcampSession(session: BootcampSession) {
    const db = this.get();
    db.bootcamp_sessions.push(session);
    writeDB(db);
    return session;
  }

  static deleteBootcampSession(id: string) {
    const db = this.get();
    const originalLen = db.bootcamp_sessions.length;
    db.bootcamp_sessions = db.bootcamp_sessions.filter(s => s.id !== id);
    if (db.bootcamp_sessions.length !== originalLen) {
      writeDB(db);
      return true;
    }
    return false;
  }

  static addWeeklyReport(report: WeeklyReport) {
    const db = this.get();
    db.weekly_reports.push(report);
    writeDB(db);
    return report;
  }

  static updateWeeklyReportFeedback(id: string, feedback: string) {
    const db = this.get();
    const rep = db.weekly_reports.find(r => r.id === id);
    if (rep) {
      rep.feedback = feedback;
      writeDB(db);
    }
    return rep;
  }

  static updateSettings(settings: Partial<DatabaseSchema['settings']>) {
    const db = this.get();
    db.settings = { ...db.settings, ...settings };
    writeDB(db);
    return db.settings;
  }
}
