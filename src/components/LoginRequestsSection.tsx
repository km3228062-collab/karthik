import { useMemo, useState } from 'react';
import { LoginRequest, RequestStatus } from '../types/ems';

interface LoginRequestsSectionProps {
  requests: LoginRequest[];
  recentlyProcessedIds: Record<string, RequestStatus>;
  compact?: boolean;
  onResolveRequest: (id: string, outcome: 'approved' | 'rejected') => void;
  onResetRequest: (id: string) => void;
  onViewAll?: () => void;
}

export function LoginRequestsSection({
  requests,
  recentlyProcessedIds,
  compact = false,
  onResolveRequest,
  onResetRequest,
  onViewAll,
}: LoginRequestsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('pending');

  const visibleRequests = useMemo(() => {
    if (compact) {
      // In Overview, show pending requests + any request resolved during this overview session
      return requests.filter(
        (req) => req.status === 'pending' || recentlyProcessedIds[req.id] !== undefined
      );
    }

    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        req.name.toLowerCase().includes(q) ||
        req.usn.toLowerCase().includes(q) ||
        req.email.toLowerCase().includes(q)
      );
    });
  }, [compact, requests, recentlyProcessedIds, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      all: requests.length,
      pending: requests.filter((r) => r.status === 'pending').length,
      approved: requests.filter((r) => r.status === 'approved').length,
      rejected: requests.filter((r) => r.status === 'rejected').length,
    };
  }, [requests]);

  return (
    <section id="sec-requests" className="flex flex-col gap-gutter-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Pending Login &amp; Registration Requests
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Verify student USN and institutional email before granting portal access.
          </p>
        </div>

        {compact && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="font-body text-label-md text-light-primary hover:underline whitespace-nowrap shrink-0"
          >
            View all ({requests.length})
          </button>
        )}
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container-low border border-light-outline-variant rounded">
            {(
              [
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'approved', label: `Approved (${counts.approved})` },
                { id: 'rejected', label: `Rejected (${counts.rejected})` },
                { id: 'all', label: `All (${counts.all})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-sm font-body text-label-md transition-colors duration-state-change whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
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
              placeholder="Search name, USN, or email..."
              aria-label="Search login requests"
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
                Student Name
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
              >
                USN / Register No.
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
              >
                Email ID
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant whitespace-nowrap"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-gutter-md py-3 font-body text-label-md text-light-on-surface-variant text-right whitespace-nowrap"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {visibleRequests.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-gutter-md py-8 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <span
                      className="material-symbols-outlined text-headline-md text-light-outline"
                      aria-hidden="true"
                    >
                      task_alt
                    </span>
                    <p className="font-body text-body-md text-light-on-surface">
                      {searchQuery
                        ? 'No login requests match your search.'
                        : 'No pending login requests in this queue.'}
                    </p>
                    {!compact && (searchQuery || statusFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('all');
                        }}
                        className="mt-1 font-body text-label-md text-light-primary hover:underline"
                      >
                        Show all requests
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              visibleRequests.map((req) => (
                <tr
                  key={req.id}
                  className="hover:bg-light-surface-container-low/50 transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface whitespace-nowrap">
                    {req.name}
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-light-on-surface whitespace-nowrap">
                    {req.usn}
                  </td>
                  <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                    {req.email}
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    {req.status === 'pending' && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-body text-label-sm">
                        Pending
                      </span>
                    )}
                    {req.status === 'approved' && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-body text-label-sm">
                        Approved
                      </span>
                    )}
                    {req.status === 'rejected' && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-body text-label-sm">
                        Rejected
                      </span>
                    )}
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    {req.status === 'pending' ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onResolveRequest(req.id, 'approved')}
                          className="px-3 py-1.5 rounded bg-success text-on-success font-body text-label-md hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-2 focus-visible:outline-success"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveRequest(req.id, 'rejected')}
                          className="px-3 py-1.5 rounded bg-light-error-container text-light-on-error-container font-body text-label-md hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-2 focus-visible:outline-light-error"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-3">
                        <span className="font-body text-label-md text-light-on-surface-variant">
                          Processed
                        </span>
                        <button
                          type="button"
                          onClick={() => onResetRequest(req.id)}
                          className="font-body text-label-sm text-light-primary hover:underline"
                        >
                          Undo
                        </button>
                      </div>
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
