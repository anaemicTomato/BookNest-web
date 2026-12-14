import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BookmarkCheck,
  CalendarClock,
  LibraryBig,
} from "lucide-react";

import PageHeader from "../../components/PageHeader";
import { EmptyState, ErrorBanner, Pill, Spinner, cardClass, thClass } from "../../components/kit";
import { getStaffDashboard } from "../../api/staff";

const ACTION_TONE = {
  Borrowed: "success",
  Returned: "neutral",
  Reserved: "warning",
  "Returned late": "danger",
};

const STAT_CONFIG = [
  { key: "activeLoans", label: "Active loans", icon: ArrowLeftRight, description: "Currently borrowed books", color: "bg-emerald-50 text-emerald-600" },
  { key: "dueToday", label: "Due today", icon: CalendarClock, description: "Books to be returned today", color: "bg-amber-50 text-amber-600" },
  { key: "overdue", label: "Overdue", icon: AlertTriangle, description: "Past their due date", color: "bg-red-50 text-red-600" },
  { key: "reservationsReady", label: "Reservations ready", icon: BookmarkCheck, description: "Waiting for pickup", color: "bg-violet-50 text-violet-600" },
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getStaffDashboard()
      .then((res) => {
        if (ignore) return;
        setData(res);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader icon={LibraryBig} eyebrow="Library desk" title="Staff dashboard" subtitle="Today at the library desk.">
        <div className="flex items-center gap-2 text-xs font-medium text-[#84968D]">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Live system data
        </div>
      </PageHeader>

      {error && <ErrorBanner title="Unable to load dashboard" message={error} />}
      {!data && !error && <Spinner label="Loading the desk overview..." />}

      {data && (
        <>
          {/* STATISTICS */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 min-[1100px]:grid-cols-4">
            {STAT_CONFIG.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.key} className={`${cardClass} p-4`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[13px] font-semibold text-[#71847A]">{stat.label}</p>
                      <p className="mt-3 text-[30px] font-extrabold leading-none tracking-tight text-[#203C34]">
                        {(data[stat.key] ?? 0).toLocaleString()}
                      </p>
                    </div>
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </div>
                  </div>
                  <p className="mt-4 text-[11px] font-medium text-[#9AA9A2]">{stat.description}</p>
                </div>
              );
            })}
          </section>

          {/* RECENT ACTIVITY */}
          <section className={`${cardClass} min-w-0 overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-[#EEF3F0] px-5 py-5 sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#36AA91]" />
                  <h2 className="text-[15px] font-extrabold text-[#29463C]">Recent activity</h2>
                </div>
                <p className="mt-1 text-xs text-[#91A39A]">Latest borrowing and returns</p>
              </div>
              <span className="rounded-lg bg-[#F0F8F4] px-3 py-1.5 text-[10px] font-bold text-[#36AA91]">
                {data.recentActivity.length} records
              </span>
            </div>

            {data.recentActivity.length === 0 ? (
              <EmptyState icon={Activity} title="No activity yet" text="Loans and returns will appear here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className={thClass}>Member</th>
                      <th className={thClass}>Book</th>
                      <th className={thClass}>Action</th>
                      <th className={`${thClass} text-right`}>Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF3F0]">
                    {data.recentActivity.map((row, i) => (
                      <tr key={i} className="transition-colors hover:bg-[#FAFCFB]">
                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-[#405B50]">{row.member}</td>
                        <td className="min-w-[160px] px-6 py-4 text-[#71847A]">{row.book}</td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <Pill tone={ACTION_TONE[row.action] ?? "neutral"}>{row.action}</Pill>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right text-xs text-[#91A39A]">{row.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}