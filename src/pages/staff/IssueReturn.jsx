import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeftRight, BookOpen, UsersRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "../../components/PageHeader";
import BookCover from "../../components/BookCover";
import ListCard from "../../components/ListCard";
import SearchField from "../../components/SearchField";
import CategoryChips from "../../components/CategoryChips";
import IssueBooksModal from "../../components/IssueBooksModal";
import ReturnLoanModal from "../../components/ReturnLoanModal";
import Toast from "../../components/Toast";
import {
  EmptyState, ErrorBanner, FilterTabs, Initials, Notice, Pill, Spinner, cardClass, fillHeight, pickRow, primaryBtn,
} from "../../components/kit";
import { getCategories } from "../../api/books";
import { getAllBooks, getStaffMembers, issueBook, payFine, returnLoan } from "../../api/staff";
import { filterBooks } from "../../utils/books";
import { peso } from "../../utils/loans";

// These two must match LoanSettings in appsettings.json on the API
const LOAN_DAYS = 14;
const MAX_LOANS = 5;

const fmt = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const gridClass = "grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]";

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

/* ───────────── Issue tab ───────────── */

function IssuePanel({ books, categories, onToast, onBooksChanged }) {
  const [today] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [members, setMembers] = useState(null);
  const [membersKey, setMembersKey] = useState(0);
  const [error, setError] = useState("");
  const [modalMember, setModalMember] = useState(null); // member whose books are being picked
  const [selection, setSelection] = useState(null); // { member, books } shown in the Loan summary
  const [busy, setBusy] = useState(false);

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
  }, [search, membersKey]);

  const due = new Date(today);
  due.setDate(due.getDate() + LOAN_DAYS);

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
        message: `Issued ${issued.length} ${issued.length === 1 ? "book" : "books"} to ${member.fullName}.`,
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
      <ListCard toolbar={<SearchField value={search} onChange={setSearch} placeholder="Search by name, email or member ID" />}>
        {error && <div className="p-5"><ErrorBanner message={error} /></div>}
        {!members && !error && <Spinner />}
        {members && members.length === 0 && <EmptyState icon={UsersRound} title="No members found" />}
        {members &&
          members.map((m) => (
            <button key={m.id} type="button" disabled={!m.isActive} onClick={() => setModalMember(m)} className={pickRow(selectedMemberId === m.id)}>
              <Initials name={m.fullName} small />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#405B50]">{m.fullName}</p>
                <p className="truncate text-xs text-[#91A39A]">{m.email}</p>
              </div>
              {m.isActive ? <Pill tone="info">{m.booksOut} books out</Pill> : <Pill>Deactivated</Pill>}
            </button>
          ))}
      </ListCard>

      <Summary title="Loan summary">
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
        <Button disabled={count === 0 || busy} onClick={confirmIssue} className={`mt-auto h-11 w-full text-sm ${primaryBtn}`}>
          {busy ? "Please wait…" : `Confirm issue${count > 1 ? ` (${count} books)` : ""}`}
        </Button>
      </Summary>

      {modalMember && (
        <IssueBooksModal
          key={modalMember.id} // a different key starts a fresh checklist for each member
          member={modalMember}
          books={books ?? []}
          categories={categories}
          maxLoans={MAX_LOANS}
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

/* ───────────── Return tab ───────────── */

function ReturnPanel({ books, categories, onToast, onBooksChanged }) {
  const [today] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState(null);
  const [modalBook, setModalBook] = useState(null); // the book whose borrowers are being shown
  const [loan, setLoan] = useState(null); // the loan picked for the Return summary
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState(false);

  const visible = books ? filterBooks(books, search, categoryId) : null;

  async function confirmReturn() {
    setBusy(true);
    try {
      const res = await returnLoan(loan.loanId);
      if (res.returnedLate) {
        const days = `${res.daysLate} ${res.daysLate === 1 ? "day" : "days"}`;
        let message = `Returned ${days} late. Fine of ${peso(res.fineAmount)}.`;
        if (paid && res.fineId) {
          try {
            await payFine(res.fineId);
            message += " Marked as paid.";
          } catch (err) {
            message += ` The book was returned, but the fine could not be marked paid: ${err.message}`;
          }
        }
        onToast({ message, severity: "warning" });
      } else {
        onToast({ message: "Book returned.", severity: "success" });
      }
      setLoan(null);
      onBooksChanged();
    } catch (err) {
      onToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
    }
  }

  const late = loan ? loan.daysLate > 0 : false;
  const pickedBookId = loan ? loan.id : null;

  return (
    <div className={gridClass}>
      <ListCard
        toolbar={
          <>
            <SearchField value={search} onChange={setSearch} placeholder="Search by title, author or ISBN" />
            <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
          </>
        }
      >
        {!books && <Spinner />}
        {visible && visible.length === 0 && <EmptyState icon={BookOpen} title="No books found" />}
        {visible &&
          visible.map((b) => {
            const out = b.totalCopies - b.availableCopies;
            return (
              <button key={b.id} type="button" onClick={() => setModalBook(b)} className={pickRow(pickedBookId === b.id)}>
                <BookCover seed={b.id} width={36} height={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#405B50]">{b.title}</p>
                  <p className="truncate text-xs text-[#91A39A]">{b.author} · {b.category}</p>
                </div>
                <Pill tone={out > 0 ? "warning" : "neutral"}>{out > 0 ? `${out} on loan` : "None on loan"}</Pill>
              </button>
            );
          })}
      </ListCard>

      <Summary title="Return summary">
        <SummaryLine label="Book" value={loan ? loan.title : "—"} />
        <SummaryLine label="Borrowed by" value={loan ? loan.member : "—"} />
        <SummaryLine label="Borrowed on" value={loan ? loan.borrowedAt : "—"} />
        <SummaryLine label="Due on" value={loan ? loan.dueDate : "—"} />
        <SummaryLine label="Returned on" value={fmt(today)} />
        <SummaryLine label="Days late" value={loan ? loan.daysLate : "—"} />
        <SummaryLine label={`Fine (${loan ? peso(loan.finePerDay) : "₱0.00"} per day)`} value={loan ? peso(loan.projectedFine) : "—"} danger={late} />
        <label className={`flex items-center gap-2 text-sm font-semibold text-[#526A60] ${late ? "" : "opacity-50"}`}>
          <input type="checkbox" checked={paid} disabled={!late} onChange={(e) => setPaid(e.target.checked)} className="h-4 w-4 accent-[#36AA91]" />
          Fine paid at the desk
        </label>
        {!loan && <p className="text-xs text-[#91A39A]">Click a book in the list, then pick the member who is returning it.</p>}
        <Button disabled={!loan || busy} onClick={confirmReturn} className={`mt-auto h-11 w-full text-sm ${primaryBtn}`}>
          {busy ? "Please wait…" : "Confirm return"}
        </Button>
      </Summary>

      {modalBook && (
        <ReturnLoanModal
          key={modalBook.id}
          book={modalBook}
          onCancel={() => setModalBook(null)}
          onConfirm={(picked) => {
            setLoan(picked);
            setPaid(false);
            setModalBook(null);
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
  const tab = params.get("tab") === "return" ? "return" : "issue";

  // The book list and the categories are loaded once here and shared by both tabs
  useEffect(() => {
    let ignore = false;
    getCategories()
      .then((data) => { if (!ignore) setCategories(data); })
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

  const panelProps = { books, categories, onToast: setToast, onBooksChanged: () => setBooksKey((k) => k + 1) };

  return (
    <div className="space-y-5">
      <PageHeader icon={ArrowLeftRight} eyebrow="Library operations" title="Issue & return" subtitle="Lend books to a member or take one back.">
        <FilterTabs
          value={tab}
          onChange={(key) => setParams(key === "return" ? { tab: "return" } : {})}
          options={[{ key: "issue", label: "Issue" }, { key: "return", label: "Return" }]}
        />
      </PageHeader>

      {error && <ErrorBanner title="Something went wrong" message={error} />}

      {tab === "issue" ? <IssuePanel {...panelProps} /> : <ReturnPanel {...panelProps} />}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}