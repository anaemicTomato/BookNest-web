import { useEffect, useState } from "react";
import { Check, ClipboardList, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { EmptyState, ErrorBanner, Initials, Spinner, outlineBtn, pickRow, primaryBtn, selectClass } from "./kit";
import { getRequests } from "../api/staff";

// Borrow or return requests sent by members (type = "borrow" | "return").
// Click an account to highlight it. A dropdown with the books it asked for appears under the list
// (no second modal), with Approve and Cancel buttons.
// Approve does not borrow or return anything by itself. onApprove(account, chosenRequests) hands the account
// and books to the Issue & Return page, which fills the summary so staff can see fines before confirming.
// It resolves to true when the page took over (the modal then closes) and false when it failed.
export default function RequestsModal({ type, onClose, onApprove }) {
  const borrow = type === "borrow";
  const label = borrow ? "Borrow" : "Return";
  const [closeRef, close] = useModalClose();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null); // userId of the highlighted account
  const [choice, setChoice] = useState("all"); // "all" or one requestId
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    getRequests(type)
      .then((data) => {
        if (ignore) return;
        setRows(data);
        setError("");
      })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, [type]);

  const selected = rows && selectedId !== null ? rows.find((r) => r.userId === selectedId) : null;

  function pick(userId) {
    setSelectedId(userId);
    setChoice("all");
  }

  async function approve() {
    const chosen = choice === "all" ? selected.requests : selected.requests.filter((r) => r.requestId === Number(choice));
    setBusy(true);
    const ok = await onApprove(selected, chosen);
    if (!ok) setBusy(false);
  }

  return (
    <AppModal
      icon={ClipboardList}
      title={`${label} requests`}
      subtitle={borrow ? "Members who asked to borrow books." : "Members who asked to return books."}
      onClose={onClose}
      closeRef={closeRef}
      closeOnBackdrop
      busy={busy}
      maxWidth="md"
      flush
      actions={<Button variant="outline" onClick={() => close(onClose)} className={`h-10 px-5 ${outlineBtn}`}>Close</Button>}
    >
      {error && <div className="p-5"><ErrorBanner message={error} /></div>}
      {!rows && !error && <Spinner />}
      {rows && rows.length === 0 && (
        <EmptyState icon={UsersRound} title="Nothing waiting" text={`No ${type} requests are waiting for approval.`} />
      )}

      {rows && rows.length > 0 && (
        <>
          <ul>
            {rows.map((r) => (
              <li key={r.userId}>
                <button type="button" disabled={busy} onClick={() => pick(r.userId)} className={pickRow(selectedId === r.userId)}>
                  <Initials name={r.member} small />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#405B50]">{r.member}</p>
                    <p className="truncate text-xs text-[#91A39A]">{r.idNumber ?? "No ID number"}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#71847A]">
                    {r.requests.length} {r.requests.length === 1 ? "book" : "books"}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected && (
            <div className="space-y-3 border-t border-[#E3ECE7] bg-[#F5F9F7] px-6 py-4">
              <label htmlFor="req-books" className="text-xs font-semibold text-[#2e5e82]">
                {borrow ? `Books ${selected.member} wants to borrow` : `Books ${selected.member} wants to return`}
              </label>
              <select id="req-books" value={choice} onChange={(e) => setChoice(e.target.value)} disabled={busy} className={selectClass}>
                <option value="all">All requested books ({selected.requests.length})</option>
                {selected.requests.map((b) => (
                  <option key={b.requestId} value={b.requestId}>{b.title} · {b.author} · requested {b.requestedAt}</option>
                ))}
              </select>
              <div className="flex justify-end gap-2">
                <Button variant="outline" disabled={busy} onClick={() => setSelectedId(null)} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
                <Button disabled={busy} onClick={approve} className={`h-10 gap-2 px-5 text-sm ${primaryBtn}`}>
                  <Check className="h-4 w-4" />{busy ? "Loading…" : `Approve ${label}`}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </AppModal>
  );
}
