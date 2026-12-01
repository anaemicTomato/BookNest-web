import { useEffect, useState } from "react";
import {
  Alert, Avatar, Button, Chip, CircularProgress, Table, TableBody, TableCell, TableHead, TableRow,
} from "@mui/material";
import PageHeader from "../../components/PageHeader";
import ListCard from "../../components/ListCard";
import SearchField from "../../components/SearchField";
import ConfirmDialog from "../../components/ConfirmDialog";
import MemberFormModal from "../../components/MemberFormModal";
import RegistrationRequestsModal from "../../components/RegistrationRequestsModal";
import Toast from "../../components/Toast";
import { getPendingRegistrations, getStaffMembers, setMemberActive } from "../../api/staff";
import { deleteMember } from "../../api/admin";
import { useAuth } from "../../auth/AuthContext";

const initials = (name) =>
  name.split(" ").slice(0, 2).map((word) => word[0]).join("");

function statusOf(m) {
  if (!m.isActive) return { label: "Deactivated", color: "default" };
  if (m.hasOverdue) return { label: "Overdue book", color: "error" };
  return { label: "Active", color: "success" };
}

export default function Members() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";   // only an admin sees the Delete button
  const [rows, setRows] = useState(null);
  const [pending, setPending] = useState([]);   // registration requests waiting for approval
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState(null);       // { member } while the Add/Edit window is open (null member = adding)
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [target, setTarget] = useState(null);   // member waiting for deactivate confirmation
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
        .catch((err) => {
          if (!ignore) setError(err.message);
        });
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, reloadKey]);

  // The registration requests are loaded on their own, so the button's counter is always up to date
  useEffect(() => {
    let ignore = false;
    getPendingRegistrations()
      .then((data) => {
        if (!ignore) setPending(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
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
      setToast({ message: err.message, severity: "error" });   // e.g. the member has borrowing history
    } finally {
      setBusy(false);
      setDeleting(null);
      reload();
    }
  }

  const waiting = pending.length;

  return (
    <>
      <PageHeader title="Members" subtitle="Manage member accounts." />

      {error && <Alert severity="error">{error}</Alert>}

      <ListCard
        toolbar={
          <div className="list-card-row">
            <SearchField value={search} onChange={setSearch} placeholder="Search by name, email or member ID" />
            <Button variant="outlined" disabled={waiting === 0} onClick={() => setRequestsOpen(true)}>
              Registration requests{waiting > 0 ? ` (${waiting})` : ""}
            </Button>
            <Button variant="contained" onClick={() => setForm({ member: null })}>
              Add member
            </Button>
          </div>
        }
      >
        {!rows && !error && <div className="list-card-state"><CircularProgress /></div>}
        {rows && rows.length === 0 && <div className="list-card-state">No members found.</div>}

        {rows && rows.length > 0 && (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member</TableCell>
                <TableCell>Books out</TableCell>
                <TableCell>Status</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((m) => {
                const status = statusOf(m);
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="list-card-who">
                        <Avatar>{initials(m.fullName)}</Avatar>
                        <div>
                          <strong>{m.fullName}</strong>
                          <span className="list-card-muted">{m.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{m.booksOut}</TableCell>
                    <TableCell>
                      <Chip size="small" label={status.label} color={status.color} />
                    </TableCell>
                    <TableCell>
                      <div className="list-card-actions">
                        <Button variant="outlined" size="small" onClick={() => setForm({ member: m })}>
                          Edit
                        </Button>
                        {m.isActive ? (
                          <Button variant="outlined" size="small" color="error" onClick={() => setTarget(m)}>
                            Deactivate
                          </Button>
                        ) : (
                          <>
                            <Button variant="outlined" size="small" onClick={() => toggle(m, true)} disabled={busy}>
                              Reactivate
                            </Button>
                            {isAdmin && (
                              <Button variant="outlined" size="small" color="error" onClick={() => setDeleting(m)}>
                                Delete
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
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
    </>
  );
}
