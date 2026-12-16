import { useState } from "react";
import { AtSign, KeyRound, LoaderCircle, LockKeyhole, Mail, ShieldCheck, UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { ErrorBanner, Field, IconInput, IconSelect, outlineBtn, primaryBtn } from "./kit";
import NameFields from "./NameFields";
import IdNumberInput from "./IdNumberInput";
import { ID_PATTERN, NAME_RULE, nameParts, namesAreValid } from "../utils/people";
import { createStaff, resetStaffPassword, updateStaff } from "../api/admin";

// Add a staff account (row = null) or edit one. While editing, the admin can also set a new password.
export default function StaffFormModal({ row, onClose, onSaved }) {
  const editing = Boolean(row);
  const [closeRef, close] = useModalClose();
  const [form, setForm] = useState({
    ...nameParts(row),
    email: row?.email ?? "",
    username: row?.username ?? "",
    idNumber: row?.idNumber ?? "",
    password: "",
    confirm: "",
    role: row?.role ?? "staff",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMessage, setPwMessage] = useState(null); // { text, ok }
  const busy = saving || pwBusy;

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!namesAreValid(form)) {
      setError(NAME_RULE);
      return;
    }
    if (!editing && form.password.length < 8) {
      setError("The password needs at least 8 characters.");
      return;
    }
    if (!editing && form.password !== form.confirm) {
      setError("The passwords do not match.");
      return;
    }
    if (form.role === "staff" && !ID_PATTERN.test(form.idNumber)) {
      setError("The ID number must look like 2019-0102.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = editing
        ? await updateStaff(row.id, { firstName: form.firstName, middleName: form.middleName, lastName: form.lastName, email: form.email, role: form.role, isActive: row.isActive, idNumber: form.role === "staff" ? form.idNumber : null })
        : await createStaff(form);
      close(() => onSaved(res.message));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function changePassword() {
    if (newPassword !== confirmPassword) {
      setPwMessage({ text: "The passwords do not match.", ok: false });
      return;
    }
    setPwBusy(true);
    setPwMessage(null);
    try {
      const res = await resetStaffPassword(row.id, newPassword);
      setPwMessage({ text: res.message, ok: true });
      setNewPassword("");
      setConfirmPassword("");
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
        <NameFields idPrefix="s" form={form} change={change} autoFocus />
        <Field id="s-email" label="Email">
          <IconInput icon={Mail} id="s-email" type="email" value={form.email} onChange={change("email")} placeholder="name@example.com" required />
        </Field>
        {form.role === "staff" ? (
          <IdNumberInput id="s-id" value={form.idNumber} onChange={(v) => setForm((f) => ({ ...f, idNumber: v }))} hint="Staff are issued ID numbers and log in with them, e.g. 2019-0102." />
        ) : (
          <Field id="s-user" label="Username" hint={editing ? "Usernames can't be changed." : "Admins log in with a username."}>
            <IconInput icon={AtSign} id="s-user" value={form.username} onChange={change("username")} placeholder="username" disabled={editing} required />
          </Field>
        )}
        {!editing && (
          <>
            <Field id="s-pass" label="Password" hint="At least 8 characters.">
              <IconInput icon={LockKeyhole} id="s-pass" type="password" value={form.password} onChange={change("password")} placeholder="••••••••" required autoComplete="new-password" />
            </Field>
            <Field id="s-confirm" label="Confirm password">
              <IconInput icon={LockKeyhole} id="s-confirm" type="password" value={form.confirm} onChange={change("confirm")} placeholder="••••••••" required autoComplete="new-password" />
            </Field>
          </>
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
            Type a new password for {row.fullName} and confirm it.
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
          <IconInput
            icon={LockKeyhole}
            type="password"
            aria-label="Confirm new password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            disabled={busy}
          />
          <Button type="button" variant="outline" onClick={changePassword} disabled={busy || newPassword.length < 8 || !confirmPassword} className={`h-9 ${outlineBtn}`}>
            {pwBusy ? "Saving..." : "Set new password"}
          </Button>
        </div>
      )}
    </AppModal>
  );
}