import { useEffect, useState } from "react";
import { Alert, Button, Checkbox, Chip, CircularProgress, IconButton } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AppModal from "./AppModal";
import BookCover from "./BookCover";
import BookInfoModal from "./BookInfoModal";
import CategoryChips from "./CategoryChips";
import SearchField from "./SearchField";
import { getOpenLoans } from "../api/staff";
import { bookStatus, filterBooks } from "../utils/books";
import "./PickModal.css";

// Staff or admin ticks the books a member wants to borrow.
// books are the non-archived books. initialIds are the books already picked for this member.
export default function IssueBooksModal({ member, books, categories, initialIds, maxLoans, onCancel, onConfirm }) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState(null);
  const [selected, setSelected] = useState(() => new Set(initialIds));
  const [borrowed, setBorrowed] = useState(null);   // ids of books this member already has (null while loading)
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
    return () => {
      ignore = true;
    };
  }, [member]);

  const room = Math.max(0, maxLoans - member.booksOut);   // how many more books this member may borrow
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
        title={`Issue books to ${member.fullName}`}
        subtitle={`${member.booksOut} ${member.booksOut === 1 ? "book" : "books"} out now. Tick the books they want to borrow.`}
        onClose={onCancel}
        maxWidth="md"
        flush
        actions={
          <>
            <span className="pick-foot">
              {selected.size} selected{room > 0 ? ` · up to ${room} allowed` : ""}
            </span>
            <Button variant="outlined" onClick={onCancel}>Cancel</Button>
            <Button variant="contained" disabled={selected.size === 0} onClick={() => onConfirm(books.filter((b) => selected.has(b.id)))}>
              Confirm
            </Button>
          </>
        }
      >
        <div className="pick-top">
          <SearchField value={search} onChange={setSearch} placeholder="Search by title, author or ISBN" />
          <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
          {room === 0 && (
            <Alert severity="warning">
              This member already has the maximum of {maxLoans} books out. They need to return one first.
            </Alert>
          )}
          {loadError && <Alert severity="error">{loadError}</Alert>}
        </div>

        <div className="pick-list">
          {!borrowed && <div className="pick-state"><CircularProgress /></div>}
          {borrowed && visible.length === 0 && <div className="pick-state">No books found.</div>}
          {borrowed &&
            visible.map((b) => {
              const on = selected.has(b.id);
              const has = borrowed.has(b.id);
              const canTick = !has && b.availableCopies > 0 && (on || selected.size < room);
              const status = bookStatus(b);
              return (
                <label key={b.id} className={`pick-row${on ? " pick-row-on" : ""}${canTick || on ? "" : " pick-row-off"}`}>
                  <Checkbox
                    checked={on}
                    disabled={!canTick && !on}
                    onChange={() => toggle(b.id)}
                    slotProps={{ input: { "aria-label": `Select ${b.title}` } }}
                  />
                  <BookCover seed={b.id} width={36} height={48} />
                  <div className="pick-grow">
                    <strong>{b.title}</strong>
                    <span className="pick-muted">
                      {b.author} · {b.category} · {b.availableCopies} of {b.totalCopies} copies available
                    </span>
                  </div>
                  {has ? (
                    <Chip size="small" color="info" label="Already borrowed" />
                  ) : (
                    <Chip size="small" color={status.color} label={status.label} />
                  )}
                  <IconButton
                    size="small"
                    aria-label={`Information about ${b.title}`}
                    onClick={(e) => {
                      e.preventDefault();   // do not tick the box
                      setInfo(b);
                    }}
                  >
                    <InfoOutlinedIcon fontSize="small" />
                  </IconButton>
                </label>
              );
            })}
        </div>
      </AppModal>
      {info && <BookInfoModal book={info} onClose={() => setInfo(null)} />}
    </>
  );
}
