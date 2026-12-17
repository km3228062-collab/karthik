import { useMemo, useState } from 'react';
import { SEMESTER_OPTIONS } from '../data/seedData';
import { SemesterResult } from '../types/ems';

interface SemesterResultsSectionProps {
  results: SemesterResult[];
  compact?: boolean;
  onUploadResult: () => void;
  onSelectResult: (result: SemesterResult) => void;
  onViewAll?: () => void;
}

export function SemesterResultsSection({
  results,
  compact = false,
  onUploadResult,
  onSelectResult,
  onViewAll,
}: SemesterResultsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | 'Pass' | 'Fail'>('all');

  const filteredResults = useMemo(() => {
    if (compact) {
      return results.slice(0, 4);
    }
    const q = searchQuery.trim().toLowerCase();
    return results.filter((res) => {
      const matchesSem = semesterFilter === 'all' || res.semester === semesterFilter;
      const matchesOutcome = outcomeFilter === 'all' || res.outcome === outcomeFilter;
      if (!matchesSem || !matchesOutcome) return false;
      if (!q) return true;
      return (
        res.usn.toLowerCase().includes(q) ||
        (res.studentName && res.studentName.toLowerCase().includes(q)) ||
        res.subjects.some((s) => s.code.toLowerCase().includes(q))
      );
    });
  }, [compact, results, searchQuery, semesterFilter, outcomeFilter]);

  return (
    <section
      id="sec-results"
      className={`${compact ? 'xl:col-span-6' : ''} flex flex-col gap-gutter-sm`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Semester Examination Results
          </h2>
          {compact && onViewAll && results.length > 4 && (
            <button
              type="button"
              onClick={onViewAll}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-primary hover:underline whitespace-nowrap"
            >
              View all ({results.length})
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onUploadResult}
          className="font-body text-label-md text-light-primary hover:underline whitespace-nowrap"
        >
          Upload Marks
        </button>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container-low border border-light-outline-variant rounded">
              {(['all', 'Pass', 'Fail'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setOutcomeFilter(tab)}
                  className={`px-3 py-1.5 rounded-sm font-body text-label-md transition-colors duration-state-change whitespace-nowrap ${
                    outcomeFilter === tab
                      ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab === 'all' ? 'All Results' : tab}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by semester"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md focus:outline-2 focus:outline-light-primary"
            >
              <option value="all">All Semesters</option>
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
          </div>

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
              placeholder="Search USN, student, or code..."
              aria-label="Search examination results"
              className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-body-md placeholder:text-light-outline focus:outline-2 focus:outline-light-primary"
            />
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
                USN
              </th>
              {!compact && (
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
                >
                  Student
                </th>
              )}
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
              >
                Semester
              </th>
              {!compact && (
                <th
                  scope="col"
                  className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
                >
                  Subjects
                </th>
              )}
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant text-right whitespace-nowrap"
              >
                Percentage
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
              >
                Result
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {filteredResults.length === 0 ? (
              <tr>
                <td colSpan={compact ? 4 : 6} className="px-gutter-md py-8 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      No semester results match your criteria.
                    </p>
                    <button
                      type="button"
                      onClick={onUploadResult}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                    >
                      Publish First Result
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredResults.map((res) => (
                <tr
                  key={res.id}
                  onClick={() => onSelectResult(res)}
                  className="cursor-pointer hover:bg-light-surface-container-low/70 transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-light-on-surface whitespace-nowrap">
                    {res.usn}
                  </td>
                  {!compact && (
                    <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface whitespace-nowrap">
                      {res.studentName || '—'}
                    </td>
                  )}
                  <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                    {res.semester}
                  </td>
                  {!compact && (
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                      {res.subjects.map((s) => `${s.code}: ${s.marks}`).join(' · ')}
                    </td>
                  )}
                  <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface text-right tabular-nums whitespace-nowrap">
                    {res.percentage.toFixed(2)}%
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    {res.outcome === 'Pass' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-body text-label-sm">
                        Pass
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-body text-label-sm">
                        Fail
                      </span>
                    )}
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
