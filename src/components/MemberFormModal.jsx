import { useState } from "react";
import { AtSign, LoaderCircle, LockKeyhole, Mail, UserRound, UserRoundPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { ErrorBanner, Field, IconInput, outlineBtn, primaryBtn } from "./kit";
import { createMember, updateMember } from "../api/staff";

// Add a member (member = null) or edit one. Members added here are approved straight away.
export default function MemberFormModal({ member, onClose, onSaved }) {
  const editing = Boolean(member);
  const [closeRef, close] = useModalClose();
  const [form, setForm] = useState({
    fullName: member?.fullName ?? "",
    email: member?.email ?? "",
    username: member?.username ?? "",
    password: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password && form.password.length < 8) {
      setError("The password needs at least 8 characters.");
      return;
    }
    setSaving(true);
    try {
      const res = editing
        ? await updateMember(member.id, { fullName: form.fullName, email: form.email, newPassword: form.password || null })
        : await createMember(form);
      close(() => onSaved(res.message));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <AppModal
      icon={editing ? UserRound : UserRoundPlus}
      title={editing ? "Edit member" : "Add member"}
      subtitle={editing ? "Update this member's details." : "Members added here can log in straight away."}
      onClose={onClose}
      closeRef={closeRef}
      busy={saving}
      actions={
        <>
          <Button variant="outline" onClick={() => close(onClose)} disabled={saving} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
          <Button type="submit" form="member-form" disabled={saving} className={`h-10 px-5 text-sm ${primaryBtn}`}>
            {saving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            {editing ? "Save changes" : "Create account"}
          </Button>
        </>
      }
    >
      <form id="member-form" onSubmit={handleSubmit} className="space-y-5">
        {error && <ErrorBanner message={error} />}
        <Field id="m-name" label="Full name">
          <IconInput icon={UserRound} id="m-name" value={form.fullName} onChange={change("fullName")} placeholder="e.g. Juan Dela Cruz" required autoFocus />
        </Field>
        <Field id="m-email" label="Email">
          <IconInput icon={Mail} id="m-email" type="email" value={form.email} onChange={change("email")} placeholder="name@example.com" required />
        </Field>
        <Field id="m-user" label="Username" hint={editing ? "Usernames can't be changed." : undefined}>
          <IconInput icon={AtSign} id="m-user" value={form.username} onChange={change("username")} placeholder="username" disabled={editing} required={!editing} />
        </Field>
        <Field
          id="m-pass"
          label={editing ? "New password (optional)" : "Temporary password"}
          hint={editing ? "Leave empty to keep the current password. Otherwise at least 8 characters." : "At least 8 characters. Share it with the member."}
        >
          <IconInput icon={LockKeyhole} id="m-pass" type="password" value={form.password} onChange={change("password")} placeholder="••••••••" required={!editing} autoComplete="new-password" />
        </Field>
      </form>
    </AppModal>
  );
}