import { useState } from "react";
import { Alert, Button, MenuItem, TextField } from "@mui/material";
import AppModal from "./AppModal";
import { createStaff, resetStaffPassword, updateStaff } from "../api/admin";

// Add a staff account (row = null) or edit one. While editing, the admin can also set a new password.
export default function StaffFormModal({ row, onClose, onSaved }) {
  const editing = Boolean(row);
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
  const [pwMessage, setPwMessage] = useState(null);   // { text, severity } shown under the reset button

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = editing
        ? await updateStaff(row.id, {
            fullName: form.fullName,
            email: form.email,
            role: form.role,
            isActive: row.isActive,
          })
        : await createStaff(form);
      onSaved(res.message);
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
      setPwMessage({ text: res.message, severity: "success" });
      setNewPassword("");
    } catch (err) {
      setPwMessage({ text: err.message, severity: "error" });
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <AppModal
      title={editing ? "Edit staff account" : "Add staff account"}
      onClose={onClose}
      busy={saving || pwBusy}
      actions={
        <>
          <Button variant="outlined" onClick={onClose} disabled={saving || pwBusy}>Cancel</Button>
          <Button type="submit" form="staff-form" variant="contained" disabled={saving || pwBusy}>
            {saving ? "Saving…" : editing ? "Save changes" : "Create account"}
          </Button>
        </>
      }
    >
      <form id="staff-form" className="app-modal-form" onSubmit={handleSubmit}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Full name" value={form.fullName} onChange={change("fullName")} required fullWidth autoFocus />
        <TextField label="Email" type="email" value={form.email} onChange={change("email")} required fullWidth />
        <TextField
          label="Username"
          value={form.username}
          onChange={change("username")}
          disabled={editing}   // the API does not change usernames
          required
          fullWidth
        />
        {!editing && (
          <TextField
            label="Temporary password"
            type="password"
            value={form.password}
            onChange={change("password")}
            helperText="At least 8 characters."
            required
            fullWidth
          />
        )}
        <TextField select label="Role" value={form.role} onChange={change("role")} fullWidth>
          <MenuItem value="staff">Staff</MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
        </TextField>
      </form>

      {editing && (
        <div className="app-modal-form" style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #d9eee6" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Reset password</h3>
            <p style={{ margin: "4px 0 0", color: "#5e6b66", fontSize: 13 }}>
              Type a new temporary password for {row.fullName}, then share it with them.
            </p>
          </div>
          {pwMessage && <Alert severity={pwMessage.severity}>{pwMessage.text}</Alert>}
          <TextField
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            helperText="At least 8 characters."
            fullWidth
          />
          <div>
            <Button variant="outlined" onClick={changePassword} disabled={pwBusy || newPassword.length < 8}>
              {pwBusy ? "Saving…" : "Set new password"}
            </Button>
          </div>
        </div>
      )}
    </AppModal>
  );
}
