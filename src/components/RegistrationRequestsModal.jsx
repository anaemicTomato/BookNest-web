import { useState } from "react";
import { Avatar, Button, Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";
import AppModal from "./AppModal";
import ConfirmDialog from "./ConfirmDialog";
import { approveRegistration, rejectRegistration } from "../api/staff";

const initials = (name) => name.split(" ").slice(0, 2).map((word) => word[0]).join("");

// Staff and admins approve or reject new member registrations.
// rows comes from the Members page, which also shows the counter on the button.
// onDecided(message, severity) runs after each decision so the page can refresh.
export default function RegistrationRequestsModal({ rows, onClose, onDecided }) {
  const [busyId, setBusyId] = useState(null);
  const [target, setTarget] = useState(null);   // the request waiting for reject confirmation

  async function decide(request, action) {
    setBusyId(request.id);
    try {
      const call = action === "approve" ? approveRegistration : rejectRegistration;
      const res = await call(request.id);
      onDecided(res.message, "success");
    } catch (err) {
      onDecided(err.message, "error");
    } finally {
      setBusyId(null);
      setTarget(null);
    }
  }

  return (
    <>
      <AppModal
        title="Registration requests"
        subtitle="People who signed up and are waiting to be approved."
        onClose={onClose}
        closeOnBackdrop
        maxWidth="md"
        actions={<Button variant="outlined" onClick={onClose}>Close</Button>}
      >
        {rows.length === 0 ? (
          <p style={{ margin: 0, color: "#5e6b66" }}>No registrations are waiting for approval.</p>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Applicant</TableCell>
                <TableCell>Username</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <div className="list-card-who">
                      <Avatar>{initials(r.fullName)}</Avatar>
                      <div>
                        <strong>{r.fullName}</strong>
                        <span className="list-card-muted">{r.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{r.username}</TableCell>
                  <TableCell>
                    <div className="list-card-actions">
                      <Button variant="contained" size="small" disabled={busyId !== null} onClick={() => decide(r, "approve")}>
                        Approve
                      </Button>
                      <Button variant="outlined" size="small" color="error" disabled={busyId !== null} onClick={() => setTarget(r)}>
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AppModal>

      <ConfirmDialog
        open={Boolean(target)}
        title="Reject this registration?"
        message={`${target?.fullName ?? "This person"} will not be able to log in. They will see a message that the registration was not approved.`}
        confirmLabel="Reject"
        danger
        busy={busyId !== null}
        onConfirm={() => decide(target, "reject")}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
