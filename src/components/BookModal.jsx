import { useEffect, useState } from "react";
import { BookmarkPlus, BookOpen, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import BookCover from "./BookCover";
import { ErrorBanner, Notice, Pill, Spinner, outlineBtn, primaryBtn } from "./kit";
import { getBook, requestBorrow, reserveBook } from "../api/books";

// A member's view of one book, opened from the catalog or the dashboard.
// Borrow sends a request that staff approve. Reserve still works straight away.
// onToast(toast) lets the page show the result after this modal closes.
export default function BookModal({ bookId, onClose, onToast }) {
  const [closeRef, close] = useModalClose();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    getBook(bookId)
      .then((data) => {
        if (ignore) return;
        setBook(data);
        setError("");
      })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [bookId, reloadKey]);

  async function run(action) {
    setBusy(true);
    try {
      const res = await action(book.id);
      onToast({ message: res.message, severity: "success" });
    } catch (err) {
      onToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
      setReloadKey((k) => k + 1); // refresh, so the buttons match what the server now says
    }
  }

  let notice = null;
  let action = null;
  if (book) {
    if (book.hasLoan) {
      notice = <Notice tone="info">You currently have this book. Return it from My Books.</Notice>;
    } else if (book.hasPendingBorrow) {
      notice = <Notice tone="info">Borrow request sent. Staff will review it at the library desk.</Notice>;
    } else if (book.canBorrow) {
      notice = book.hasReservation ? <Notice tone="success">Your reserved copy is ready. Request to borrow it now.</Notice> : null;
      action = (
        <Button disabled={busy} onClick={() => run(requestBorrow)} className={`h-10 gap-2 px-5 text-sm ${primaryBtn}`}>
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <BookOpen className="h-4 w-4" />}
          Borrow book
        </Button>
      );
    } else if (book.hasReservation) {
      notice = <Notice>You are on the waiting list for this book.</Notice>;
    } else {
      notice = <Notice>No copy is available right now. Reserve it and you will be next in line when one comes back.</Notice>;
      action = (
        <Button disabled={busy} onClick={() => run(reserveBook)} className={`h-10 gap-2 px-5 text-sm ${primaryBtn}`}>
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <BookmarkPlus className="h-4 w-4" />}
          Reserve book
        </Button>
      );
    }
  }

  const facts = book
    ? [
        ["Category", book.category],
        ["ISBN", book.isbn],
        ["Copies", `${book.availableCopies} of ${book.totalCopies} available`],
      ]
    : [];

  return (
    <AppModal
      icon={BookOpen}
      title={book ? book.title : "Book details"}
      subtitle={book ? book.author : "Loading..."}
      onClose={onClose}
      closeRef={closeRef}
      closeOnBackdrop
      busy={busy}
      actions={
        <>
          <Button variant="outline" onClick={() => close(onClose)} className={`h-10 px-5 ${outlineBtn}`}>Close</Button>
          {action}
        </>
      }
    >
      {error && !book && <ErrorBanner title="Unable to load this book" message={error} />}
      {!book && !error && <Spinner label="Loading book..." />}
      {book && (
        <div className="space-y-4">
          <div className="flex gap-5">
            <BookCover seed={book.id} width={96} height={132} />
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-extrabold leading-snug text-[#203C34]">{book.title}</h3>
              <p className="mb-3 mt-1 text-sm text-[#84968D]">{book.author}</p>
              <Pill tone={book.canBorrow ? "success" : "danger"}>{book.canBorrow ? "Available" : "No copy available"}</Pill>
            </div>
          </div>
          <dl className="divide-y divide-[#E3ECE7] overflow-hidden rounded-lg border border-[#D5E3DC]">
            {facts.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between px-4 py-2.5 text-sm odd:bg-[#FAFCFB]">
                <dt className="text-xs font-semibold text-[#91A39A]">{label}</dt>
                <dd className="font-semibold text-[#405B50]">{value}</dd>
              </div>
            ))}
          </dl>
          {notice}
        </div>
      )}
    </AppModal>
  );
}
