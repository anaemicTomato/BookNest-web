import { useState } from "react";
import { AtSign, KeyRound, LoaderCircle, LockKeyhole, Mail, ShieldCheck, UserRound, UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { ErrorBanner, Field, IconInput, IconSelect, outlineBtn, primaryBtn } from "./kit";
import { createStaff, resetStaffPassword, updateStaff } from "../api/admin";

// Add a staff account (row = null) or edit one. While editing, the admin can also set a new password.
export default function StaffFormModal({ row, onClose, onSaved }) {
  const editing = Boolean(row);
  const [closeRef, close] = useModalClose();
  const [form, setForm] = useState({
    fullName: row?.fullName ?? "",
    email: row?.email ?? "",
    username: row?.username ?? "",
    password: "",
    role: row?.role ?? "staff",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMessage, setPwMessage] = useState(null); // { text, ok }
  const busy = saving || pwBusy;

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = editing
        ? await updateStaff(row.id, { fullName: form.fullName, email: form.email, role: form.role, isActive: row.isActive })
        : await createStaff(form);
      close(() => onSaved(res.message));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function changePassword() {
    setPwBusy(true);
    setPwMessage(null);
    try {
      const res = await resetStaffPassword(row.id, newPassword);
      setPwMessage({ text: res.message, ok: true });
      setNewPassword("");
    } catch (err) {
      setPwMessage({ text: err.message, ok: false });
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <AppModal
      icon={UserRoundCog}
      title={editing ? "Edit staff account" : "Add staff account"}
      subtitle={editing ? "Update this account or reset its password." : "Create an account for a library staff member."}
      onClose={onClose}
      closeRef={closeRef}
      busy={busy}
      actions={
        <>
          <Button variant="outline" onClick={() => close(onClose)} disabled={busy} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
          <Button type="submit" form="staff-form" disabled={busy} className={`h-10 px-5 text-sm ${primaryBtn}`}>
            {saving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            {editing ? "Save changes" : "Create account"}
          </Button>
        </>
      }
    >
      <form id="staff-form" onSubmit={handleSubmit} className="space-y-5">
        {error && <ErrorBanner message={error} />}
        <Field id="s-name" label="Full name">
          <IconInput icon={UserRound} id="s-name" value={form.fullName} onChange={change("fullName")} placeholder="Full name" required autoFocus />
        </Field>
        <Field id="s-email" label="Email">
          <IconInput icon={Mail} id="s-email" type="email" value={form.email} onChange={change("email")} placeholder="name@example.com" required />
        </Field>
        <Field id="s-user" label="Username" hint={editing ? "Usernames can't be changed." : undefined}>
          <IconInput icon={AtSign} id="s-user" value={form.username} onChange={change("username")} placeholder="username" disabled={editing} required />
        </Field>
        {!editing && (
          <Field id="s-pass" label="Temporary password" hint="At least 8 characters.">
            <IconInput icon={LockKeyhole} id="s-pass" type="password" value={form.password} onChange={change("password")} placeholder="••••••••" required autoComplete="new-password" />
          </Field>
        )}
        <Field id="s-role" label="Role">
          <IconSelect icon={ShieldCheck} id="s-role" value={form.role} onChange={change("role")}>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </IconSelect>
        </Field>
      </form>

      {editing && (
        <div className="mt-6 space-y-3 rounded-lg border border-[#D5E3DC] bg-[#F8FAF9] p-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#36AA91]" />
            <h3 className="text-sm font-extrabold text-[#29463C]">Reset password</h3>
          </div>
          <p className="text-xs text-[#84968D]">
            Type a new temporary password for {row.fullName}, then share it with them.
          </p>
          {pwMessage && (
            <p className={`text-xs font-semibold ${pwMessage.ok ? "text-emerald-600" : "text-red-600"}`}>{pwMessage.text}</p>
          )}
          <IconInput
            icon={LockKeyhole}
            type="password"
            aria-label="New password"
            placeholder="New password (at least 8 characters)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            disabled={busy}
          />
          <Button type="button" variant="outline" onClick={changePassword} disabled={busy || newPassword.length < 8} className={`h-9 ${outlineBtn}`}>
            {pwBusy ? "Saving..." : "Set new password"}
          </Button>
        </div>
      )}
    </AppModal>
  );
}