import { AlertTriangle, HelpCircle, LoaderCircle } from "lucide-react";
import {
  AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { dangerBtn, outlineBtn, primaryBtn } from "./kit";

export default function ConfirmDialog({
  open, title, message, confirmLabel = "Confirm", danger = false, busy = false, onConfirm, onCancel,
}) {
  const Icon = danger ? AlertTriangle : HelpCircle;
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && !busy && onCancel()}>
      <AlertDialogContent className="gap-0 overflow-hidden rounded-xl border border-[#BCCFC6] bg-white p-0 shadow-2xl shadow-[#1E4637]/25 ring-0 sm:max-w-md">
        <AlertDialogHeader className="flex-row items-start gap-3 px-6 py-5 text-left">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${danger ? "bg-red-50 text-red-600 ring-red-100" : "bg-[#E4F5EE] text-[#269A7E] ring-[#CBE9DE]"}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <AlertDialogTitle className="text-base font-extrabold text-[#203C34]">{title}</AlertDialogTitle>
            <AlertDialogDescription className="mt-1 text-sm leading-6 text-[#71847A]">{message}</AlertDialogDescription>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter className="mx-0 mb-0 flex-row justify-end gap-2 rounded-none border-t border-[#E3ECE7] bg-[#F5F9F7] px-6 py-4">
          <Button variant="outline" onClick={onCancel} disabled={busy} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
          <Button onClick={onConfirm} disabled={busy} className={`h-10 px-5 text-sm ${danger ? dangerBtn : primaryBtn}`}>
            {busy && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}