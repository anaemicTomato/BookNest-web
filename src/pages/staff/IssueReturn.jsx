import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Alert, Avatar, Button, Checkbox, Chip, CircularProgress, FormControlLabel, IconButton, Paper, Tab, Tabs,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PageHeader from "../../components/PageHeader";
import BookCover from "../../components/BookCover";
import ListCard from "../../components/ListCard";
import SearchField from "../../components/SearchField";
import CategoryChips from "../../components/CategoryChips";
import IssueBooksModal from "../../components/IssueBooksModal";
import ReturnLoanModal from "../../components/ReturnLoanModal";
import Toast from "../../components/Toast";
import { getCategories } from "../../api/books";
import { getAllBooks, getStaffMembers, issueBook, payFine, returnLoan } from "../../api/staff";
import { filterBooks } from "../../utils/books";
import { peso } from "../../utils/loans";
import "./IssueReturn.css";

// These two must match LoanSettings in appsettings.json on the API
const LOAN_DAYS = 14;
const MAX_LOANS = 5;

const fmt = (date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const initials = (name) =>
  name.split(" ").slice(0, 2).map((word) => word[0]).join("");

function SummaryLine({ label, value, danger }) {
  return (
    <div className="staff-issue-line">
      <span className="staff-issue-muted">{label}</span>
      <strong className={danger ? "staff-issue-danger" : undefined}>{value}</strong>
    </div>
  );
}

/* ───────────── Issue tab ───────────── */

function IssuePanel({ books, categories, onToast, onBooksChanged }) {
  const [today] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [members, setMembers] = useState(null);
  const [membersKey, setMembersKey] = useState(0);
  const [error, setError] = useState("");
  const [modalMember, setModalMember] = useState(null);   // member whose books are being picked
  const [selection, setSelection] = useState(null);       // { member, books } shown in the Loan summary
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
        .catch((err) => {
          if (!ignore) setError(err.message);
        });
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
    <div className="staff-issue-grid">
      <ListCard
        className="staff-issue-list"
        toolbar={<SearchField value={search} onChange={setSearch} placeholder="Search by name, email or member ID" />}
      >
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        {!members && !error && <div className="list-card-state"><CircularProgress /></div>}
        {members && members.length === 0 && <div className="list-card-state">No members found.</div>}
        {members &&
          members.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`staff-issue-row${selectedMemberId === m.id ? " is-picked" : ""}`}
              disabled={!m.isActive}
              onClick={() => setModalMember(m)}
            >
              <Avatar sx={{ width: 36, height: 36, bgcolor: "#4bc3a8", fontSize: 13, fontWeight: 700 }}>
                {initials(m.fullName)}
              </Avatar>
              <div className="staff-issue-grow">
                <strong>{m.fullName}</strong>
                <span className="staff-issue-muted">{m.email}</span>
              </div>
              {m.isActive ? (
                <Chip size="small" label={`${m.booksOut} books out`} color="info" />
              ) : (
                <Chip size="small" label="Deactivated" />
              )}
            </button>
          ))}
      </ListCard>

      <Paper elevation={0} className="staff-issue-card staff-issue-summary">
        <h2>Loan summary</h2>
        <SummaryLine label="Member" value={selection ? selection.member.fullName : "—"} />
        {selection ? (
          <ul className="staff-issue-books" aria-label="Books to issue">
            {selection.books.map((b) => (
              <li key={b.id}>
                <span>
                  <strong>{b.title}</strong>
                  <span className="staff-issue-muted">{b.author}</span>
                </span>
                <IconButton size="small" aria-label={`Remove ${b.title}`} onClick={() => removeBook(b.id)} disabled={busy}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </li>
            ))}
          </ul>
        ) : (
          <SummaryLine label="Books" value="—" />
        )}
        <SummaryLine label="Issue date" value={fmt(today)} />
        <SummaryLine label="Due date" value={fmt(due)} />
        {unpaid > 0 && (
          <Alert severity="warning">
            Unpaid fine of {peso(unpaid)}. Ask the member to pay it at the desk.
          </Alert>
        )}
        {!selection && <p className="staff-issue-hint">Click a member in the list, then tick the books they want to borrow.</p>}
        <Button variant="contained" size="large" disabled={count === 0 || busy} onClick={confirmIssue}>
          {busy ? "Please wait…" : `Confirm issue${count > 1 ? ` (${count} books)` : ""}`}
        </Button>
      </Paper>

      {modalMember && (
        <IssueBooksModal
          // a different key starts a fresh checklist for each member
          key={modalMember.id}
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
  const [modalBook, setModalBook] = useState(null);   // the book whose borrowers are being shown
  const [loan, setLoan] = useState(null);             // the loan picked for the Return summary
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
    <div className="staff-issue-grid">
      <ListCard
        className="staff-issue-list"
        toolbar={
          <>
            <SearchField value={search} onChange={setSearch} placeholder="Search by title, author or ISBN" />
            <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
          </>
        }
      >
        {!books && <div className="list-card-state"><CircularProgress /></div>}
        {visible && visible.length === 0 && <div className="list-card-state">No books found.</div>}
        {visible &&
          visible.map((b) => {
            const out = b.totalCopies - b.availableCopies;
            return (
              <button
                key={b.id}
                type="button"
                className={`staff-issue-row${pickedBookId === b.id ? " is-picked" : ""}`}
                onClick={() => setModalBook(b)}
              >
                <BookCover seed={b.id} width={36} height={48} />
                <div className="staff-issue-grow">
                  <strong>{b.title}</strong>
                  <span className="staff-issue-muted">{b.author} · {b.category}</span>
                </div>
                <Chip
                  size="small"
                  color={out > 0 ? "warning" : "default"}
                  label={out > 0 ? `${out} on loan` : "None on loan"}
                />
              </button>
            );
          })}
      </ListCard>

      <Paper elevation={0} className="staff-issue-card staff-issue-summary">
        <h2>Return summary</h2>
        <SummaryLine label="Book" value={loan ? loan.title : "—"} />
        <SummaryLine label="Borrowed by" value={loan ? loan.member : "—"} />
        <SummaryLine label="Borrowed on" value={loan ? loan.borrowedAt : "—"} />
        <SummaryLine label="Due on" value={loan ? loan.dueDate : "—"} />
        <SummaryLine label="Returned on" value={fmt(today)} />
        <SummaryLine label="Days late" value={loan ? loan.daysLate : "—"} />
        <SummaryLine
          label={`Fine (${loan ? peso(loan.finePerDay) : "₱0.00"} per day)`}
          value={loan ? peso(loan.projectedFine) : "—"}
          danger={late}
        />
        <FormControlLabel
          control={<Checkbox checked={paid} onChange={(e) => setPaid(e.target.checked)} />}
          label="Fine paid at the desk"
          disabled={!late}
        />
        {!loan && <p className="staff-issue-hint">Click a book in the list, then pick the member who is returning it.</p>}
        <Button variant="contained" size="large" disabled={!loan || busy} onClick={confirmReturn}>
          {busy ? "Please wait…" : "Confirm return"}
        </Button>
      </Paper>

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
  const tab = params.get("tab") === "return" ? 1 : 0;

  // The book list and the categories are loaded once here and shared by both tabs
  useEffect(() => {
    let ignore = false;
    getCategories()
      .then((data) => {
        if (!ignore) setCategories(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    getAllBooks()
      .then((data) => {
        if (ignore) return;
        setBooks(data.filter((b) => !b.isArchived));
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [booksKey]);

  const panelProps = {
    books,
    categories,
    onToast: setToast,
    onBooksChanged: () => setBooksKey((k) => k + 1),
  };

  return (
    <>
      <PageHeader title="Issue / Return" subtitle="Lend books to a member or take one back." />

      {error && <Alert severity="error">{error}</Alert>}

      <Tabs
        value={tab}
        onChange={(_, value) => setParams(value === 1 ? { tab: "return" } : {})}
        className="staff-issue-tabs"
      >
        <Tab label="Issue" />
        <Tab label="Return" />
      </Tabs>

      {tab === 0 ? <IssuePanel {...panelProps} /> : <ReturnPanel {...panelProps} />}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
