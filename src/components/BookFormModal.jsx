import { useState } from "react";
import { Alert, Button, MenuItem, TextField } from "@mui/material";
import AppModal from "./AppModal";
import { addBook, updateBook } from "../api/staff";

// Add a book (book = null) or edit one. The parent mounts it only while it is open,
// so the form always starts fresh.
export default function BookFormModal({ book, categories, onClose, onSaved }) {
  const editing = Boolean(book);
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
      onSaved(res.message);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <AppModal
      title={editing ? "Edit book" : "Add book"}
      onClose={onClose}
      busy={saving}
      actions={
        <>
          <Button variant="outlined" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="book-form" variant="contained" disabled={saving}>
            {saving ? "Saving…" : "Save book"}
          </Button>
        </>
      }
    >
      <form id="book-form" className="app-modal-form" onSubmit={handleSubmit}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Title" value={form.title} onChange={change("title")} required fullWidth autoFocus />
        <TextField label="Author" value={form.author} onChange={change("author")} required fullWidth />
        <TextField label="ISBN" value={form.isbn} onChange={change("isbn")} required fullWidth />
        <TextField select label="Category" value={form.categoryId} onChange={change("categoryId")} required fullWidth>
          {categories.map((c) => (
            <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
          ))}
        </TextField>
        <TextField
          label="Copies"
          type="number"
          value={form.totalCopies}
          onChange={change("totalCopies")}
          slotProps={{ htmlInput: { min: 1 } }}
          required
          fullWidth
        />
      </form>
    </AppModal>
  );
}
