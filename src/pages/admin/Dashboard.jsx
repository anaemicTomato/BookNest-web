
import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  UsersRound,
  UserRoundCog,
  ArrowLeftRight,
  Activity,
  LibraryBig,
} from "lucide-react";

import { getMetrics } from "../../api/admin";

const BAR_COLORS = [
  "#4BC3A8",
  "#03A9E0",
  "#15C9AA",
  "#1190FF",
  "#E9CF4A",
];

const STAT_CONFIG = [
  {
    key: "totalBooks",
    label: "Total books",
    icon: BookOpen,
    description: "Books in the collection",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "members",
    label: "Members",
    icon: UsersRound,
    description: "Registered library members",
    color: "bg-sky-50 text-sky-600",
  },
  {
    key: "staffAccounts",
    label: "Staff accounts",
    icon: UserRoundCog,
    description: "Library personnel",
    color: "bg-violet-50 text-violet-600",
  },
  {
    key: "activeLoans",
    label: "Active loans",
    icon: ArrowLeftRight,
    description: "Currently borrowed books",
    color: "bg-amber-50 text-amber-600",
  },
];

const cardClass =
  "rounded-xl border border-[#E8EFEB] bg-white shadow-[0_2px_12px_rgba(30,70,55,0.04)]";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getMetrics()
      .then((result) => {
        if (ignore) return;
        setData(result);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const maxLoans = data
    ? Math.max(1, ...data.loansPerMonth.map((m) => m.loans))
    : 1;

  const maxBooks = data
    ? Math.max(1, ...data.booksByCategory.map((c) => c.books))
    : 1;

  return (
    <div className="space-y-5">

      {/* PAGE INTRODUCTION */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <LibraryBig className="h-4 w-4 text-[#36AA91]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#36AA91]">
              Library overview
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#203C34]">
            System metrics
          </h1>
          
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-[#84968D]">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Live system data
        </div>
      </section>

      {/* ERROR STATE */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Unable to load dashboard</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* LOADING STATE */}
      {!data && !error && (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#DCEDE5] border-t-[#36AA91]" />
          <p className="text-sm font-medium text-[#84968D]">
            Loading library metrics...
          </p>
        </div>
      )}

      {data && (
        <>
          {/* STATISTICS */}
          <section className="grid grid-cols-1 gap-3 min-[1100px]:grid-cols-4">
            {STAT_CONFIG.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.key}
                  className={`${cardClass} p-4`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[13px] font-semibold text-[#71847A]">
                        {stat.label}
                      </p>

                      <p className="mt-3 text-[30px] font-extrabold leading-none tracking-tight text-[#203C34]">
                        {(data[stat.key] ?? 0).toLocaleString()}
                      </p>
                    </div>

                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </div>
                  </div>

                  <p className="mt-4 text-[11px] font-medium text-[#9AA9A2]">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* ANALYTICS */}
          <section className="grid grid-cols-1 items-stretch gap-4 min-[1100px]:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)]">

            {/* LOANS CHART */}
            <div className={`${cardClass} flex h-[330px] min-w-0 flex-col p-5`}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-[15px] font-extrabold text-[#29463C]">
                    Loans per month
                  </h2>
                  <p className="mt-1 text-xs text-[#91A39A]">
                    Monthly borrowing activity
                  </p>
                </div>

                <div className="rounded-lg bg-[#F0F8F4] px-3 py-1.5 text-[10px] font-bold text-[#36AA91]">
                  Monthly
                </div>
              </div>

              <div className="mt-6 flex min-h-0 flex-1 items-end gap-3 sm:gap-5">
                {data.loansPerMonth.map((m, index) => {
                  const isCurrent =
                    index === data.loansPerMonth.length - 1;

                  const percentage = (m.loans / maxLoans) * 100;

                  return (
                    <div
                      key={`${m.month}-${index}`}
                      className="flex h-full min-w-0 flex-1 flex-col items-center"
                    >
                      <span className="mb-2 text-xs font-bold tabular-nums text-[#526A60]">
                        {m.loans}
                      </span>

                      <div className="flex w-full flex-1 items-end justify-center overflow-hidden rounded-t-lg">
                        <div
                          className={`w-full max-w-[48px] rounded-t-lg transition-all duration-500 ${
                            isCurrent
                              ? "bg-[#A9E4D2]"
                              : "bg-[#4BC3A8]"
                          }`}
                          style={{
                            height: `${Math.max(percentage, m.loans > 0 ? 3 : 0)}%`,
                            minHeight: m.loans > 0 ? "5px" : "0",
                          }}
                        />
                      </div>

                      <span className="mt-3 text-[11px] font-semibold text-[#84968D]">
                        {m.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CATEGORY DISTRIBUTION */}
           <div className={`${cardClass} flex h-[330px] min-w-0 flex-col p-5`}>
              <div>
                <h2 className="text-[15px] font-extrabold text-[#29463C]">
                  Books by category
                </h2>
                <p className="mt-1 text-xs text-[#91A39A]">
                  Collection distribution
                </p>
              </div>

              {data.booksByCategory.length === 0 ? (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-sm text-[#91A39A]">
                    No categories yet.
                  </p>
                </div>
              ) : (
                <div className="mt-5 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pr-1">
                  {data.booksByCategory.map((c, index) => (
                    <div key={c.category}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="truncate text-xs font-semibold text-[#536B61]">
                          {c.category}
                        </span>

                        <span className="text-xs font-extrabold tabular-nums text-[#29463C]">
                          {c.books.toLocaleString()}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#EDF4F0]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${(c.books / maxBooks) * 100}%`,
                            background: BAR_COLORS[index % BAR_COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* RECENT ACTIVITY */}
          <section className={`${cardClass} overflow-hidden`}>
            <div className="flex items-center justify-between border-b border-[#EEF3F0] px-5 py-5 sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#36AA91]" />

                  <h2 className="text-[15px] font-extrabold text-[#29463C]">
                    Recent system activity
                  </h2>
                </div>

                <p className="mt-1 text-xs text-[#91A39A]">
                  Latest actions recorded in the library system
                </p>
              </div>

              <span className="rounded-lg bg-[#F0F8F4] px-3 py-1.5 text-[10px] font-bold text-[#36AA91]">
                {(data.recentActivity ?? []).length} records
              </span>
            </div>

            {(data.recentActivity ?? []).length === 0 ? (
              <div className="px-6 py-12 text-center">
                <Activity className="mx-auto h-8 w-8 text-[#C1D3CA]" />

                <p className="mt-3 text-sm font-bold text-[#526A60]">
                  No recent activity
                </p>

                <p className="mt-1 text-xs text-[#91A39A]">
                  Actions by staff and administrators will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-[#F8FAF9] text-[10px] font-bold uppercase tracking-wider text-[#91A39A]">
                      <th className="px-6 py-3">Who</th>
                      <th className="px-6 py-3">What happened</th>
                      <th className="px-6 py-3 text-right">Date &amp; time</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#EEF3F0]">
                    {data.recentActivity.map((a, index) => (
                      <tr
                        key={`${a.who}-${a.time}-${index}`}
                        className="transition-colors hover:bg-[#FAFCFB]"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-[#405B50]">
                          {a.who}
                        </td>

                        <td className="min-w-[180px] px-6 py-4 text-[#71847A]">
                          {a.what}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right text-xs text-[#91A39A]">
                          {a.time}
                        </td>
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
