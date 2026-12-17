import { NavSection } from '../types/ems';

interface SidebarProps {
  activeSection: NavSection;
  pendingCount: number;
  onSelectSection: (section: NavSection) => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'requests', label: 'Login Requests', icon: 'how_to_reg' },
  { id: 'students', label: 'Manage Students', icon: 'groups' },
  { id: 'results', label: 'Semester Results', icon: 'assignment' },
];

export function Sidebar({
  activeSection,
  pendingCount,
  onSelectSection,
  onLogout,
}: SidebarProps) {
  return (
    <aside
      id="admin-sidebar"
      className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant min-h-screen sticky top-0 h-screen"
    >
      <div className="p-gutter-lg border-b border-light-outline-variant flex items-center gap-3">
        <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            school
          </span>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-headline text-title-md text-light-on-surface truncate">
            EMS Portal
          </span>
          <span className="font-body text-label-sm text-light-on-surface-variant truncate">
            Admin Console
          </span>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 p-gutter-md flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded font-body text-label-lg text-left transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                isActive
                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'requests' && pendingCount > 0 && (
                <span
                  aria-label={`${pendingCount} pending requests`}
                  className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-warning-container text-on-warning-container font-body text-label-sm tabular-nums shrink-0"
                >
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-body text-label-md shrink-0">
            DR
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-light-on-surface truncate">
              Dr. R. Sharma
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant truncate">
              Exam Controller
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Logout"
          title="Sign out"
          className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change shrink-0 focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
        </button>
      </div>
    </aside>
  );
}
