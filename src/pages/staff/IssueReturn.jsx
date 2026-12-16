import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeftRight, ClipboardList, Settings, UsersRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "../../components/PageHeader";
import ListCard from "../../components/ListCard";
import SearchField from "../../components/SearchField";
import IssueBooksModal from "../../components/IssueBooksModal";
import ReturnBooksModal from "../../components/ReturnBooksModal";
import RequestsModal from "../../components/RequestsModal";
import SettingsModal from "../../components/SettingsModal";
import Toast from "../../components/Toast";
import {
  EmptyState, ErrorBanner, FilterTabs, Initials, Notice, Pill, Spinner, cardClass, fillHeight, outlineBtn, pickRow, primaryBtn,
} from "../../components/kit";
import { getCategories } from "../../api/books";
import {
  getAllBooks, getOpenLoans, getRequestCounts, getSettings, getStaffMembers, issueBook, payFine, returnLoan,
} from "../../api/staff";
import { peso } from "../../utils/loans";

// Used until the saved settings arrive from the API (the real values are edited in the Settings modal)
const DEFAULT_SETTINGS = { loanDays: 14, fineRatePerDay: 5, maxActiveLoans: 5 };

const fmt = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const gridClass = "grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]";
const booksOut = (n) => `${n} ${n === 1 ? "book" : "books"} out`;

function SummaryLine({ label, value, danger }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#EEF3F0] py-2.5 text-sm last:border-0">
      <span className="text-xs font-semibold text-[#91A39A]">{label}</span>
      <strong className={`text-right ${danger ? "text-red-600" : "text-[#405B50]"}`}>{value}</strong>
    </div>
  );
}

function Summary({ title, children }) {
  return (
    <aside className={`${cardClass} flex flex-col gap-3 overflow-y-auto p-5 ${fillHeight}`}>
      <h2 className="text-[15px] font-extrabold text-[#29463C]">{title}</h2>
      {children}
    </aside>
  );
}

// The searchable member list used by both tabs. canPick(member) decides which rows can be clicked.
function MemberList({ selectedId, onPick, canPick, refreshKey, children }) {
  const [search, setSearch] = useState("");
  const [members, setMembers] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getStaffMembers(search.trim())
        .then((data) => {
          if (ignore) return;
          setMembers(data);
          setError("");
        })
        .catch((err) => { if (!ignore) setError(err.message); });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, refreshKey]);

  return (
    <ListCard toolbar={<SearchField value={search} onChange={setSearch} placeholder="Search by name, email or ID number" />}>
      {error && <div className="p-5"><ErrorBanner message={error} /></div>}
      {!members && !error && <Spinner />}
      {members && members.length === 0 && <EmptyState icon={UsersRound} title="No members found" />}
      {members &&
        members.map((m) => (
          <button key={m.id} type="button" disabled={!canPick(m)} onClick={() => onPick(m)} className={pickRow(selectedId === m.id)}>
            <Initials name={m.fullName} small />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-[#405B50]">{m.fullName}</p>
              <p className="truncate text-xs text-[#91A39A]">{m.idNumber ? `${m.idNumber} · ` : ""}{m.email}</p>
            </div>
            {children(m)}
          </button>
        ))}
    </ListCard>
  );
}

/* ───────────── Issue tab ───────────── */

