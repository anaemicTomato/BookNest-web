import { useEffect, useState } from "react";
import { BookmarkCheck, CalendarClock, ClipboardList, Wallet } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import { EmptyState, ErrorBanner, Notice, Pill, Spinner, cardClass } from "../../components/kit";
import { getLoanStatus } from "../../api/member";
import { dueStatus, peso } from "../../utils/loans";

function ordinal(n) {
  const suffix = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (suffix[(v - 20) % 10] || suffix[v] || suffix[0]);
}

const th = "bg-[#F8FAF9] px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-[#91A39A]";
const td = "px-6 py-3.5";

function Panel({ icon: Icon, title, subtitle, tone, children }) {
  return (
    <section className={`${cardClass} overflow-hidden`}>
      <div className="flex items-center justify-between gap-3 border-b border-[#EEF3F0] px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-[15px] font-extrabold text-[#29463C]">{title}</h2>
          <p className="mt-0.5 text-xs text-[#91A39A]">{subtitle}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
      </div>
      {children}
    </section>
  );
}

export default function LoanStatus() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getLoanStatus()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader icon={ClipboardList} eyebrow="My account" title="Borrow status" subtitle="Deadlines, hold requests and fines in one place." />

      {error && <ErrorBanner title="Unable to load your borrow status" message={error} />}
      {!data && !error && <Spinner label="Loading your borrow status..." />}

      {data && (
        <div className="grid items-start gap-4 min-[1100px]:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
          <div className="min-w-0 space-y-4">
            <Panel icon={CalendarClock} title="Active deadlines" subtitle="When your borrowed books are due" tone="bg-amber-50 text-amber-600">
              {data.deadlines.length === 0 ? (
                <EmptyState icon={CalendarClock} title="No deadlines" text="You have no borrowed books right now." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr><th className={th}>Book</th><th className={th}>Due date</th><th className={th}>Time left</th></tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F0]">
                      {data.deadlines.map((d) => {
                        const status = dueStatus(d.daysLeft);
                        return (
                          <tr key={d.loanId} className="hover:bg-[#FAFCFB]">
                            <td className={`${td} font-semibold text-[#405B50]`}>{d.title}</td>
                            <td className={`${td} whitespace-nowrap text-[#71847A]`}>{d.dueDate}</td>
                            <td className={`${td} whitespace-nowrap`}><Pill tone={status.color}>{status.label}</Pill></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel icon={BookmarkCheck} title="Hold requests" subtitle="Books you are waiting for" tone="bg-violet-50 text-violet-600">
              {data.holds.length === 0 ? (
                <EmptyState icon={BookmarkCheck} title="No hold requests" text="Reserve a book from the catalog when no copy is free." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr><th className={th}>Book</th><th className={th}>Place in line</th><th className={th}>Status</th></tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F0]">
                      {data.holds.map((h) => (
                        <tr key={h.id} className="hover:bg-[#FAFCFB]">
                          <td className={`${td} font-semibold text-[#405B50]`}>{h.title}</td>
                          <td className={`${td} text-[#71847A]`}>{h.status === "ready" ? "—" : ordinal(h.placeInLine)}</td>
                          <td className={`${td} whitespace-nowrap`}>
                            {h.status === "ready" ? <Pill tone="success">Ready for pickup</Pill> : <Pill tone="warning">Waiting</Pill>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          </div>

          <Panel icon={Wallet} title="Fines and fees" subtitle="Charges for late returns" tone="bg-red-50 text-red-600">
            <div className="space-y-4 p-5 sm:p-6">
              <div>
                <p className={`text-4xl font-extrabold tracking-tight ${data.totalUnpaid > 0 ? "text-red-600" : "text-[#203C34]"}`}>
                  {peso(data.totalUnpaid)}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#91A39A]">Unpaid balance</p>
              </div>

              {data.fines.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-[#E8EFEB]">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th className={`${th} !px-4`}>Book</th>
                        <th className={`${th} !px-4`}>Days late</th>
                        <th className={`${th} !px-4 text-right`}>Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F0]">
                      {data.fines.map((f, i) => (
                        <tr key={f.fineId || `accruing-${i}`}>
                          <td className="px-4 py-3 font-semibold text-[#405B50]">
                            {f.title}
                            {f.isAccruing && (
                              <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-amber-600">
                                Accruing
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-[#71847A]">{f.daysLate}</td>
                          <td className="px-4 py-3 text-right font-bold tabular-nums text-[#29463C]">
                            {peso(f.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <Notice>
                Fines are {peso(data.finePerDay)} per day late. Amounts marked “Accruing”
                update while the book is still out; the official fine is recorded when staff
                approve the return. Pay at the library desk and staff will mark it paid.
              </Notice>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}