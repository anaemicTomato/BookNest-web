import BookCover from "./BookCover";
import { Pill, cardClass } from "./kit";

// Clicking a card opens the book's modal (the page that owns the list decides what happens)
export default function BookCard({ book, onOpen }) {
  const available = book.availableCopies > 0;
  return (
    <button
      type="button"
      onClick={() => onOpen(book)}
      className={`${cardClass} group flex flex-col gap-3 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#B7DCD0] hover:shadow-[0_8px_24px_rgba(30,70,55,0.10)]`}
    >
      <BookCover seed={book.id} height={150} />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-extrabold leading-snug text-[#29463C] group-hover:text-[#269A7E]">
          {book.title}
        </p>
        <p className="mt-1 truncate text-xs text-[#91A39A]">{book.author}</p>
      </div>
      <div>
        <Pill tone={available ? "success" : "danger"}>{available ? "Available" : "Unavailable"}</Pill>
      </div>
    </button>
  );
}
