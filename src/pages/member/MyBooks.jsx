import { useEffect, useState } from "react";
import { BookMarked, BookOpen, ClipboardList, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "../../components/PageHeader";
import ListCard from "../../components/ListCard";
import BookCover from "../../components/BookCover";
import ConfirmDialog from "../../components/ConfirmDialog";
import Toast from "../../components/Toast";
import { EmptyState, ErrorBanner, FilterTabs, Pill, Spinner, primaryBtn, thClass } from "../../components/kit";
import { cancelBorrowRequest, cancelReturnRequest, getBorrowRequests, getCurrentLoans, getHistory, requestReturn } from "../../api/member";
import { dueStatus } from "../../utils/loans";

function BookCell({ book }) {
  return (
    <div className="flex items-center gap-3">
      <BookCover seed={book.id} width={36} height={48} />
      <div className="min-w-0">
        <p className="max-w-[300px] truncate font-semibold text-[#405B50]">{book.title}</p>
        <p className="truncate text-xs text-[#91A39A]">{book.author}</p>
      </div>
    </div>
  );
}

const cell = "whitespace-nowrap px-6 py-4 text-[#71847A]";

export default function MyBooks() {
  const [tab, setTab] = useState("current");
  const [loans, setLoans] = useState(null);
  const [history, setHistory] = useState([]);
  const [requests, setRequests] = useState([]); // pending borrow requests
  const [error, setError] = useState("");
  const [target, setTarget] = useState(null); // the loan waiting for return confirmation
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [reloadKey, setReloadKey] = useState(0); // change it to fetch the lists again

  useEffect(() => {
    let ignore = false;
    Promise.all([getCurrentLoans(), getHistory(), getBorrowRequests()])
      .then(([current, past, pending]) => {
        if (ignore) return;
        setLoans(current);
        setHistory(past);
        setRequests(pending);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true; // the page closed or a newer request replaced this one
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  async function confirmReturn() {
    setBusy(true);
    try {
      const res = await requestReturn(target.loanId);
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
      setTarget(null);
      reload();
    }
  }

  async function cancelRequest(action) {
    setBusy(true);
    try {
      const res = await action();
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
      reload();
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader icon={BookMarked} eyebrow="My account" title="My books" subtitle="Your current checkouts and reading history." />

      {error && <ErrorBanner title="Unable to load your books" message={error} />}
      {!loans && !error && <Spinner label="Loading your books..." />}

      {loans && (
        <ListCard
          toolbar={
            <FilterTabs
              value={tab}
              onChange={setTab}
              options={[
                { key: "current", label: "Current checkouts", count: loans.length },
                { key: "requests", label: "Borrow requests", count: requests.length },
                { key: "history", label: "Reading history", count: history.length },
              ]}
            />
          }
        >
          {tab === "current" &&
            (loans.length === 0 ? (
              <EmptyState icon={BookOpen} title="No borrowed books" text="You have no borrowed books right now." />
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className={thClass}>Book</th>
                    <th className={thClass}>Borrowed</th>
                    <th className={thClass}>Due</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F0]">
                  {loans.map((loan) => {
                    const status = dueStatus(loan.daysLeft);
                    return (
                      <tr key={loan.loanId} className="transition-colors hover:bg-[#FAFCFB]">
                        <td className="px-6 py-4"><BookCell book={loan} /></td>
                        <td className={cell}>{loan.borrowedAt}</td>
                        <td className={cell}>{loan.dueDate}</td>
                        <td className="whitespace-nowrap px-6 py-4"><Pill tone={status.color}>{status.label}</Pill></td>
                        <td className="px-6 py-4 text-right">
                          {loan.returnRequested ? (
                            <div className="flex items-center justify-end gap-2">
                              <Pill tone="info">Return requested</Pill>
                              <Button size="sm" variant="outline" disabled={busy} onClick={() => cancelRequest(() => cancelReturnRequest(loan.loanId))} className="gap-1.5 text-xs">
                                <X className="h-3.5 w-3.5" />Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button size="sm" onClick={() => setTarget(loan)} className={`gap-1.5 text-xs ${primaryBtn}`}>
                              <Undo2 className="h-3.5 w-3.5" />Return
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ))}

          {tab === "requests" &&
            (requests.length === 0 ? (
              <EmptyState icon={ClipboardList} title="No pending requests" text="Borrow requests you send show up here until staff approve them." />
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className={thClass}>Book</th>
                    <th className={thClass}>Requested</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F0]">
                  {requests.map((r) => (
                    <tr key={r.requestId} className="transition-colors hover:bg-[#FAFCFB]">
                      <td className="px-6 py-4"><BookCell book={r} /></td>
                      <td className={cell}>{r.requestedAt}</td>
                      <td className="whitespace-nowrap px-6 py-4"><Pill tone="warning">Waiting for staff approval</Pill></td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => cancelRequest(() => cancelBorrowRequest(r.requestId))}
                          className="gap-1.5 text-xs"
                        >
                          <X className="h-3.5 w-3.5" />Cancel
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}

          {tab === "history" &&
            (history.length === 0 ? (
              <EmptyState icon={BookMarked} title="No history yet" text="Books you return will show up here." />
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className={thClass}>Book</th>
                    <th className={thClass}>Borrowed</th>
                    <th className={thClass}>Returned</th>
                    <th className={thClass}>Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F0]">
                  {history.map((h) => (
                    <tr key={h.loanId} className="transition-colors hover:bg-[#FAFCFB]">
                      <td className="px-6 py-4"><BookCell book={h} /></td>
                      <td className={cell}>{h.borrowedAt}</td>
                      <td className={cell}>{h.returnedAt}</td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Pill tone={h.wasLate ? "warning" : "success"}>{h.wasLate ? "Returned late" : "Returned"}</Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
        </ListCard>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Request to return this book?"
        message={target ? `Send a return request for "${target.title}"? Hand the book to the library desk. Staff will approve the return, and a fine is added if it is late.` : ""}
        confirmLabel="Send request"
        busy={busy}
        onConfirm={confirmReturn}
        onCancel={() => setTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}