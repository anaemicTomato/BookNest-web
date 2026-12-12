import { useEffect, useState } from "react";
import { BookOpen, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { EmptyState, ErrorBanner, Initials, Pill, Spinner, outlineBtn, pickRow, primaryBtn } from "./kit";
import { getOpenLoans } from "../api/staff";

// Shows who has borrowed one book. Staff or admin clicks the member who is bringing it back.
export default function ReturnLoanModal({ book, onCancel, onConfirm }) {
  const [closeRef, close] = useModalClose();
  const [loans, setLoans] = useState(null);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    let ignore = false;
    // The ISBN finds this book's loans. The id check drops any other book whose ISBN contains the same text.
    getOpenLoans(book.isbn)
      .then((rows) => { if (!ignore) setLoans(rows.filter((l) => l.id === book.id)); })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setLoans([]);
      });
    return () => { ignore = true; };
  }, [book]);

  return (
    <AppModal
      icon={Undo2}
      title="Who is returning this book?"
      subtitle={`${book.title} · ${book.author}`}
      onClose={onCancel}
      closeRef={closeRef}
      flush
      actions={
        <>
          <Button variant="outline" onClick={() => close(onCancel)} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
          <Button disabled={!picked} onClick={() => close(() => onConfirm(picked))} className={`h-10 px-5 text-sm ${primaryBtn}`}>Confirm</Button>
        </>
      }
    >
      {error && <div className="px-6 py-4"><ErrorBanner message={error} /></div>}
      {!loans && <Spinner />}
      {loans && loans.length === 0 && !error && (
        <EmptyState icon={BookOpen} title="Nothing to return" text="Nobody has borrowed this book right now." />
      )}
      {loans &&
        loans.map((l) => {
          const on = picked?.loanId === l.loanId;
          return (
            <button key={l.loanId} type="button" aria-pressed={on} onClick={() => setPicked(l)} className={pickRow(on)}>
              <Initials name={l.member} small />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#405B50]">{l.member}</p>
                <p className="truncate text-xs text-[#91A39A]">Borrowed on {l.borrowedAt} · Due on {l.dueDate}</p>
              </div>
              <Pill tone={l.daysLate > 0 ? "danger" : "success"}>
                {l.daysLate > 0 ? `${l.daysLate} ${l.daysLate === 1 ? "day" : "days"} late` : "On time"}
              </Pill>
            </button>
          );
        })}
    </AppModal>
  );
}