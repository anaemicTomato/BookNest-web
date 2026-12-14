import { useEffect, useState } from "react";
import { Pencil, Plus, RotateCcw, Trash2, UserRoundCog, UserRoundX } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "../../components/PageHeader";
import ListCard from "../../components/ListCard";
import ConfirmDialog from "../../components/ConfirmDialog";
import StaffFormModal from "../../components/StaffFormModal";
import Toast from "../../components/Toast";
import {
  EmptyState, ErrorBanner, FilterTabs, Initials, Pill, SearchInput, Spinner,
  dangerOutlineBtn, outlineBtn, primaryBtn, thClass,
} from "../../components/kit";
import { useAuth } from "../../auth/AuthContext";
import { deleteStaff, getStaff, setStaffActive } from "../../api/admin";

export default function ManageStaff() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState("all"); // all, active or removed

  const [form, setForm] = useState(null); // { row } while Add/Edit is open (null row = adding)
  const [target, setTarget] = useState(null); // row waiting for Remove confirmation
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getStaff(search.trim())
        .then((data) => {
          if (ignore) return;
          setRows(data);
          setError("");
        })
        .catch((err) => { if (!ignore) setError(err.message); });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  async function changeActive(row, isActive) {
    setBusy(true);
    try {
      const res = await setStaffActive(row.id, isActive);
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
      setTarget(null);
      reload();
    }
  }

  async function removeForGood(row) {
    setBusy(true);
    try {
      const res = await deleteStaff(row.id);
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
      setDeleting(null);
      reload();
    }
  }

  const counts = {
    all: rows?.length ?? 0,
    active: rows?.filter((r) => r.isActive).length ?? 0,
    removed: rows?.filter((r) => !r.isActive).length ?? 0,
  };
  const shown = (rows ?? []).filter(
    (r) => filter === "all" || (filter === "active" ? r.isActive : !r.isActive),
  );

  return (
    <div className="space-y-5">
      <PageHeader icon={UserRoundCog} eyebrow="Administration" title="Staff management" subtitle="Add, edit, remove and delete staff accounts.">
        <Button onClick={() => setForm({ row: null })} className={`h-10 gap-2 px-4 text-sm ${primaryBtn}`}>
          <Plus className="h-4 w-4" />Add account
        </Button>
      </PageHeader>

      {error && <ErrorBanner title="Unable to load staff" message={error} />}

      <ListCard
        toolbar={
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <SearchInput value={search} onChange={setSearch} placeholder="Search staff by name, email or ID number" />
            {rows && (
              <FilterTabs
                value={filter}
                onChange={setFilter}
                options={[
                  { key: "all", label: "All", count: counts.all },
                  { key: "active", label: "Active", count: counts.active },
                  { key: "removed", label: "Removed", count: counts.removed },
                ]}
              />
            )}
          </div>
        }
      >
        {!rows && !error && <Spinner label="Loading staff accounts..." />}
        {rows && shown.length === 0 && <EmptyState icon={UserRoundCog} title="No staff accounts found" text="Try a different search or filter." />}

        {rows && shown.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className={thClass}>Staff</th>
                <th className={thClass}>Role</th>
                <th className={thClass}>Status</th>
                <th className={`${thClass} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0]">
              {shown.map((row) => {
                const isMe = row.fullName === user.fullName; // the API also blocks removing yourself
                return (
                  <tr key={row.id} className="transition-colors hover:bg-[#FAFCFB]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Initials name={row.fullName} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#405B50]">
                            {row.fullName}
                            {isMe && <span className="ml-2 text-[11px] font-medium text-[#91A39A]">(you)</span>}
                          </p>
                          <p className="truncate text-xs text-[#91A39A]">{row.idNumber ? `${row.idNumber} · ` : ""}{row.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><Pill tone={row.role === "admin" ? "violet" : "info"}>{row.role === "admin" ? "Admin" : "Staff"}</Pill></td>
                    <td className="px-6 py-4"><Pill tone={row.isActive ? "success" : "neutral"}>{row.isActive ? "Active" : "Removed"}</Pill></td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button variant="outline" size="sm" className={`gap-1.5 ${outlineBtn}`} onClick={() => setForm({ row })}>
                          <Pencil className="h-3.5 w-3.5" />Edit
                        </Button>
                        {row.isActive && !isMe && (
                          <Button variant="outline" size="sm" className={`gap-1.5 ${dangerOutlineBtn}`} onClick={() => setTarget(row)}>
                            <UserRoundX className="h-3.5 w-3.5" />Remove
                          </Button>
                        )}
                        {!row.isActive && (
                          <Button variant="outline" size="sm" disabled={busy} className={`gap-1.5 ${outlineBtn}`} onClick={() => changeActive(row, true)}>
                            <RotateCcw className="h-3.5 w-3.5" />Restore
                          </Button>
                        )}
                        {!row.isActive && row.role === "staff" && !isMe && (
                          <Button variant="outline" size="sm" className={`gap-1.5 ${dangerOutlineBtn}`} onClick={() => setDeleting(row)}>
                            <Trash2 className="h-3.5 w-3.5" />Delete
                          </Button>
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
        <StaffFormModal
          row={form.row}
          onClose={() => setForm(null)}
          onSaved={(message) => {
            setForm(null);
            setToast({ message, severity: "success" });
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Remove this account?"
        message={`${target?.fullName ?? ""} will no longer be able to log in. Their history is kept and you can restore the account later.`}
        confirmLabel="Remove"
        busy={busy}
        onConfirm={() => changeActive(target, false)}
        onCancel={() => setTarget(null)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this staff account?"
        message={`Are you really sure you want to delete ${deleting?.fullName ?? "this account"}? The account will be removed for good and this cannot be undone.`}
        confirmLabel="Yes, delete"
        danger
        busy={busy}
        onConfirm={() => removeForGood(deleting)}
        onCancel={() => setDeleting(null)}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}