import { useState } from "react";
import { Barcode, BookPlus, BookText, Copy, LoaderCircle, SquarePen, Tag, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { ErrorBanner, Field, IconInput, IconSelect, outlineBtn, primaryBtn } from "./kit";
import { addBook, updateBook } from "../api/staff";

// Add a book (book = null) or edit one. The parent mounts it only while open, so the form starts fresh.
export default function BookFormModal({ book, categories, onClose, onSaved }) {
  const editing = Boolean(book);
  const [closeRef, close] = useModalClose();
  const [form, setForm] = useState({
    title: book?.title ?? "",
    author: book?.author ?? "",
    isbn: book?.isbn ?? "",
    categoryId: book?.categoryId ?? categories[0]?.id ?? "",
    totalCopies: book?.totalCopies ?? 1,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = { ...form, categoryId: Number(form.categoryId), totalCopies: Number(form.totalCopies) };
    try {
      const res = editing ? await updateBook(book.id, body) : await addBook(body);
      close(() => onSaved(res.message));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <AppModal
      icon={editing ? SquarePen : BookPlus}
      title={editing ? "Edit book" : "Add book"}
      subtitle={editing ? "Update this book's details." : "Add a new book to the library catalog."}
      onClose={onClose}
      closeRef={closeRef}
      busy={saving}
      actions={
        <>
          <Button variant="outline" onClick={() => close(onClose)} disabled={saving} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
          <Button type="submit" form="book-form" disabled={saving} className={`h-10 px-5 text-sm ${primaryBtn}`}>
            {saving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Save book
          </Button>
        </>
      }
    >
      <form id="book-form" onSubmit={handleSubmit} className="grid grid-cols-2 gap-x-4 gap-y-5">
        {error && <div className="col-span-2"><ErrorBanner message={error} /></div>}

        <Field id="book-title" label="Title" className="col-span-2">
          <IconInput icon={BookText} id="book-title" value={form.title} onChange={change("title")} placeholder="e.g. Noli Me Tangere" required autoFocus />
        </Field>
        <Field id="book-author" label="Author" className="col-span-2 sm:col-span-1">
          <IconInput icon={UserRound} id="book-author" value={form.author} onChange={change("author")} placeholder="Author name" required />
        </Field>
        <Field id="book-isbn" label="ISBN" className="col-span-2 sm:col-span-1">
          <IconInput icon={Barcode} id="book-isbn" value={form.isbn} onChange={change("isbn")} placeholder="978-..." required />
        </Field>
        <Field id="book-category" label="Category" className="col-span-2 sm:col-span-1">
          <IconSelect icon={Tag} id="book-category" value={form.categoryId} onChange={change("categoryId")} required>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </IconSelect>
        </Field>
        <Field id="book-copies" label="Copies" className="col-span-2 sm:col-span-1">
          <IconInput icon={Copy} id="book-copies" type="number" min={1} value={form.totalCopies} onChange={change("totalCopies")} required />
        </Field>
      </form>
    </AppModal>
  );
}