import { useEffect, useState } from "react";
import { Archive, ArchiveRestore, BookOpen, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ListCard from "./ListCard";
import CategoryChips from "./CategoryChips";
import BookCover from "./BookCover";
import BookFormModal from "./BookFormModal";
import BookInfoModal from "./BookInfoModal";
import CategoriesModal from "./CategoriesModal";
import ConfirmDialog from "./ConfirmDialog";
import Toast from "./Toast";
import {
  EmptyState, ErrorBanner, FilterTabs, Pill, SearchInput, Spinner,
  dangerOutlineBtn, outlineBtn, primaryBtn, thClass,
} from "./kit";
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
  const [status, setStatus] = useState("all"); // all, active or archived (admin only)
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [catKey, setCatKey] = useState(0);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const [form, setForm] = useState(null); // { book } while Add/Edit is open (null book = adding)
  const [info, setInfo] = useState(null);
  const [target, setTarget] = useState(null); // book waiting for Archive confirmation
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let ignore = false;
    getCategories()
      .then((data) => { if (!ignore) setCategories(data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [catKey]);

  useEffect(() => {
    let ignore = false;
    getAllBooks()
      .then((data) => {
        if (ignore) return;
        setBooks(data);
        setError("");
      })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  async function run(action, book, close) {
    setBusy(true);
    try {
      const res = await action(book.id);
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" }); // e.g. the book has loan history
    } finally {
      setBusy(false);
      close(null);
      reload();
    }
  }

  const counts = {
    all: books?.length ?? 0,
    active: books?.filter((b) => !b.isArchived).length ?? 0,
    archived: books?.filter((b) => b.isArchived).length ?? 0,
  };
  const byStatus = (books ?? []).filter(
    (b) => status === "all" || (status === "active" ? !b.isArchived : b.isArchived),
  );
  const visible = books ? filterBooks(byStatus, search, categoryId) : null;
  const stop = (e) => e.stopPropagation(); // row buttons must not also open the information window

  return (
    <div className="space-y-5">
      {error && <ErrorBanner title="Unable to load books" message={error} />}

      <ListCard
        toolbar={
          <>
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-[240px] flex-1">
                <SearchInput value={search} onChange={setSearch} placeholder="Search by title, author or ISBN" />
              </div>
              {admin && books && (
                <FilterTabs
                  value={status}
                  onChange={setStatus}
                  options={[
                    { key: "all", label: "All", count: counts.all },
                    { key: "active", label: "Active", count: counts.active },
                    { key: "archived", label: "Archived", count: counts.archived },
                  ]}
                />
              )}
              {/* the two buttons always stay together, even when the toolbar wraps */}
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="outline" onClick={() => setCategoriesOpen(true)} className={`h-10 gap-2 px-4 text-sm font-bold ${outlineBtn}`}>
                  <Tags className="h-4 w-4" />
                  Edit categories
                </Button>
                <Button
                  disabled={categories.length === 0}
                  onClick={() => setForm({ book: null })}
                  className={`h-10 gap-2 whitespace-nowrap px-4 text-sm ${primaryBtn}`}
                >
                  <Plus className="h-4 w-4" />
                  Add book
                </Button>
              </div>
            </div>
            <CategoryChips categories={categories} value={categoryId} onChange={setCategoryId} />
          </>
        }
      >
        {!books && !error && <Spinner label="Loading the catalog..." />}
        {visible && visible.length === 0 && (
          <EmptyState icon={BookOpen} title="No books found" text="Try a different search, category or status." />
        )}

        {visible && visible.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className={thClass}>Book</th>
                <th className={thClass}>Category</th>
                <th className={thClass}>Copies free</th>
                <th className={thClass}>Status</th>
                <th className={`${thClass} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0]">
              {visible.map((b) => {
                const st = bookStatus(b);
                return (
                  <tr
                    key={b.id}
                    tabIndex={0}
                    onClick={() => setInfo(b)}
                    onKeyDown={(e) => e.key === "Enter" && setInfo(b)}
                    className={`cursor-pointer transition-colors hover:bg-[#FAFCFB] focus-visible:bg-[#F0F8F4] focus-visible:outline-none ${b.isArchived ? "opacity-70" : ""}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <BookCover seed={b.id} width={36} height={48} />
                        <div className="min-w-0">
                          <p className="max-w-[320px] truncate font-semibold text-[#405B50]">{b.title}</p>
                          <p className="truncate text-xs text-[#91A39A]">{b.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-[#71847A]">{b.category}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="font-extrabold tabular-nums text-[#29463C]">{b.availableCopies}</span>
                      <span className="text-xs text-[#91A39A]"> / {b.totalCopies}</span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4"><Pill tone={st.color}>{st.label}</Pill></td>
                    <td className="px-6 py-4" onClick={stop}>
                      <div className="flex justify-end gap-2">
                        {admin && b.isArchived ? (
                          <>
                            <Button variant="outline" size="sm" disabled={busy} className={`gap-1.5 ${outlineBtn}`}
                              onClick={() => run((id) => archiveBook(id, false), b, () => {})}>
                              <ArchiveRestore className="h-3.5 w-3.5" />Restore
                            </Button>
                            <Button variant="outline" size="sm" className={`gap-1.5 ${dangerOutlineBtn}`} onClick={() => setDeleting(b)}>
                              <Trash2 className="h-3.5 w-3.5" />Delete
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button variant="outline" size="sm" className={`gap-1.5 ${outlineBtn}`} onClick={() => setForm({ book: b })}>
                              <Pencil className="h-3.5 w-3.5" />Edit
                            </Button>
                            {admin && (
                              <Button variant="outline" size="sm" className={`gap-1.5 ${dangerOutlineBtn}`} onClick={() => setTarget(b)}>
                                <Archive className="h-3.5 w-3.5" />Archive
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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
      {categoriesOpen && (
        <CategoriesModal
          categories={categories}
          onClose={() => {
            setCategoriesOpen(false);
            reload(); // category names are shown in the book list
          }}
          onChanged={(message) => {
            setToast({ message, severity: "success" });
            setCatKey((k) => k + 1);
            setCategoryId(null); // the chosen filter may have been renamed or deleted
          }}
        />
      )}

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
    </div>
  );
}