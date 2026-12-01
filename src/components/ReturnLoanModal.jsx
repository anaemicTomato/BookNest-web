import { useEffect, useState } from "react";
import { Alert, Avatar, Button, Chip, CircularProgress } from "@mui/material";
import AppModal from "./AppModal";
import { getOpenLoans } from "../api/staff";
import "./PickModal.css";

const initials = (name) => name.split(" ").slice(0, 2).map((word) => word[0]).join("");

// Shows who has borrowed one book. Staff or admin clicks the member who is bringing it back.
export default function ReturnLoanModal({ book, onCancel, onConfirm }) {
  const [loans, setLoans] = useState(null);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    let ignore = false;
    // The ISBN finds this book's loans. The id check drops any other book whose ISBN contains the same text.
    getOpenLoans(book.isbn)
      .then((rows) => {
        if (!ignore) setLoans(rows.filter((l) => l.id === book.id));
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setLoans([]);
      });
    return () => {
      ignore = true;
    };
  }, [book]);

  return (
    <AppModal
      title="Who is returning this book?"
      subtitle={`${book.title} · ${book.author}`}
      onClose={onCancel}
      maxWidth="sm"
      flush
      actions={
        <>
          <Button variant="outlined" onClick={onCancel}>Cancel</Button>
          <Button variant="contained" disabled={!picked} onClick={() => onConfirm(picked)}>
            Confirm
          </Button>
        </>
      }
    >
      {error && (
        <div className="pick-top">
          <Alert severity="error">{error}</Alert>
        </div>
      )}
      <div className="pick-list">
        {!loans && <div className="pick-state"><CircularProgress /></div>}
        {loans && loans.length === 0 && !error && (
          <div className="pick-state">Nobody has borrowed this book right now.</div>
        )}
        {loans &&
          loans.map((l) => {
            const on = picked?.loanId === l.loanId;
            return (
              <button
                key={l.loanId}
                type="button"
                className={`pick-row${on ? " pick-row-on" : ""}`}
                aria-pressed={on}
                onClick={() => setPicked(l)}
              >
                <Avatar sx={{ width: 36, height: 36, bgcolor: "#4bc3a8", fontSize: 13, fontWeight: 700 }}>
                  {initials(l.member)}
                </Avatar>
                <div className="pick-grow">
                  <strong>{l.member}</strong>
                  <span className="pick-muted">Borrowed on {l.borrowedAt} · Due on {l.dueDate}</span>
                </div>
                <Chip
                  size="small"
                  color={l.daysLate > 0 ? "error" : "success"}
                  label={l.daysLate > 0 ? `${l.daysLate} ${l.daysLate === 1 ? "day" : "days"} late` : "On time"}
                />
              </button>
            );
          })}
      </div>
    </AppModal>
  );
}
