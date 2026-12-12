import { useEffect, useState } from "react";
import { Pencil, Plus, RotateCcw, Trash2, UserRoundX, UsersRound, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "../../components/PageHeader";
import ListCard from "../../components/ListCard";
import ConfirmDialog from "../../components/ConfirmDialog";
import MemberFormModal from "../../components/MemberFormModal";
import RegistrationRequestsModal from "../../components/RegistrationRequestsModal";
import Toast from "../../components/Toast";
import {
  EmptyState, ErrorBanner, Initials, Pill, SearchInput, Spinner,
  dangerOutlineBtn, outlineBtn, primaryBtn, thClass,
} from "../../components/kit";
import { getPendingRegistrations, getStaffMembers, setMemberActive } from "../../api/staff";
import { deleteMember } from "../../api/admin";
import { useAuth } from "../../auth/AuthContext";

function statusOf(m) {
  if (!m.isActive) return { label: "Deactivated", color: "default" };
  if (m.hasOverdue) return { label: "Overdue book", color: "error" };
  return { label: "Active", color: "success" };
}

export default function Members() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin"; // only an admin sees the Delete button
  const [rows, setRows] = useState(null);
  const [pending, setPending] = useState([]); // registration requests waiting for approval
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState(null); // { member } while Add/Edit is open (null member = adding)
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      getStaffMembers(search.trim())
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

  useEffect(() => {
    let ignore = false;
    getPendingRegistrations()
      .then((data) => { if (!ignore) setPending(data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  async function toggle(member, isActive) {
    setBusy(true);
    try {
      const res = await setMemberActive(member.id, isActive);
      setToast({ message: res.message, severity: "success" });
      setTarget(null);
      reload();
    } catch (err) {
      setToast({ message: err.message, severity: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function remove(member) {
    setBusy(true);
    try {
      const res = await deleteMember(member.id);
      setToast({ message: res.message, severity: "success" });
    } catch (err) {
      setToast({ message: err.message, severity: "error" }); // e.g. the member has borrowing history
    } finally {
      setBusy(false);
      setDeleting(null);
      reload();
    }
  }

  const waiting = pending.length;

  return (
    <div className="space-y-5">
      <PageHeader icon={UsersRound} eyebrow="Library operations" title="Members" subtitle="Manage member accounts.">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={waiting === 0} onClick={() => setRequestsOpen(true)} className={`h-10 gap-2 px-4 text-sm font-bold ${outlineBtn}`}>
            <ClipboardCheck className="h-4 w-4" />
            Registration requests{waiting > 0 ? ` (${waiting})` : ""}
          </Button>
          <Button onClick={() => setForm({ member: null })} className={`h-10 gap-2 px-4 text-sm ${primaryBtn}`}>
            <Plus className="h-4 w-4" />Add member
          </Button>
        </div>
      </PageHeader>

      {error && <ErrorBanner title="Something went wrong" message={error} />}

      <ListCard toolbar={<SearchInput value={search} onChange={setSearch} placeholder="Search by name, email or member ID" />}>
        {!rows && !error && <Spinner label="Loading members..." />}
        {rows && rows.length === 0 && <EmptyState icon={UsersRound} title="No members found" text="Try a different search." />}

        {rows && rows.length > 0 && (
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className={thClass}>Member</th>
                <th className={thClass}>Books out</th>
                <th className={thClass}>Status</th>
                <th className={`${thClass} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F0]">
              {rows.map((m) => {
                const status = statusOf(m);
                return (
                  <tr key={m.id} className="transition-colors hover:bg-[#FAFCFB]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Initials name={m.fullName} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#405B50]">{m.fullName}</p>
                          <p className="truncate text-xs text-[#91A39A]">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-extrabold tabular-nums text-[#29463C]">{m.booksOut}</td>
                    <td className="px-6 py-4"><Pill tone={status.color}>{status.label}</Pill></td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button variant="outline" size="sm" className={`gap-1.5 ${outlineBtn}`} onClick={() => setForm({ member: m })}>
                          <Pencil className="h-3.5 w-3.5" />Edit
                        </Button>
                        {m.isActive ? (
                          <Button variant="outline" size="sm" className={`gap-1.5 ${dangerOutlineBtn}`} onClick={() => setTarget(m)}>
                            <UserRoundX className="h-3.5 w-3.5" />Deactivate
                          </Button>
                        ) : (
                          <>
                            <Button variant="outline" size="sm" disabled={busy} className={`gap-1.5 ${outlineBtn}`} onClick={() => toggle(m, true)}>
                              <RotateCcw className="h-3.5 w-3.5" />Reactivate
                            </Button>
                            {isAdmin && (
                              <Button variant="outline" size="sm" className={`gap-1.5 ${dangerOutlineBtn}`} onClick={() => setDeleting(m)}>
                                <Trash2 className="h-3.5 w-3.5" />Delete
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
        <MemberFormModal
          member={form.member}
          onClose={() => setForm(null)}
          onSaved={(message) => {
            setForm(null);
            setToast({ message, severity: "success" });
            reload();
          }}
        />
      )}
      {requestsOpen && (
        <RegistrationRequestsModal
          rows={pending}
          onClose={() => setRequestsOpen(false)}
          onDecided={(message, severity) => {
            setToast({ message, severity });
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Deactivate member?"
        message={`${target?.fullName ?? "This member"} will no longer be able to log in or borrow books. Their loan history is kept.`}
        confirmLabel="Deactivate"
        busy={busy}
        onConfirm={() => toggle(target, false)}
        onCancel={() => setTarget(null)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this member account?"
        message={`Are you really sure you want to delete ${deleting?.fullName ?? "this member"}? The account will be removed for good and this cannot be undone.`}
        confirmLabel="Yes, delete"
        danger
        busy={busy}
        onConfirm={() => remove(deleting)}
        onCancel={() => setDeleting(null)}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}