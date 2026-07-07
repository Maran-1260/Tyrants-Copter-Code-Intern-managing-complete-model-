/**
 * Types & Interfaces for the Internship and Bootcamp Management System
 */

export type UserRole = 'student' | 'hr' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  type: 'bootcamp' | 'internship';
  track: string;
  resumeText: string;
  coverLetter?: string;
  status: 'pending' | 'shortlisted' | 'accepted' | 'rejected';
  createdAt: string;
  // Extracted by Gemini API:
  skills: string[];
  education: string;
  experienceYears: number;
  experienceSummary: string;
  primaryLanguages: string[];
  strengths: string[];
  suggestedRole: string;
  suitabilityScore: number; // 1 to 10
  fitReason: string;
}

export interface BootcampSession {
  id: string;
  title: string;
  instructor: string;
  date: string;
  time: string;
  topic: string;
  webinarLink?: string;
}

export interface WeeklyReport {
  id: string;
  studentId: string;
  studentName: string;
  weekNumber: number;
  content: string;
  submittedAt: string;
  feedback?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}
