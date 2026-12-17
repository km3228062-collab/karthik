import { NavSection } from '../types/ems';

interface HeaderProps {
  activeSection: NavSection;
  pendingCount: number;
  mobileNavOpen: boolean;
  onToggleMobileNav: () => void;
  onSelectSection: (section: NavSection) => void;
  onOpenUploadResult: () => void;
  onOpenAddStudent: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Admin Dashboard',
  requests: 'Login & Registration Requests',
  students: 'Manage Students',
  results: 'Semester Results',
};

const MOBILE_NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'requests', label: 'Login Requests' },
  { id: 'students', label: 'Manage Students' },
  { id: 'results', label: 'Semester Results' },
];

export function Header({
  activeSection,
  pendingCount,
  mobileNavOpen,
  onToggleMobileNav,
  onSelectSection,
  onOpenUploadResult,
  onOpenAddStudent,
}: HeaderProps) {
  return (
    <>
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md md:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm sticky top-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileNav}
            aria-label="Toggle navigation"
            aria-expanded={mobileNavOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface shrink-0 hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {mobileNavOpen ? 'close' : 'menu'}
            </span>
          </button>
          <div className="min-w-0">
            <h1 className="font-headline text-headline-sm md:text-headline-md text-light-on-surface truncate">
              {SECTION_LABELS[activeSection]}
            </h1>
            <p className="font-body text-label-md text-light-on-surface-variant hidden sm:block truncate">
              EMS – Examination Management System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onOpenUploadResult}
            className="inline-flex items-center justify-center gap-gutter-sm px-3 sm:px-gutter-md py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-body text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              upload_file
            </span>
            <span className="hidden sm:inline">Upload Results</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 sm:gap-gutter-sm px-3 sm:px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person_add
            </span>
            <span>Add Student</span>
          </button>
        </div>
      </header>

      {mobileNavOpen && (
        <div
          id="mobile-nav"
          className="lg:hidden bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md py-gutter-sm flex flex-wrap gap-2"
        >
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-body text-label-md transition-colors duration-state-change whitespace-nowrap ${
                  isActive
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'requests' && pendingCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-warning-container text-on-warning-container text-[11px] tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