function IssuePanel({ books, categories, settings, initialSelection, onToast, onBooksChanged }) {
  const [today] = useState(() => new Date());
  const [membersKey, setMembersKey] = useState(0);
  const [modalMember, setModalMember] = useState(null); // member whose books are being picked
  const [selection, setSelection] = useState(initialSelection); // { member, books } shown in the Borrow summary
  const [busy, setBusy] = useState(false);

  const due = new Date(today);
  due.setDate(due.getDate() + settings.loanDays);

  function removeBook(id) {
    setSelection((s) => {
      const left = s.books.filter((b) => b.id !== id);
      return left.length ? { ...s, books: left } : null;
    });
  }

  async function confirmIssue() {
    const { member, books: chosen } = selection;
    setBusy(true);
    const issued = [];
    const failed = [];
    for (const book of chosen) {
      try {
        await issueBook(member.id, book.id);
        issued.push(book);
      } catch (err) {
        failed.push({ book, message: err.message });
      }
    }
    setBusy(false);
    setMembersKey((k) => k + 1);
    onBooksChanged();

    if (failed.length === 0) {
      onToast({
        message: `Transaction successful. Issued ${issued.length} ${issued.length === 1 ? "book" : "books"} to ${member.fullName}.`,
        severity: "success",
      });
      setSelection(null);
    } else {
      // keep the books that failed in the summary, so staff can fix the problem and try again
      const first = failed[0];
      onToast({
        message: issued.length
          ? `Issued ${issued.length} of ${chosen.length}. "${first.book.title}": ${first.message}`
          : first.message,
        severity: issued.length ? "warning" : "error",
      });
      setSelection({ member: { ...member, booksOut: member.booksOut + issued.length }, books: failed.map((f) => f.book) });
    }
  }

  // plain null checks (not selection?.member.id) because the React Compiler in this project mis-handles that pattern
  const selectedMemberId = selection ? selection.member.id : null;
  const unpaid = selection ? selection.member.unpaidFines : 0;
  const count = selection ? selection.books.length : 0;

  return (
    <div className={gridClass}>
      <MemberList selectedId={selectedMemberId} onPick={setModalMember} canPick={(m) => m.isActive} refreshKey={membersKey}>
        {(m) => (m.isActive ? <Pill tone="info">{booksOut(m.booksOut)}</Pill> : <Pill>Deactivated</Pill>)}
      </MemberList>

      <Summary title="Borrow summary">
        <SummaryLine label="Member" value={selection ? selection.member.fullName : "—"} />
        {selection ? (
          <ul aria-label="Books to issue" className="divide-y divide-[#EEF3F0] rounded-lg border border-[#EEF3F0]">
            {selection.books.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                <span className="min-w-0">
                  <strong className="block truncate text-[#405B50]">{b.title}</strong>
                  <span className="block truncate text-xs text-[#91A39A]">{b.author}</span>
                </span>
                <button type="button" aria-label={`Remove ${b.title}`} disabled={busy} onClick={() => removeBook(b.id)} className="rounded-md p-1 text-[#9AADA6] hover:bg-red-50 hover:text-red-600">
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <SummaryLine label="Books" value="—" />
        )}
        <SummaryLine label="Issue date" value={fmt(today)} />
        <SummaryLine label="Due date" value={fmt(due)} />
        {unpaid > 0 && <Notice>Unpaid fine of {peso(unpaid)}. Ask the member to pay it at the desk.</Notice>}
        {!selection && <p className="text-xs text-[#91A39A]">Click a member in the list, then tick the books they want to borrow.</p>}
        <div className="mt-auto flex gap-2">
          <Button variant="outline" disabled={!selection || busy} onClick={() => setSelection(null)} className={`h-11 px-5 text-sm ${outlineBtn}`}>
            Cancel
          </Button>
          <Button disabled={count === 0 || busy} onClick={confirmIssue} className={`h-11 flex-1 text-sm ${primaryBtn}`}>
            {busy ? "Please wait…" : `Confirm issue${count > 1 ? ` (${count} books)` : ""}`}
          </Button>
        </div>
      </Summary>

      {modalMember && (
        <IssueBooksModal
          key={modalMember.id} // a different key starts a fresh checklist for each member
          member={modalMember}
          books={books ?? []}
          categories={categories}
          maxLoans={settings.maxActiveLoans}
          initialIds={selection && selectedMemberId === modalMember.id ? selection.books.map((b) => b.id) : []}
          onCancel={() => setModalMember(null)}
          onConfirm={(chosen) => {
            setSelection({ member: modalMember, books: chosen });
            setModalMember(null);
          }}
        />
      )}
    </div>
  );
}

/* ───────────── Return tab (same flow as Issue: pick the member, then tick their books) ───────────── */

function ReturnPanel({ initialSelection, onToast, onBooksChanged }) {
  const [today] = useState(() => new Date());
  const [membersKey, setMembersKey] = useState(0);
  const [modalMember, setModalMember] = useState(null); // member whose loans are being picked
  const [selection, setSelection] = useState(initialSelection); // { member, loans } shown in the Return summary
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState(false);

  function removeLoan(loanId) {
    setSelection((s) => {
      const left = s.loans.filter((l) => l.loanId !== loanId);
      return left.length ? { ...s, loans: left } : null;
    });
  }

  async function confirmReturn() {
    const { member, loans: chosen } = selection;
    setBusy(true);
    const returned = [];
    const failed = [];
    let lateCount = 0;
    let fineTotal = 0;
    let paidCount = 0;
    let payFailed = 0;

    for (const loan of chosen) {
      try {
        const res = await returnLoan(loan.loanId);
        returned.push(loan);
        if (res.returnedLate) {
          lateCount += 1;
          fineTotal += res.fineAmount;
          if (paid && res.fineId) {
            try {
              await payFine(res.fineId);
              paidCount += 1;
            } catch {
              payFailed += 1;
            }
          }
        }
      } catch (err) {
        failed.push({ loan, message: err.message });
      }
    }
    setBusy(false);
    setMembersKey((k) => k + 1);
    onBooksChanged();

    let message = `Transaction successful. Returned ${returned.length} ${returned.length === 1 ? "book" : "books"} from ${member.fullName}.`;
    if (lateCount > 0) {
      message += ` ${lateCount} late, fines of ${peso(fineTotal)}.`;
      if (paidCount > 0) message += " Marked as paid.";
      if (payFailed > 0) message += ` ${payFailed} fine(s) could not be marked paid.`;
    }

    if (failed.length === 0) {
      onToast({ message, severity: lateCount > 0 ? "warning" : "success" });
      setSelection(null);
      setPaid(false);
    } else {
      // keep the loans that failed in the summary, so staff can try again
      const first = failed[0];
      onToast({
        message: returned.length
          ? `${message} "${first.loan.title}": ${first.message}`
          : first.message,
        severity: returned.length ? "warning" : "error",
      });
      setSelection({ member: { ...member, booksOut: member.booksOut - returned.length }, loans: failed.map((f) => f.loan) });
    }
  }

  const selectedMemberId = selection ? selection.member.id : null;
  const count = selection ? selection.loans.length : 0;
  const lateLoans = selection ? selection.loans.filter((l) => l.daysLate > 0) : [];
  const fineTotal = lateLoans.reduce((sum, l) => sum + l.projectedFine, 0);

  return (
    <div className={gridClass}>
      <MemberList selectedId={selectedMemberId} onPick={setModalMember} canPick={(m) => m.booksOut > 0} refreshKey={membersKey}>
        {(m) => (
          <>
            {m.hasOverdue && <Pill tone="danger">Overdue</Pill>}
            <Pill tone={m.booksOut > 0 ? "info" : "neutral"}>{booksOut(m.booksOut)}</Pill>
          </>
        )}
      </MemberList>

      <Summary title="Return summary">
        <SummaryLine label="Member" value={selection ? selection.member.fullName : "—"} />
        {selection ? (
          <ul aria-label="Books to return" className="divide-y divide-[#EEF3F0] rounded-lg border border-[#EEF3F0]">
            {selection.loans.map((l) => (
              <li key={l.loanId} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                <span className="min-w-0">
                  <strong className="block truncate text-[#405B50]">{l.title}</strong>
                  <span className={`block truncate text-xs ${l.daysLate > 0 ? "text-red-600" : "text-[#91A39A]"}`}>
                    Due {l.dueDate}{l.daysLate > 0 ? ` · ${l.daysLate} ${l.daysLate === 1 ? "day" : "days"} late · ${peso(l.projectedFine)}` : ""}
                  </span>
                </span>
                <button type="button" aria-label={`Remove ${l.title}`} disabled={busy} onClick={() => removeLoan(l.loanId)} className="rounded-md p-1 text-[#9AADA6] hover:bg-red-50 hover:text-red-600">
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <SummaryLine label="Books" value="—" />
        )}
        <SummaryLine label="Returned on" value={fmt(today)} />
        <SummaryLine label="Late books" value={selection ? lateLoans.length : "—"} />
        <SummaryLine label="Total fine" value={selection ? peso(fineTotal) : "—"} danger={fineTotal > 0} />
        <label className={`flex items-center gap-2 text-sm font-semibold text-[#526A60] ${fineTotal > 0 ? "" : "opacity-50"}`}>
          <input type="checkbox" checked={paid} disabled={fineTotal === 0} onChange={(e) => setPaid(e.target.checked)} className="h-4 w-4 accent-[#36AA91]" />
          Fines paid at the desk
        </label>
        {!selection && <p className="text-xs text-[#91A39A]">Click a member in the list, then tick the books they are returning.</p>}
        <div className="mt-auto flex gap-2">
          <Button variant="outline" disabled={!selection || busy} onClick={() => { setSelection(null); setPaid(false); }} className={`h-11 px-5 text-sm ${outlineBtn}`}>
            Cancel
          </Button>
          <Button disabled={count === 0 || busy} onClick={confirmReturn} className={`h-11 flex-1 text-sm ${primaryBtn}`}>
            {busy ? "Please wait…" : `Confirm return${count > 1 ? ` (${count} books)` : ""}`}
          </Button>
        </div>
      </Summary>

      {modalMember && (
        <ReturnBooksModal
          key={modalMember.id} // a different key starts a fresh checklist for each member
          member={modalMember}
          initialIds={selection && selectedMemberId === modalMember.id ? selection.loans.map((l) => l.loanId) : []}
          onCancel={() => setModalMember(null)}
          onConfirm={(chosen) => {
            setSelection({ member: modalMember, loans: chosen });
            setPaid(false);
            setModalMember(null);
          }}
        />
      )}
    </div>
  );
}

/* ───────────── The page ───────────── */

export default function IssueReturn() {
  const [params, setParams] = useSearchParams();
  const [toast, setToast] = useState(null);
  const [books, setBooks] = useState(null);
  const [categories, setCategories] = useState([]);
  const [booksKey, setBooksKey] = useState(0);
  const [error, setError] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [counts, setCounts] = useState({ borrow: 0, return: 0 });
  const [countsKey, setCountsKey] = useState(0);
  const [requestsType, setRequestsType] = useState(null); // "borrow" | "return" while the requests modal is open
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [prefill, setPrefill] = useState(null); // { mode: "borrow" | "return", selection, key } from an approved request
  const tab = params.get("tab") === "return" ? "return" : "issue";

  // The book list and the categories are loaded once here and shared by both tabs
  useEffect(() => {
    let ignore = false;
    getCategories()
      .then((data) => { if (!ignore) setCategories(data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    getSettings()
      .then((data) => { if (!ignore) setSettings(data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    let ignore = false;
    getAllBooks()
      .then((data) => {
        if (ignore) return;
        setBooks(data.filter((b) => !b.isArchived));
        setError("");
      })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [booksKey]);

  useEffect(() => {
    let ignore = false;
    getRequestCounts()
      .then((data) => { if (!ignore) setCounts(data); })
      .catch(() => {});
    return () => { ignore = true; };
  }, [countsKey]);

  const refreshBooks = () => {
    setBooksKey((k) => k + 1);
    setCountsKey((k) => k + 1);
  };

  // "Approve" in the requests modal: show the account and its books in the Borrow or Return summary.
  // Nothing is issued or returned until staff press Confirm there. The request closes by itself at that moment.
  async function startFromRequest(group, chosen) {
    const mode = requestsType;
    try {
      const found = await getStaffMembers(String(group.userId));
      const member = found.find((m) => m.id === group.userId);
      if (!member) throw new Error("This member could not be found.");

      let selection;
      if (mode === "borrow") {
        selection = { member, books: chosen.map((r) => ({ id: r.bookId, title: r.title, author: r.author })) };
      } else {
        const wanted = new Set(chosen.map((r) => r.loanId));
        const open = await getOpenLoans(member.fullName);
        const loans = open.filter((l) => l.memberId === member.id && wanted.has(l.loanId));
        if (loans.length === 0) throw new Error("These books are no longer out. Close this window and open the requests again.");
        selection = { member, loans };
      }

      setPrefill({ mode, selection, key: Date.now() });
      setParams(mode === "return" ? { tab: "return" } : {});
      setRequestsType(null);
      return true;
    } catch (err) {
      setToast({ message: err.message, severity: "error" });
      return false;
    }
  }

  const requestLabel = (name, n) => `${name} requests${n > 0 ? ` (${n})` : ""}`;
  const bigBtn = `h-11 gap-2 px-5 text-sm font-bold ${outlineBtn}`;

  return (
    <div className="space-y-5">
      <PageHeader icon={ArrowLeftRight} eyebrow="Library operations" title="Issue & return" subtitle="Lend books to a member or take them back.">
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <Button variant="outline" onClick={() => setSettingsOpen(true)} className={bigBtn}>
            <Settings className="h-4 w-4" />Settings
          </Button>
          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <Button variant="outline" onClick={() => setRequestsType("borrow")} className={bigBtn}>
              <ClipboardList className="h-4 w-4" />{requestLabel("Borrow", counts.borrow)}
            </Button>
            <Button variant="outline" onClick={() => setRequestsType("return")} className={bigBtn}>
              <ClipboardList className="h-4 w-4" />{requestLabel("Return", counts.return)}
            </Button>
            <FilterTabs
              size="lg"
              value={tab}
              onChange={(key) => {
                setPrefill(null);
                setParams(key === "return" ? { tab: "return" } : {});
              }}
              options={[{ key: "issue", label: "Issue" }, { key: "return", label: "Return" }]}
            />
          </div>
        </div>
      </PageHeader>

      {error && <ErrorBanner title="Something went wrong" message={error} />}

      {tab === "issue" ? (
        <IssuePanel
          key={prefill?.mode === "borrow" ? prefill.key : "issue"}
          books={books}
          categories={categories}
          settings={settings}
          initialSelection={prefill?.mode === "borrow" ? prefill.selection : null}
          onToast={setToast}
          onBooksChanged={refreshBooks}
        />
      ) : (
        <ReturnPanel
          key={prefill?.mode === "return" ? prefill.key : "return"}
          initialSelection={prefill?.mode === "return" ? prefill.selection : null}
          onToast={setToast}
          onBooksChanged={refreshBooks}
        />
      )}

      {requestsType && (
        <RequestsModal
          key={requestsType}
          type={requestsType}
          onClose={() => setRequestsType(null)}
          onApprove={startFromRequest}
        />
      )}
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onSaved={(res) => {
            setSettings({ loanDays: res.loanDays, fineRatePerDay: res.fineRatePerDay, maxActiveLoans: res.maxActiveLoans });
            setSettingsOpen(false);
            setToast({ message: res.message, severity: "success" });
          }}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
