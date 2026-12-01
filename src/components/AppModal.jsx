import { Dialog, DialogActions, DialogContent, DialogTitle, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./AppModal.css";

// The common look of every pop-up window: a title with a close button, a body, and a footer for the buttons.
// closeOnBackdrop is false for forms, so a stray click outside does not throw away what was typed.
export default function AppModal({
  title,
  subtitle,
  onClose,
  busy = false,
  closeOnBackdrop = false,
  maxWidth = "sm",
  flush = false,   // true removes the body padding (the page puts its own sections inside)
  actions,
  children,
}) {
  function handleClose(_, reason) {
    if (busy) return;
    if (reason === "backdropClick" && !closeOnBackdrop) return;
    onClose();
  }

  return (
    <Dialog open onClose={handleClose} fullWidth maxWidth={maxWidth} className="app-modal">
      <DialogTitle component="div" className="app-modal-title">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <IconButton aria-label="Close" size="small" onClick={onClose} disabled={busy}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers className={flush ? "app-modal-body app-modal-flush" : "app-modal-body"}>
        {children}
      </DialogContent>
      {actions && <DialogActions className="app-modal-actions">{actions}</DialogActions>}
    </Dialog>
  );
}
