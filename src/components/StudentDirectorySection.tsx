import { useMemo, useState } from 'react';
import { COURSE_OPTIONS } from '../data/seedData';
import { Student } from '../types/ems';

interface StudentDirectorySectionProps {
  students: Student[];
  compact?: boolean;
  onAddStudent: () => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (student: Student) => void;
  onUploadForStudent?: (student: Student) => void;
  onViewAll?: () => void;
}

export function StudentDirectorySection({
  students,
  compact = false,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onUploadForStudent,
  onViewAll,
}: StudentDirectorySectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');

  const filteredStudents = useMemo(() => {
    if (compact) {
      return students.slice(0, 4);
    }
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesCourse = courseFilter === 'all' || s.course === courseFilter;
      if (!matchesCourse) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.usn.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [compact, students, searchQuery, courseFilter]);

  return (
    <section
      id="sec-students"
      className={`${compact ? 'xl:col-span-6' : ''} flex flex-col gap-gutter-sm`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Student Directory
          </h2>
          {compact && onViewAll && students.length > 4 && (
            <button
              type="button"
              onClick={onViewAll}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary hover:underline whitespace-nowrap"
            >
              View all ({students.length})
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onAddStudent}
          className="font-body text-label-md text-light-primary hover:underline whitespace-nowrap"
        >
          + Add Student
        </button>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <span
              className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student name or USN..."
              aria-label="Search student directory"
              className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md placeholder:text-light-outline focus:outline-2 focus:outline-light-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="course-filter" className="font-body text-label-md text-light-on-surface-variant">
              Branch:
            </label>
            <select
              id="course-filter"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md focus:outline-2 focus:outline-light-primary"
            >
              <option value="all">All Branches</option>
              {COURSE_OPTIONS.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
              >
                Student
              </th>
              {!compact && (
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
                >
                  Email ID
                </th>
              )}
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
              >
                Course / Sem
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant text-right whitespace-nowrap"
              >
                Manage
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={compact ? 3 : 4} className="px-gutter-md py-8 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      No students found matching your filter.
                    </p>
                    <button
                      type="button"
                      onClick={onAddStudent}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                    >
                      Add First Student
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-light-surface-container-low/50 transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-3">
                    <div className="flex flex-col">
                      <span className="font-body text-body-md text-light-on-surface whitespace-nowrap">
                        {student.name}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                        {student.usn}
                      </span>
                    </div>
                  </td>
                  {!compact && (
                    <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                      {student.email}
                    </td>
                  )}
                  <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                    {student.course} · {student.semester}
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {!compact && onUploadForStudent && (
                        <button
                          type="button"
                          onClick={() => onUploadForStudent(student)}
                          aria-label={`Upload marks for ${student.name}`}
                          title="Upload Marks"
                          className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            upload_file
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditStudent(student)}
                        aria-label={`Edit ${student.name}`}
                        title="Edit student"
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary transition-colors duration-state-change"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          edit
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStudent(student)}
                        aria-label={`Delete ${student.name}`}
                        title="Delete student"
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
