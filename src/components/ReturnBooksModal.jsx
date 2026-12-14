import { useEffect, useState } from "react";
import { BookOpen, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import BookCover from "./BookCover";
import { EmptyState, ErrorBanner, Pill, Spinner, outlineBtn, pickRow, primaryBtn } from "./kit";
import { getOpenLoans } from "../api/staff";
import { peso } from "../utils/loans";

// Staff or admin ticks the books a member is giving back (same flow as issuing).
// initialIds are the loans already picked for this member.
export default function ReturnBooksModal({ member, initialIds, onCancel, onConfirm }) {
  const [closeRef, close] = useModalClose();
  const [loans, setLoans] = useState(null); // this member's open loans (null while loading)
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(() => new Set(initialIds));

  useEffect(() => {
    let ignore = false;
    getOpenLoans(member.fullName)
      .then((data) => { if (!ignore) setLoans(data.filter((l) => l.memberId === member.id)); })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setLoans([]);
      });
    return () => { ignore = true; };
  }, [member]);

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <AppModal
      icon={Undo2}
      title={`Return books from ${member.fullName}`}
      subtitle="Tick the books they are giving back."
      onClose={onCancel}
      closeRef={closeRef}
      maxWidth="md"
      flush
      actions={
        <>
          <span className="mr-auto text-xs font-semibold text-[#84968D]">{selected.size} selected</span>
          <Button variant="outline" onClick={() => close(onCancel)} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
          <Button
            disabled={selected.size === 0}
            onClick={() => close(() => onConfirm(loans.filter((l) => selected.has(l.loanId))))}
            className={`h-10 px-5 text-sm ${primaryBtn}`}
          >
            Confirm
          </Button>
        </>
      }
    >
      {error && <div className="p-5"><ErrorBanner message={error} /></div>}
      {!loans && <Spinner />}
      {loans && loans.length === 0 && !error && <EmptyState icon={BookOpen} title="No books to return" text="This member has no books out." />}
      {loans &&
        loans.map((l) => {
          const on = selected.has(l.loanId);
          return (
            <label key={l.loanId} className={`${pickRow(on)} cursor-pointer`}>
              <input
                type="checkbox"
                checked={on}
                onChange={() => toggle(l.loanId)}
                aria-label={`Select ${l.title}`}
                className="h-4 w-4 shrink-0 accent-[#36AA91]"
              />
              <BookCover seed={l.id} width={36} height={48} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#405B50]">{l.title}</p>
                <p className="truncate text-xs text-[#91A39A]">{l.author} · Borrowed {l.borrowedAt} · Due {l.dueDate}</p>
              </div>
              {l.daysLate > 0 ? (
                <Pill tone="danger">{l.daysLate} {l.daysLate === 1 ? "day" : "days"} late · {peso(l.projectedFine)}</Pill>
              ) : (
                <Pill tone="success">On time</Pill>
              )}
            </label>
          );
        })}
    </AppModal>
  );
}
