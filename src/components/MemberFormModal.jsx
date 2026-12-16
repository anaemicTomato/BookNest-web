import { useState } from "react";
import { LoaderCircle, LockKeyhole, Mail, UserRound, UserRoundPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { ErrorBanner, Field, IconInput, outlineBtn, primaryBtn } from "./kit";
import NameFields from "./NameFields";
import IdNumberInput from "./IdNumberInput";
import { ID_PATTERN, NAME_RULE, nameParts, namesAreValid } from "../utils/people";
import { createMember, updateMember } from "../api/staff";

// Add a member (member = null) or edit one. Members added here are approved straight away.
export default function MemberFormModal({ member, onClose, onSaved }) {
  const editing = Boolean(member);
  const [closeRef, close] = useModalClose();
  const [form, setForm] = useState({
    ...nameParts(member),
    email: member?.email ?? "",
    idNumber: member?.idNumber ?? "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!ID_PATTERN.test(form.idNumber)) {
      setError("The ID number must look like 2024-0336.");
      return;
    }
    if (!namesAreValid(form)) {
      setError(NAME_RULE);
      return;
    }
    if (form.password && form.password.length < 8) {
      setError("The password needs at least 8 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("The passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      const res = editing
        ? await updateMember(member.id, { firstName: form.firstName, middleName: form.middleName, lastName: form.lastName, email: form.email, idNumber: form.idNumber, newPassword: form.password || null })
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
      subtitle={editing ? "Update this member's details." : "Register a member in person. They can log in straight away."}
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
        <NameFields idPrefix="m" form={form} change={change} autoFocus />
        <Field id="m-email" label="Email">
          <IconInput icon={Mail} id="m-email" type="email" value={form.email} onChange={change("email")} placeholder="name@example.com" required />
        </Field>
        <IdNumberInput id="m-id" value={form.idNumber} onChange={(v) => setForm((f) => ({ ...f, idNumber: v }))} hint={editing ? "The member logs in with this number. You can change it." : "The member logs in with this number, e.g. 2024-0336."} />
        <Field
          id="m-pass"
          label={editing ? "New password (optional)" : "Password"}
          hint={editing ? "Leave empty to keep the current password. Otherwise at least 8 characters." : "At least 8 characters."}
        >
          <IconInput icon={LockKeyhole} id="m-pass" type="password" value={form.password} onChange={change("password")} placeholder="••••••••" required={!editing} autoComplete="new-password" />
        </Field>
        <Field id="m-confirm" label={editing ? "Confirm new password" : "Confirm password"}>
          <IconInput icon={LockKeyhole} id="m-confirm" type="password" value={form.confirm} onChange={change("confirm")} placeholder="••••••••" required={!editing || Boolean(form.password)} autoComplete="new-password" />
        </Field>
      </form>
    </AppModal>
  );
}