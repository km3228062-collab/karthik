import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { KpiGrid } from './components/KpiGrid';
import { LoginRequestsSection } from './components/LoginRequestsSection';
import {
  DeleteConfirmModal,
  ResultDetailModal,
  StudentFormModal,
  UploadResultModal,
} from './components/Modals';
import { SemesterResultsSection } from './components/SemesterResultsSection';
import { Sidebar } from './components/Sidebar';
import { StudentDirectorySection } from './components/StudentDirectorySection';
import { INITIAL_EMS_DATA } from './data/seedData';
import { EmsStore, NavSection, RequestStatus, SemesterResult, Student, SubjectMark } from './types/ems';

const STORAGE_KEY = 'ems_admin_dashboard_v1';

function loadInitialStore(): EmsStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_EMS_DATA;
    const parsed = JSON.parse(raw) as Partial<EmsStore>;
    if (
      Array.isArray(parsed.requests) &&
      Array.isArray(parsed.students) &&
      Array.isArray(parsed.results)
    ) {
      return {
        requests: parsed.requests,
        students: parsed.students,
        results: parsed.results,
      };
    }
  } catch {
    // Fallback to initial seed data if storage is unavailable or corrupted
  }
  return INITIAL_EMS_DATA;
}

export default function App() {
  const [store, setStore] = useState<EmsStore>(() => loadInitialStore());
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);

  // Track requests processed during current Overview view so admin sees "Processed" state inline
  const [recentlyProcessedIds, setRecentlyProcessedIds] = useState<Record<string, RequestStatus>>(
    {}
  );

  // Modal states
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadInitialUsn, setUploadInitialUsn] = useState('');
  const [selectedResult, setSelectedResult] = useState<SemesterResult | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const stats = useMemo(() => {
    const pendingCount = store.requests.filter((r) => r.status === 'pending').length;
    const rejectedCount = store.requests.filter((r) => r.status === 'rejected').length;
    const approvedCount = store.students.length;
    const totalCount = approvedCount + pendingCount + rejectedCount;
    return {
      totalStudents: totalCount,
      approvedStudents: approvedCount,
      pendingRequests: pendingCount,
      rejectedStudents: rejectedCount,
    };
  }, [store.requests, store.students]);

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    setMobileNavOpen(false);
    if (section !== 'overview') {
      setRecentlyProcessedIds({});
    }
  };

  const handleResolveRequest = (id: string, outcome: 'approved' | 'rejected') => {
    const target = store.requests.find((r) => r.id === id);
    if (!target) return;

    setStore((prev) => {
      const updatedRequests = prev.requests.map((r) =>
        r.id === id ? { ...r, status: outcome } : r
      );

      let updatedStudents = prev.students;
      if (outcome === 'approved') {
        const alreadyExists = prev.students.some(
          (s) => s.usn.toUpperCase() === target.usn.toUpperCase()
        );
        if (!alreadyExists) {
          const newStudent: Student = {
            id: `stu-${Date.now()}`,
            name: target.name,
            usn: target.usn,
            email: target.email,
            course: target.course,
            semester: target.semester,
            createdAt: new Date().toISOString(),
          };
          updatedStudents = [newStudent, ...prev.students];
        }
      }

      return {
        ...prev,
        requests: updatedRequests,
        students: updatedStudents,
      };
    });

    setRecentlyProcessedIds((prev) => ({ ...prev, [id]: outcome }));
    setToastMessage(
      outcome === 'approved'
        ? `Approved ${target.name} (${target.usn}) and added to Student Directory.`
        : `Rejected login request for ${target.name} (${target.usn}).`
    );
  };

  const handleResetRequest = (id: string) => {
    const target = store.requests.find((r) => r.id === id);
    if (!target) return;

    setStore((prev) => ({
      ...prev,
      requests: prev.requests.map((r) => (r.id === id ? { ...r, status: 'pending' } : r)),
      students:
        target.status === 'approved'
          ? prev.students.filter((s) => s.usn.toUpperCase() !== target.usn.toUpperCase())
          : prev.students,
    }));

    setRecentlyProcessedIds((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setToastMessage(`Reopened request for ${target.name}.`);
  };

  const handleSaveStudent = (data: {
    name: string;
    usn: string;
    email: string;
    course: string;
    semester: string;
  }) => {
    if (editingStudent) {
      setStore((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === editingStudent.id ? { ...s, ...data } : s
        ),
        results: prev.results.map((res) =>
          res.usn.toUpperCase() === editingStudent.usn.toUpperCase()
            ? { ...res, usn: data.usn, studentName: data.name }
            : res
        ),
      }));
      setToastMessage(`Updated student record for ${data.name}.`);
    } else {
      const newStudent: Student = {
        id: `stu-${Date.now()}`,
        ...data,
        createdAt: new Date().toISOString(),
      };
      setStore((prev) => ({
        ...prev,
        students: [newStudent, ...prev.students],
      }));
      setToastMessage(`Added ${data.name} (${data.usn}) to Student Directory.`);
    }
    setStudentModalOpen(false);
    setEditingStudent(null);
  };

  const handleConfirmDeleteStudent = (student: Student) => {
    setStore((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== student.id),
    }));
    setStudentToDelete(null);
    setToastMessage(`Removed ${student.name} (${student.usn}) from Student Directory.`);
  };

  const handlePublishResult = (data: {
    usn: string;
    semester: string;
    subjects: SubjectMark[];
  }) => {
    const matchingStudent = store.students.find(
      (s) => s.usn.toUpperCase() === data.usn.toUpperCase()
    );
    const totalMarks = data.subjects.reduce((sum, s) => sum + s.marks, 0);
    const percentage = Number((totalMarks / data.subjects.length).toFixed(2));
    const outcome: 'Pass' | 'Fail' =
      percentage >= 40 && data.subjects.every((s) => s.marks >= 35) ? 'Pass' : 'Fail';

    setStore((prev) => {
      const existingIndex = prev.results.findIndex(
        (r) => r.usn.toUpperCase() === data.usn.toUpperCase() && r.semester === data.semester
      );

      const nextResult: SemesterResult = {
        id: existingIndex >= 0 ? prev.results[existingIndex].id : `res-${Date.now()}`,
        usn: data.usn,
        studentName: matchingStudent?.name,
        semester: data.semester,
        subjects: data.subjects,
        percentage,
        outcome,
        publishedAt: new Date().toISOString(),
      };

      const nextResults =
        existingIndex >= 0
          ? prev.results.map((r, i) => (i === existingIndex ? nextResult : r))
          : [nextResult, ...prev.results];

      return {
        ...prev,
        results: nextResults,
      };
    });

    setUploadModalOpen(false);
    setUploadInitialUsn('');
    setToastMessage(`Published ${data.semester} result for ${data.usn} (${percentage.toFixed(2)}% · ${outcome}).`);
  };

  const handleDeleteResult = (resultId: string) => {
    setStore((prev) => ({
      ...prev,
      results: prev.results.filter((r) => r.id !== resultId),
    }));
    setSelectedResult(null);
    setToastMessage('Examination result withdrawn.');
  };

  if (signedOut) {
    return (
      <div className="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-gutter-lg">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl max-w-md w-full flex flex-col items-center text-center gap-gutter-md">
          <div className="w-12 h-12 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              school
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              EMS Admin Console
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              You have signed out of Dr. R. Sharma&apos;s Exam Controller session.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSignedOut(false)}
            className="w-full px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            Sign In as Dr. R. Sharma
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background text-light-on-background font-body">
      <Sidebar
        activeSection={activeSection}
        pendingCount={stats.pendingRequests}
        onSelectSection={handleSelectSection}
        onLogout={() => setSignedOut(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeSection={activeSection}
          pendingCount={stats.pendingRequests}
          mobileNavOpen={mobileNavOpen}
          onToggleMobileNav={() => setMobileNavOpen((prev) => !prev)}
          onSelectSection={handleSelectSection}
          onOpenUploadResult={() => {
            setUploadInitialUsn('');
            setUploadModalOpen(true);
          }}
          onOpenAddStudent={() => {
            setEditingStudent(null);
            setStudentModalOpen(true);
          }}
        />

        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          {activeSection === 'overview' && (
            <>
              <KpiGrid
                totalStudents={stats.totalStudents}
                approvedStudents={stats.approvedStudents}
                pendingRequests={stats.pendingRequests}
                rejectedStudents={stats.rejectedStudents}
                onNavigate={handleSelectSection}
              />

              <LoginRequestsSection
                requests={store.requests}
                recentlyProcessedIds={recentlyProcessedIds}
                compact
                onResolveRequest={handleResolveRequest}
                onResetRequest={handleResetRequest}
                onViewAll={() => handleSelectSection('requests')}
              />

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
                <StudentDirectorySection
                  students={store.students}
                  compact
                  onAddStudent={() => {
                    setEditingStudent(null);
                    setStudentModalOpen(true);
                  }}
                  onEditStudent={(student) => {
                    setEditingStudent(student);
                    setStudentModalOpen(true);
                  }}
                  onDeleteStudent={(student) => setStudentToDelete(student)}
                  onViewAll={() => handleSelectSection('students')}
                />

                <SemesterResultsSection
                  results={store.results}
                  compact
                  onUploadResult={() => {
                    setUploadInitialUsn('');
                    setUploadModalOpen(true);
                  }}
                  onSelectResult={(result) => setSelectedResult(result)}
                  onViewAll={() => handleSelectSection('results')}
                />
              </div>
            </>
          )}

          {activeSection === 'requests' && (
            <LoginRequestsSection
              requests={store.requests}
              recentlyProcessedIds={recentlyProcessedIds}
              onResolveRequest={handleResolveRequest}
              onResetRequest={handleResetRequest}
            />
          )}

          {activeSection === 'students' && (
            <StudentDirectorySection
              students={store.students}
              onAddStudent={() => {
                setEditingStudent(null);
                setStudentModalOpen(true);
              }}
              onEditStudent={(student) => {
                setEditingStudent(student);
                setStudentModalOpen(true);
              }}
              onDeleteStudent={(student) => setStudentToDelete(student)}
              onUploadForStudent={(student) => {
                setUploadInitialUsn(student.usn);
                setUploadModalOpen(true);
              }}
            />
          )}

          {activeSection === 'results' && (
            <SemesterResultsSection
              results={store.results}
              onUploadResult={() => {
                setUploadInitialUsn('');
                setUploadModalOpen(true);
              }}
              onSelectResult={(result) => setSelectedResult(result)}
            />
          )}
        </main>
      </div>

      {/* Interactive Modals */}
      <StudentFormModal
        open={studentModalOpen}
        editingStudent={editingStudent}
        existingUsns={store.students.map((s) => s.usn)}
        onClose={() => {
          setStudentModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
      />

      <UploadResultModal
        open={uploadModalOpen}
        students={store.students}
        initialUsn={uploadInitialUsn}
        onClose={() => {
          setUploadModalOpen(false);
          setUploadInitialUsn('');
        }}
        onPublish={handlePublishResult}
      />

      <DeleteConfirmModal
        student={studentToDelete}
        onClose={() => setStudentToDelete(null)}
        onConfirm={handleConfirmDeleteStudent}
      />

      <ResultDetailModal
        result={selectedResult}
        onClose={() => setSelectedResult(null)}
        onDeleteResult={handleDeleteResult}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-4 py-3 rounded-md shadow-lg border border-light-outline-variant/20 flex items-center gap-3 max-w-md"
        >
          <span className="font-body text-label-md">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
