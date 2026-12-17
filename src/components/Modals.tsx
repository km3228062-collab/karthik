import React, { useEffect, useState } from 'react';
import { COURSE_OPTIONS, SEMESTER_OPTIONS } from '../data/seedData';
import { SemesterResult, Student, SubjectMark } from '../types/ems';

interface StudentFormModalProps {
  open: boolean;
  editingStudent: Student | null;
  existingUsns: string[];
  onClose: () => void;
  onSave: (data: {
    name: string;
    usn: string;
    email: string;
    course: string;
    semester: string;
  }) => void;
}

export function StudentFormModal({
  open,
  editingStudent,
  existingUsns,
  onClose,
  onSave,
}: StudentFormModalProps) {
  const [name, setName] = useState('');
  const [usn, setUsn] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('B.E. CSE');
  const [semester, setSemester] = useState('Sem 5');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      if (editingStudent) {
        setName(editingStudent.name);
        setUsn(editingStudent.usn);
        setEmail(editingStudent.email);
        setCourse(editingStudent.course);
        setSemester(editingStudent.semester);
      } else {
        setName('');
        setUsn('');
        setEmail('');
        setCourse('B.E. CSE');
        setSemester('Sem 5');
      }
      setError('');
    }
  }, [open, editingStudent]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanUsn = usn.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanUsn || !cleanEmail) {
      setError('Please complete all required student fields.');
      return;
    }

    const isDuplicate = existingUsns.some(
      (existing) =>
        existing.toUpperCase() === cleanUsn &&
        (!editingStudent || editingStudent.usn.toUpperCase() !== cleanUsn)
    );
    if (isDuplicate) {
      setError(`USN ${cleanUsn} is already registered in the directory.`);
      return;
    }

    onSave({
      name: cleanName,
      usn: cleanUsn,
      email: cleanEmail,
      course,
      semester,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h3 id="student-modal-title" className="font-headline text-headline-sm text-light-on-surface">
            {editingStudent ? 'Edit Student Record' : 'Add New Student'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {error && (
            <p
              role="alert"
              className="px-3 py-2 rounded bg-light-error-container text-light-on-error-container font-body text-label-md"
            >
              {error}
            </p>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">Student Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">
              USN / Register Number
            </span>
            <input
              type="text"
              required
              value={usn}
              onChange={(e) => setUsn(e.target.value.toUpperCase())}
              placeholder="1MS23CS102"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">Email ID</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@rit.edu"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md focus:outline-2 focus:outline-light-primary"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md text-light-on-surface">Course</span>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {COURSE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md text-light-on-surface">Semester</span>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md focus:outline-2 focus:outline-light-primary"
              >
                {['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'].map(
                  (sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  )
                )}
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              {editingStudent ? 'Save Changes' : 'Save Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface UploadResultModalProps {
  open: boolean;
  students: Student[];
  initialUsn?: string;
  onClose: () => void;
  onPublish: (data: {
    usn: string;
    semester: string;
    subjects: SubjectMark[];
  }) => void;
}

export function UploadResultModal({
  open,
  students,
  initialUsn = '',
  onClose,
  onPublish,
}: UploadResultModalProps) {
  const [usn, setUsn] = useState('');
  const [semester, setSemester] = useState('Semester 5');
  const [subjects, setSubjects] = useState<{ code: string; marks: string }[]>([
    { code: '', marks: '' },
  ]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setUsn(initialUsn);
      setSemester('Semester 5');
      setSubjects([{ code: '', marks: '' }]);
      setError('');
    }
  }, [open, initialUsn]);

  if (!open) return null;

  const parsedSubjects: SubjectMark[] = subjects
    .filter((s) => s.code.trim() !== '' && s.marks !== '')
    .map((s) => ({
      code: s.code.trim().toUpperCase(),
      marks: Number(s.marks),
    }));

  const previewPercentage =
    parsedSubjects.length > 0
      ? parsedSubjects.reduce((sum, s) => sum + s.marks, 0) / parsedSubjects.length
      : null;

  const previewOutcome =
    previewPercentage !== null &&
    previewPercentage >= 40 &&
    parsedSubjects.every((s) => s.marks >= 35)
      ? 'Pass'
      : 'Fail';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsn = usn.trim().toUpperCase();
    if (!cleanUsn) {
      setError('Please enter a valid USN / Register Number.');
      return;
    }
    if (parsedSubjects.length === 0) {
      setError('Add at least one subject code and marks.');
      return;
    }
    if (parsedSubjects.some((s) => Number.isNaN(s.marks) || s.marks < 0 || s.marks > 100)) {
      setError('Marks must be between 0 and 100.');
      return;
    }
    onPublish({
      usn: cleanUsn,
      semester,
      subjects: parsedSubjects,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-result-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3
            id="upload-result-modal-title"
            className="font-headline text-headline-sm text-light-on-surface"
          >
            Upload Examination Result
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {error && (
            <p
              role="alert"
              className="px-3 py-2 rounded bg-light-error-container text-light-on-error-container font-body text-label-md"
            >
              {error}
            </p>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">
              USN / Register Number
            </span>
            <input
              type="text"
              required
              list="student-usn-options"
              value={usn}
              onChange={(e) => setUsn(e.target.value.toUpperCase())}
              placeholder="1MS23CS042"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md focus:outline-2 focus:outline-light-primary"
            />
            <datalist id="student-usn-options">
              {students.map((s) => (
                <option key={s.id} value={s.usn}>
                  {s.name} ({s.course})
                </option>
              ))}
            </datalist>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">Semester</span>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md focus:outline-2 focus:outline-light-primary"
            >
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-body text-label-md text-light-on-surface">
                Subject Code &amp; Marks (out of 100)
              </span>
              <button
                type="button"
                onClick={() => setSubjects((prev) => [...prev, { code: '', marks: '' }])}
                className="font-body text-label-sm text-light-primary hover:underline"
              >
                + Add Subject
              </button>
            </div>

            {subjects.map((row, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                <input
                  type="text"
                  required
                  value={row.code}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, code: e.target.value.toUpperCase() } : item
                      )
                    )
                  }
                  placeholder={`CS50${idx + 1}`}
                  aria-label={`Subject ${idx + 1} code`}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md focus:outline-2 focus:outline-light-primary"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={row.marks}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, marks: e.target.value } : item))
                    )
                  }
                  placeholder="92"
                  aria-label={`Subject ${idx + 1} marks`}
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md tabular-nums focus:outline-2 focus:outline-light-primary"
                />
                {subjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSubjects((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Remove subject ${idx + 1}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </div>
            ))}
          </div>

          {previewPercentage !== null && (
            <div className="px-3 py-2.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between">
              <span className="font-body text-label-md text-light-on-surface-variant">
                Calculated Aggregate
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {previewPercentage.toFixed(2)}%
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full font-body text-label-sm ${
                    previewOutcome === 'Pass'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {previewOutcome}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              Publish Result
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface DeleteConfirmModalProps {
  student: Student | null;
  onClose: () => void;
  onConfirm: (student: Student) => void;
}

export function DeleteConfirmModal({ student, onClose, onConfirm }: DeleteConfirmModalProps) {
  if (!student) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-student-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-sm p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h3 id="delete-student-title" className="font-headline text-headline-sm text-light-on-surface">
            Remove Student
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant">
          Remove <span className="font-semibold text-light-on-surface">{student.name}</span> (
          <span className="font-mono text-mono-sm text-light-on-surface">{student.usn}</span>) from
          the student directory? This action cannot be undone.
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-body text-label-lg hover:bg-light-surface-container-low"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(student)}
            className="px-4 py-2 rounded bg-light-error text-light-on-error font-body text-label-lg hover:opacity-90"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

interface ResultDetailModalProps {
  result: SemesterResult | null;
  onClose: () => void;
  onDeleteResult: (id: string) => void;
}

export function ResultDetailModal({ result, onClose, onDeleteResult }: ResultDetailModalProps) {
  if (!result) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div>
            <h3
              id="result-detail-title"
              className="font-headline text-headline-sm text-light-on-surface"
            >
              Examination Marksheet
            </h3>
            <p className="font-body text-label-md text-light-on-surface-variant">
              <span className="font-mono">{result.usn}</span>
              {result.studentName ? ` · ${result.studentName}` : ''} · {result.semester}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="border border-light-outline-variant rounded overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-3 py-2 font-body text-label-md text-light-on-surface-variant">
                  Subject Code
                </th>
                <th className="px-3 py-2 font-body text-label-md text-light-on-surface-variant text-right">
                  Marks (/100)
                </th>
                <th className="px-3 py-2 font-body text-label-md text-light-on-surface-variant text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {result.subjects.map((sub, idx) => (
                <tr key={`${sub.code}-${idx}`}>
                  <td className="px-3 py-2 font-mono text-mono-md text-light-on-surface">
                    {sub.code}
                  </td>
                  <td className="px-3 py-2 font-body text-body-md text-light-on-surface text-right tabular-nums">
                    {sub.marks}
                  </td>
                  <td className="px-3 py-2 text-right font-body text-label-sm">
                    <span className={sub.marks >= 35 ? 'text-success' : 'text-light-error'}>
                      {sub.marks >= 35 ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-3 py-2.5 rounded bg-light-surface-container-low border border-light-outline-variant">
          <span className="font-body text-label-lg text-light-on-surface">Overall Aggregate</span>
          <div className="flex items-center gap-2.5">
            <span className="font-headline text-title-md text-light-on-surface tabular-nums">
              {result.percentage.toFixed(2)}%
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-label-sm ${
                result.outcome === 'Pass'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              {result.outcome}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => onDeleteResult(result.id)}
            className="px-3 py-2 rounded text-light-error hover:bg-light-error-container hover:text-light-on-error-container font-body text-label-md transition-colors duration-state-change"
          >
            Withdraw Result
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
