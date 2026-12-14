import { useEffect, useState } from "react";
import { ArrowLeftRight, BookOpen, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import BookCover from "./BookCover";
import BookInfoModal from "./BookInfoModal";
import CategoryChips from "./CategoryChips";
import SearchField from "./SearchField";
import { EmptyState, ErrorBanner, Notice, Pill, Spinner, outlineBtn, pickRow, primaryBtn } from "./kit";
import { getOpenLoans } from "../api/staff";
import { bookStatus, filterBooks } from "../utils/books";

// Staff or admin ticks the books a member wants to borrow.
// books are the non-archived books. initialIds are the books already picked for this member.
export default function IssueBooksModal({ member, books, categories, initialIds, maxLoans, onCancel, onConfirm }) {
  const [closeRef, close] = useModalClose();
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState(null);
  const [selected, setSelected] = useState(() => new Set(initialIds));
  const [borrowed, setBorrowed] = useState(null); // ids of books this member already has (null while loading)
  const [loadError, setLoadError] = useState("");
  const [info, setInfo] = useState(null);

  // Books the member already has out cannot be ticked again
  useEffect(() => {
    let ignore = false;
    getOpenLoans(member.fullName)
      .then((loans) => {
        if (!ignore) setBorrowed(new Set(loans.filter((l) => l.memberId === member.id).map((l) => l.id)));
      })
      .catch((err) => {
        if (ignore) return;
        setLoadError(err.message);
        setBorrowed(new Set());
      });
    return () => { ignore = true; };
  }, [member]);

  const room = Math.max(0, maxLoans - member.booksOut); // how many more books this member may borrow
  const visible = filterBooks(books, search, categoryId);

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <>
      <AppModal
        icon={ArrowLeftRight}
        title={`Issue books to ${member.fullName}`}
        subtitle={`${member.booksOut} ${member.booksOut === 1 ? "book" : "books"} out now. Tick the books they want to borrow.`}
        onClose={onCancel}
        closeRef={closeRef}
        maxWidth="md"
        flush
        actions={
          <>
            <span className="mr-auto text-xs font-semibold text-[#84968D]">
              {selected.size} selected{room > 0 ? ` · up to ${room} allowed` : ""}
            </span>
            <Button variant="outline" onClick={() => close(onCancel)} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
            <Button
              disabled={selected.size === 0}
              onClick={() => close(() => onConfirm(books.filter((b) => selected.has(b.id))))}
              className={`h-10 px-5 text-sm ${primaryBtn}`}
            >
              Confirm
            </Button>
          </>
        }
      >
        <div className="space-y-3 border-b border-[#EEF3F0] px-6 py-4">
          <SearchField value={search} onChange={setSearch} placeholder="Search by title, author or ISBN" />
          <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
          {room === 0 && <Notice>This member already has the maximum of {maxLoans} books out. They need to return one first.</Notice>}
          {loadError && <ErrorBanner message={loadError} />}
        </div>

        <div>
          {!borrowed && <Spinner />}
          {borrowed && visible.length === 0 && <EmptyState icon={BookOpen} title="No books found" />}
          {borrowed &&
            visible.map((b) => {
              const on = selected.has(b.id);
              const has = borrowed.has(b.id);
              const canTick = !has && b.availableCopies > 0 && (on || selected.size < room);
              const status = bookStatus(b);
              return (
                <label key={b.id} className={`${pickRow(on)} ${canTick || on ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}>
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={!canTick && !on}
                    onChange={() => toggle(b.id)}
                    aria-label={`Select ${b.title}`}
                    className="h-4 w-4 shrink-0 accent-[#36AA91]"
                  />
                  <BookCover seed={b.id} width={36} height={48} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#405B50]">{b.title}</p>
                    <p className="truncate text-xs text-[#91A39A]">
                      {b.author} · {b.category} · {b.availableCopies} of {b.totalCopies} copies available
                    </p>
                  </div>
                  {has ? <Pill tone="info">Already borrowed</Pill> : <Pill tone={status.color}>{status.label}</Pill>}
                  <button
                    type="button"
                    aria-label={`Information about ${b.title}`}
                    onClick={(e) => {
                      e.preventDefault(); // do not tick the box
                      setInfo(b);
                    }}
                    className="rounded-lg p-1.5 text-[#9AADA6] hover:bg-[#F0F8F4] hover:text-[#36AA91]"
                  >
                    <Info className="h-4 w-4" />
                  </button>
                </label>
              );
            })}
        </div>
      </AppModal>
      {info && <BookInfoModal book={info} onClose={() => setInfo(null)} />}
    </>
  );
}