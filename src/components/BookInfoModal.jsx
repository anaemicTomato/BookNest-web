import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import BookCover from "./BookCover";
import { Pill, outlineBtn } from "./kit";
import { bookStatus } from "../utils/books";

// Static information about one book. Nothing can be changed here.
export default function BookInfoModal({ book, onClose }) {
  const [closeRef, close] = useModalClose();
  const status = bookStatus(book);
  const facts = [
    ["Category", book.category],
    ["ISBN", book.isbn],
    ["Total copies", book.totalCopies],
    ["Available now", `${book.availableCopies} of ${book.totalCopies}`],
    ["On loan", book.totalCopies - book.availableCopies],
  ];

  return (
    <AppModal
      icon={BookOpen}
      title="Book information"
      subtitle="Details about this book."
      onClose={onClose}
      closeRef={closeRef}
      closeOnBackdrop
      actions={
        <Button variant="outline" onClick={() => close(onClose)} className={`h-10 px-5 ${outlineBtn}`}>Close</Button>
      }
    >
      <div className="flex gap-5">
        <BookCover seed={book.id} width={96} height={132} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-extrabold leading-snug text-[#203C34]">{book.title}</h3>
          <p className="mb-3 mt-1 text-sm text-[#84968D]">{book.author}</p>
          <Pill tone={status.color}>{status.label}</Pill>
        </div>
      </div>

      <dl className="mt-5 divide-y divide-[#E3ECE7] overflow-hidden rounded-lg border border-[#D5E3DC]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between px-4 py-2.5 text-sm odd:bg-[#FAFCFB]">
            <dt className="text-xs font-semibold text-[#91A39A]">{label}</dt>
            <dd className="font-semibold text-[#405B50]">{value}</dd>
          </div>
        ))}
      </dl>
    </AppModal>
  );
}