import { useEffect } from "react";
import { toast as notify } from "sonner";

// toast = { message, severity: "success" | "warning" | "error" } or null
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const show = notify[toast.severity] ?? notify.success;
    show(toast.message, { id: toast.message, duration: 6000 });
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  return null;
}