import { useCallback, useEffect, useRef, useState } from "react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

// How long the closing animation plays before the parent unmounts the modal.
// Keep it equal to the duration-200 below (and no shorter than your ui/dialog.jsx animation).
const CLOSE_MS = 120;

// Lets a modal's own buttons close with the animation:  const [closeRef, close] = useModalClose();
//   <AppModal closeRef={closeRef} ...>   <Button onClick={() => close(onClose)}>   close(() => onSaved(msg))
export function useModalClose() {
  const ref = useRef(null);
  const close = useCallback((after) => {
    if (ref.current) ref.current(after);
    else after?.();
  }, []);
  return [ref, close];
}

export default function AppModal({
  icon: Icon, title, subtitle, onClose, closeRef, busy = false, closeOnBackdrop = false,
  maxWidth = "sm", flush = false, actions, children,
}) {
  const [open, setOpen] = useState(true);
  const timer = useRef(null);

  const requestClose = useCallback(
    (after = onClose) => {
      setOpen(false); // plays the exit animation
      clearTimeout(timer.current);
      timer.current = setTimeout(() => after?.(), CLOSE_MS);
    },
    [onClose],
  );

  useEffect(() => {
    if (closeRef) closeRef.current = requestClose;
  }, [closeRef, requestClose]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Dialog
      open={open}
      onOpenChange={(next, details) => {
        if (next || busy) return;
        if (!closeOnBackdrop && details?.reason === "outside-press") return;
        requestClose();
      }}
    >
      <DialogContent
        className={`flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-xl border border-[#BCCFC6] bg-white p-0 shadow-2xl shadow-[#1E4637]/25 ring-0 ${
          maxWidth === "xl" ? "sm:max-w-5xl" : maxWidth === "md" ? "sm:max-w-2xl" : "sm:max-w-lg"
        }`}
      >

        <DialogHeader className="flex-row items-center gap-3 border-b border-[#E3ECE7] bg-gradient-to-b from-[#F4FAF7] to-white px-6 py-4 pr-12">
          {Icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E4F5EE] text-[#269A7E] ring-1 ring-[#CBE9DE]">
              <Icon className="h-5 w-5" strokeWidth={2} />
            </div>
          )}
          <div className="min-w-0">
            <DialogTitle className="text-base font-extrabold text-[#203C34]">{title}</DialogTitle>
            <DialogDescription className={subtitle ? "mt-0.5 text-xs text-[#84968D]" : "sr-only"}>
              {subtitle ?? title}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className={`min-h-0 flex-1 overflow-y-auto ${flush ? "" : "px-6 py-5"}`}>{children}</div>

        {actions && (
          <DialogFooter className="mx-0 mb-0 flex-row flex-wrap items-center justify-end gap-2 rounded-none border-t border-[#E3ECE7] bg-[#F5F9F7] px-6 py-4">
            {actions}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}