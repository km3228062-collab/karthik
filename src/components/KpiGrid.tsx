import { NavSection } from '../types/ems';

interface KpiGridProps {
  totalStudents: number;
  approvedStudents: number;
  pendingRequests: number;
  rejectedStudents: number;
  onNavigate: (section: NavSection) => void;
}

export function KpiGrid({
  totalStudents,
  approvedStudents,
  pendingRequests,
  rejectedStudents,
  onNavigate,
}: KpiGridProps) {
  const cards: {
    id: string;
    label: string;
    value: number;
    icon: string;
    iconClass: string;
    target: NavSection;
  }[] = [
    {
      id: 'kpi-total',
      label: 'Total Students',
      value: totalStudents,
      icon: 'groups',
      iconClass: 'text-light-primary',
      target: 'students',
    },
    {
      id: 'kpi-approved',
      label: 'Approved Students',
      value: approvedStudents,
      icon: 'verified',
      iconClass: 'text-success',
      target: 'students',
    },
    {
      id: 'kpi-pending',
      label: 'Pending Login Requests',
      value: pendingRequests,
      icon: 'pending_actions',
      iconClass: 'text-warning',
      target: 'requests',
    },
    {
      id: 'kpi-rejected',
      label: 'Rejected Students',
      value: rejectedStudents,
      icon: 'person_off',
      iconClass: 'text-light-error',
      target: 'requests',
    },
  ];

  return (
    <section
      aria-label="Student statistics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
    >
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          onClick={() => onNavigate(card.target)}
          className="h-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <div className="flex items-center justify-between gap-2 w-full">
            <h2 className="font-body text-label-md text-light-on-surface-variant">
              {card.label}
            </h2>
            <span
              className={`material-symbols-outlined text-headline-sm ${card.iconClass}`}
              aria-hidden="true"
            >
              {card.icon}
            </span>
          </div>
          <p
            id={card.id}
            className="font-headline text-headline-lg text-light-on-surface tabular-nums"
          >
            {card.value.toLocaleString()}
          </p>
        </button>
      ))}
    </section>
  );
}
