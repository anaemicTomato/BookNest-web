import { useState } from "react";
import { Check, ClipboardCheck, UsersRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import ConfirmDialog from "./ConfirmDialog";
import { EmptyState, Initials, dangerOutlineBtn, outlineBtn, primaryBtn } from "./kit";
import { approveRegistration, rejectRegistration } from "../api/staff";

// Staff and admins approve or reject new member registrations.
// onDecided(message, severity) runs after each decision so the page can refresh.
export default function RegistrationRequestsModal({ rows, onClose, onDecided }) {
  const [closeRef, close] = useModalClose();
  const [busyId, setBusyId] = useState(null);
  const [target, setTarget] = useState(null); // request waiting for reject confirmation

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
        icon={ClipboardCheck}
        title="Registration requests"
        subtitle="People who signed up and are waiting to be approved."
        onClose={onClose}
        closeRef={closeRef}
        closeOnBackdrop
        maxWidth="md"
        flush
        actions={<Button variant="outline" onClick={() => close(onClose)} className={`h-10 px-5 ${outlineBtn}`}>Close</Button>}
      >
        {rows.length === 0 ? (
          <EmptyState icon={UsersRound} title="Nothing waiting" text="No registrations are waiting for approval." />
        ) : (
          <ul className="divide-y divide-[#EEF3F0]">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 px-6 py-4">
                <Initials name={r.fullName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#405B50]">{r.fullName}</p>
                  <p className="truncate text-xs text-[#91A39A]">{r.email} · @{r.username}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" disabled={busyId !== null} onClick={() => decide(r, "approve")} className={`gap-1.5 text-xs ${primaryBtn}`}>
                    <Check className="h-3.5 w-3.5" />Approve
                  </Button>
                  <Button size="sm" variant="outline" disabled={busyId !== null} onClick={() => setTarget(r)} className={`gap-1.5 ${dangerOutlineBtn}`}>
                    <X className="h-3.5 w-3.5" />Reject
                  </Button>
                </div>
              </li>
            ))}
          </ul>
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