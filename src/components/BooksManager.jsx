import { useEffect, useState } from "react";
import {
  Alert, Button, Chip, CircularProgress, Table, TableBody, TableCell, TableHead, TableRow,
} from "@mui/material";
import ListCard from "./ListCard";
import SearchField from "./SearchField";
import CategoryChips from "./CategoryChips";
import BookFormModal from "./BookFormModal";
import BookInfoModal from "./BookInfoModal";
import ConfirmDialog from "./ConfirmDialog";
import Toast from "./Toast";
import { getCategories } from "../api/books";
import { getAllBooks } from "../api/staff";
import { archiveBook, deleteBook } from "../api/admin";
import { bookStatus, filterBooks } from "../utils/books";

// The Manage Books list used by both the staff and the admin page. An admin also gets Archive, Restore and Delete.
export default function BooksManager({ admin = false }) {
  const [books, setBooks] = useState(null);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState(null);       // { book } while the Add/Edit window is open (book is null when adding)
  const [info, setInfo] = useState(null);       // the book shown in the information window
  const [target, setTarget] = useState(null);   // book waiting for Archive confirmation
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let ignore = false;
    getCategories()
      .then((data) => {
        if (!ignore) setCategories(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    getAllBooks()
      .then((data) => {
        if (ignore) return;
        setBooks(data);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);
  const visible = books ? filterBooks(books, search, categoryId) : null;

  async function run(action, book, close) {
    setBusy(true);
    try {
      const res = await action(book.id);
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" });   // e.g. the book has loan history
    } finally {
      setBusy(false);
      close(null);
      reload();
    }
  }

  const stop = (e) => e.stopPropagation();   // buttons inside a row must not also open the information window

  return (
    <>
      {error && <Alert severity="error">{error}</Alert>}

      <ListCard
        toolbar={
          <>
            <div className="list-card-row">
              <SearchField value={search} onChange={setSearch} placeholder="Search by title, author or ISBN" />
              <Button variant="contained" disabled={categories.length === 0} onClick={() => setForm({ book: null })}>
                Add book
              </Button>
            </div>
            <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
          </>
        }
      >
        {!books && !error && <div className="list-card-state"><CircularProgress /></div>}
        {visible && visible.length === 0 && <div className="list-card-state">No books found.</div>}
        {visible && visible.length > 0 && (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Book</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Copies free</TableCell>
                <TableCell>Status</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {visible.map((b) => {
                const status = bookStatus(b);
                return (
                  <TableRow
                    key={b.id}
                    className="list-card-click"
                    tabIndex={0}
                    onClick={() => setInfo(b)}
                    onKeyDown={(e) => e.key === "Enter" && setInfo(b)}
                  >
                    <TableCell>
                      <strong className="list-card-title">{b.title}</strong>
                      <span className="list-card-muted">{b.author}</span>
                    </TableCell>
                    <TableCell>{b.category}</TableCell>
                    <TableCell>{b.availableCopies} / {b.totalCopies}</TableCell>
                    <TableCell><Chip size="small" label={status.label} color={status.color} /></TableCell>
                    <TableCell align="right" onClick={stop}>
                      <div className="list-card-actions">
                        {admin && b.isArchived ? (
                          <>
                            <Button size="small" variant="outlined" disabled={busy}
                              onClick={() => run((id) => archiveBook(id, false), b, () => {})}>
                              Restore
                            </Button>
                            <Button size="small" variant="outlined" color="error" onClick={() => setDeleting(b)}>
                              Delete
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button size="small" variant="outlined" onClick={() => setForm({ book: b })}>
                              Edit
                            </Button>
                            {admin && (
                              <Button size="small" variant="outlined" color="error" onClick={() => setTarget(b)}>
                                Archive
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </ListCard>

      {form && (
        <BookFormModal
          book={form.book}
          categories={categories}
          onClose={() => setForm(null)}
          onSaved={(message) => {
            setForm(null);
            setToast({ message, severity: "success" });
            reload();
          }}
        />
      )}
      {info && <BookInfoModal book={info} onClose={() => setInfo(null)} />}

      <ConfirmDialog
        open={Boolean(target)}
        title="Archive this book?"
        message={`"${target?.title ?? ""}" will be hidden from the catalog. Its loan history is kept and you can restore it later.`}
        confirmLabel="Archive"
        busy={busy}
        onConfirm={() => run((id) => archiveBook(id, true), target, setTarget)}
        onCancel={() => setTarget(null)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this book?"
        message={`Are you really sure you want to delete "${deleting?.title ?? ""}"? It will be removed for good and this cannot be undone.`}
        confirmLabel="Yes, delete"
        danger
        busy={busy}
        onConfirm={() => run(deleteBook, deleting, setDeleting)}
        onCancel={() => setDeleting(null)}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
