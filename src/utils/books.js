// Small helpers shared by the book screens (Manage Books, Issue, Return).

export function bookStatus(book) {
  if (book.isArchived) return { label: "Archived", color: "default" };
  if (book.availableCopies === 0) return { label: "All on loan", color: "warning" };
  return { label: "Available", color: "success" };
}

// Search text (title, author or ISBN) and an optional category id. Used by every book list.
export function filterBooks(books, term, categoryId) {
  const text = term.trim().toLowerCase();
  return books.filter(
    (b) =>
      (categoryId === null || b.categoryId === categoryId) &&
      (!text ||
        b.title.toLowerCase().includes(text) ||
        b.author.toLowerCase().includes(text) ||
        (b.isbn ?? "").toLowerCase().includes(text)),
  );
}
