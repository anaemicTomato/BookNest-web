import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { outlineBtn, primaryBtn } from "./kit";

// Shows the finished PDF first. Nothing is saved until the person presses "Save PDF".
// report = { doc, filename } from buildReportPdf().
export default function ReportPreviewModal({ report, onClose }) {
  const [closeRef, close] = useModalClose();
  // the preview is an in-memory file (blob). It is released when the window is closed.
  const [url] = useState(() => URL.createObjectURL(report.doc.output("blob")));
  const finish = () => {
    URL.revokeObjectURL(url);
    onClose();
  };

  function save() {
    report.doc.save(report.filename);
    toast.success("Report saved as a PDF file.");
  }

  return (
    <AppModal
      icon={FileText}
      title="Report preview"
      subtitle={`${report.filename}. Check the report, then save it.`}
      onClose={finish}
      closeRef={closeRef}
      closeOnBackdrop
      maxWidth="xl"
      flush
      actions={
        <>
          <Button variant="outline" onClick={() => close(finish)} className={`h-10 px-5 ${outlineBtn}`}>Close</Button>
          <Button onClick={save} className={`h-10 gap-2 px-5 text-sm ${primaryBtn}`}>
            <Download className="h-4 w-4" />Save PDF
          </Button>
        </>
      }
    >
      <iframe title="Report preview" src={url} className="h-[65vh] w-full border-0 bg-[#F5F9F7]" />
      <p className="border-t border-[#E3ECE7] px-6 py-2 text-xs text-[#91A39A]">
        If the preview is blank on this device, press Save PDF and open the file.
      </p>
    </AppModal>
  );
}
