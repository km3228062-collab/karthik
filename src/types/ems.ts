export type NavSection = 'overview' | 'requests' | 'students' | 'results';

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface LoginRequest {
  id: string;
  name: string;
  usn: string;
  email: string;
  course: string;
  semester: string;
  status: RequestStatus;
  requestedAt: string;
}

export interface Student {
  id: string;
  name: string;
  usn: string;
  email: string;
  course: string;
  semester: string;
  createdAt: string;
}

export interface SubjectMark {
  code: string;
  marks: number;
}

export interface SemesterResult {
  id: string;
  usn: string;
  studentName?: string;
  semester: string;
  subjects: SubjectMark[];
  percentage: number;
  outcome: 'Pass' | 'Fail';
  publishedAt: string;
}

export interface EmsStore {
  requests: LoginRequest[];
  students: Student[];
  results: SemesterResult[];
}
