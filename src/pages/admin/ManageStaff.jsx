import { useEffect, useState } from "react";
import {
  Alert, Avatar, Button, Chip, CircularProgress, Table, TableBody, TableCell, TableHead, TableRow,
} from "@mui/material";
import PageHeader from "../../components/PageHeader";
import ListCard from "../../components/ListCard";
import SearchField from "../../components/SearchField";
import ConfirmDialog from "../../components/ConfirmDialog";
import StaffFormModal from "../../components/StaffFormModal";
import Toast from "../../components/Toast";
import { useAuth } from "../../auth/AuthContext";
import { deleteStaff, getStaff, setStaffActive } from "../../api/admin";

const initials = (name) =>
  name.split(" ").slice(0, 2).map((word) => word[0]).join("");

export default function ManageStaff() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);   // change it to fetch the list again
  const [filter, setFilter] = useState("all");     // all, active or removed

  const [form, setForm] = useState(null);          // { row } while the Add/Edit window is open (null row = adding)
  const [target, setTarget] = useState(null);      // the row waiting for Remove confirmation
  const [deleting, setDeleting] = useState(null);  // the row waiting for Delete confirmation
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
        .catch((err) => {
          if (!ignore) setError(err.message);
        });
    }, 300);
    return () => {
      ignore = true;   // the page closed, or a newer request replaced this one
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
    <>
      <PageHeader title="Manage Staff" subtitle="Add, edit, remove and delete staff accounts." />

      {error && <Alert severity="error">{error}</Alert>}

      <ListCard
        toolbar={
          <>
            <div className="list-card-row">
              <SearchField value={search} onChange={setSearch} placeholder="Search staff" />
              <Button variant="contained" onClick={() => setForm({ row: null })}>
                Add account
              </Button>
            </div>
            {rows && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {[
                  ["all", "All"],
                  ["active", "Active"],
                  ["removed", "Removed"],
                ].map(([key, label]) => (
                  <Chip
                    key={key}
                    label={`${label} (${counts[key]})`}
                    clickable
                    color={filter === key ? "primary" : "default"}
                    variant={filter === key ? "filled" : "outlined"}
                    onClick={() => setFilter(key)}
                  />
                ))}
              </div>
            )}
          </>
        }
      >
        {!rows && !error && <div className="list-card-state"><CircularProgress /></div>}
        {rows && shown.length === 0 && <div className="list-card-state">No staff accounts found.</div>}

        {rows && shown.length > 0 && (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Staff</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {shown.map((row) => {
                const isMe = row.fullName === user.fullName;   // the API also blocks removing yourself
                return (
                  <TableRow key={row.id}>
                    <TableCell>
                      <div className="list-card-who">
                        <Avatar>{initials(row.fullName)}</Avatar>
                        <div>
                          <strong>{row.fullName}</strong>
                          <span className="list-card-muted">{row.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={row.role === "admin" ? "Admin" : "Staff"}
                        color={row.role === "admin" ? "default" : "info"}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={row.isActive ? "Active" : "Removed"}
                        color={row.isActive ? "success" : "default"}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <div className="list-card-actions">
                        <Button size="small" variant="outlined" onClick={() => setForm({ row })}>
                          Edit
                        </Button>
                        {row.isActive && !isMe && (
                          <Button size="small" variant="outlined" color="error" onClick={() => setTarget(row)}>
                            Remove
                          </Button>
                        )}
                        {!row.isActive && (
                          <Button size="small" variant="outlined" onClick={() => changeActive(row, true)} disabled={busy}>
                            Restore
                          </Button>
                        )}
                        {!row.isActive && row.role === "staff" && !isMe && (
                          <Button size="small" variant="outlined" color="error" onClick={() => setDeleting(row)}>
                            Delete
                          </Button>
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
    </>
  );
}
