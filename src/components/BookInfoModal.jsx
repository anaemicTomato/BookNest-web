import { Button, Chip } from "@mui/material";
import AppModal from "./AppModal";
import BookCover from "./BookCover";
import { bookStatus } from "../utils/books";

// Static information about one book. Nothing can be changed here.
export default function BookInfoModal({ book, onClose }) {
  const status = bookStatus(book);
  return (
    <AppModal
      title="Book information"
      onClose={onClose}
      closeOnBackdrop
      actions={<Button variant="outlined" onClick={onClose}>Close</Button>}
    >
      <div style={{ display: "flex", gap: 20 }}>
        <BookCover seed={book.id} width={110} height={150} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{book.title}</h3>
          <div style={{ color: "#5e6b66", marginBottom: 10 }}>{book.author}</div>
          <Chip size="small" label={status.label} color={status.color} />
        </div>
      </div>
      <div className="app-modal-facts" style={{ marginTop: 16 }}>
        <div className="app-modal-fact"><span>Category</span><span>{book.category}</span></div>
        <div className="app-modal-fact"><span>ISBN</span><span>{book.isbn}</span></div>
        <div className="app-modal-fact"><span>Total copies</span><span>{book.totalCopies}</span></div>
        <div className="app-modal-fact">
          <span>Available now</span>
          <span>{book.availableCopies} of {book.totalCopies}</span>
        </div>
        <div className="app-modal-fact">
          <span>On loan</span>
          <span>{book.totalCopies - book.availableCopies}</span>
        </div>
      </div>
    </AppModal>
  );
}
