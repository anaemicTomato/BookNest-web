import { useState } from "react";
import { Alert, Button, TextField } from "@mui/material";
import AppModal from "./AppModal";
import { createMember, updateMember } from "../api/staff";

// Add a member (member = null) or edit one. Members added here are approved straight away,
// so they can log in without going through Registration requests.
export default function MemberFormModal({ member, onClose, onSaved }) {
  const editing = Boolean(member);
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
        ? await updateMember(member.id, {
            fullName: form.fullName,
            email: form.email,
            newPassword: form.password || null,
          })
        : await createMember(form);
      onSaved(res.message);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <AppModal
      title={editing ? "Edit member" : "Add member"}
      onClose={onClose}
      busy={saving}
      actions={
        <>
          <Button variant="outlined" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="member-form" variant="contained" disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Create account"}
          </Button>
        </>
      }
    >
      <form id="member-form" className="app-modal-form" onSubmit={handleSubmit}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Full name" value={form.fullName} onChange={change("fullName")} required fullWidth autoFocus />
        <TextField label="Email" type="email" value={form.email} onChange={change("email")} required fullWidth />
        <TextField
          label="Username"
          value={form.username}
          onChange={change("username")}
          disabled={editing}   // the API does not change usernames
          required={!editing}
          fullWidth
        />
        <TextField
          label={editing ? "New password (optional)" : "Temporary password"}
          type="password"
          value={form.password}
          onChange={change("password")}
          helperText={editing ? "Leave empty to keep the current password. Otherwise at least 8 characters." : "At least 8 characters. Share it with the member."}
          required={!editing}
          fullWidth
        />
      </form>
    </AppModal>
  );
}
