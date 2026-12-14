import { useState } from "react";
import { Check, Pencil, Plus, Tags, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AppModal, { useModalClose } from "./AppModal";
import { EmptyState, ErrorBanner, Pill, dangerOutlineBtn, inputClass, outlineBtn, primaryBtn } from "./kit";
import { addCategory, deleteCategory, renameCategory } from "../api/staff";

// Add, rename and delete book categories. A category that still has books cannot be deleted.
// Everything stays inside this one modal (no nested dialogs): renaming and delete confirmation happen in the row.
// categories = [{ id, name, bookCount }]. onChanged(message) runs after each change so the page reloads them.
export default function CategoriesModal({ categories, onClose, onChanged }) {
  const [closeRef, close] = useModalClose();
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [confirmId, setConfirmId] = useState(null); // row asking "Delete?"
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action, afterOk) {
    setBusy(true);
    setError("");
    try {
      const res = await action();
      afterOk?.();
      onChanged(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const add = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    run(() => addCategory(newName.trim()), () => setNewName(""));
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!editName.trim()) return;
    run(() => renameCategory(editId, editName.trim()), () => setEditId(null));
  };

  return (
    <AppModal
      icon={Tags}
      title="Edit categories"
      subtitle="Add, rename or delete book categories. Only empty categories can be deleted."
      onClose={onClose}
      closeRef={closeRef}
      closeOnBackdrop
      busy={busy}
      flush
      actions={<Button variant="outline" onClick={() => close(onClose)} className={`h-10 px-5 ${outlineBtn}`}>Close</Button>}
    >
      <form onSubmit={add} className="flex gap-2 border-b border-[#EEF3F0] px-6 py-4">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New category name"
          maxLength={100}
          aria-label="New category name"
          disabled={busy}
          className={`${inputClass} flex-1`}
        />
        <Button type="submit" disabled={busy || !newName.trim()} className={`h-10 gap-2 px-4 text-sm ${primaryBtn}`}>
          <Plus className="h-4 w-4" />Add
        </Button>
      </form>

      {error && <div className="px-6 pt-4"><ErrorBanner message={error} /></div>}

      {categories.length === 0 ? (
        <EmptyState icon={Tags} title="No categories yet" text="Add the first one above." />
      ) : (
        <ul className="divide-y divide-[#EEF3F0]">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-6 py-3">
              {editId === c.id ? (
                <form onSubmit={saveEdit} className="flex flex-1 items-center gap-2">
                  <Input
                    autoFocus
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={100}
                    aria-label="Category name"
                    disabled={busy}
                    className={`${inputClass} flex-1`}
                  />
                  <Button type="submit" size="sm" disabled={busy || !editName.trim()} className={`gap-1.5 text-xs ${primaryBtn}`}>
                    <Check className="h-3.5 w-3.5" />Save
                  </Button>
                  <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setEditId(null)} className={`gap-1.5 ${outlineBtn}`}>
                    <X className="h-3.5 w-3.5" />Cancel
                  </Button>
                </form>
              ) : (
                <>
                  <p className="min-w-0 flex-1 truncate font-semibold text-[#405B50]">{c.name}</p>
                  <Pill tone={c.bookCount > 0 ? "info" : "neutral"}>{c.bookCount} {c.bookCount === 1 ? "book" : "books"}</Pill>
                  {confirmId === c.id ? (
                    <>
                      <span className="text-xs font-semibold text-red-600">Delete?</span>
                      <Button size="sm" variant="outline" disabled={busy} className={`gap-1.5 ${dangerOutlineBtn}`}
                        onClick={() => run(() => deleteCategory(c.id), () => setConfirmId(null))}>
                        Yes, delete
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} className={outlineBtn} onClick={() => setConfirmId(null)}>No</Button>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="outline" disabled={busy} className={`gap-1.5 ${outlineBtn}`}
                        onClick={() => { setEditId(c.id); setEditName(c.name); setConfirmId(null); setError(""); }}>
                        <Pencil className="h-3.5 w-3.5" />Edit
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy || c.bookCount > 0} className={`gap-1.5 ${dangerOutlineBtn}`}
                        title={c.bookCount > 0 ? "Only empty categories can be deleted" : "Delete category"}
                        onClick={() => { setConfirmId(c.id); setEditId(null); setError(""); }}>
                        <Trash2 className="h-3.5 w-3.5" />Delete
                      </Button>
                    </>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </AppModal>
  );
}
