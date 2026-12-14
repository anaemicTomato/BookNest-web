import { useState } from "react";
import { Banknote, CalendarDays, Library, LoaderCircle, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppModal, { useModalClose } from "./AppModal";
import { ErrorBanner, Field, IconInput, outlineBtn, primaryBtn } from "./kit";
import { saveSettings } from "../api/staff";

// Loan rules: fine per late day, books each member can borrow, days before a book is late.
// settings = { loanDays, fineRatePerDay, maxActiveLoans }. onSaved(res) gets the saved values.
export default function SettingsModal({ settings, onClose, onSaved }) {
  const [closeRef, close] = useModalClose();
  const [form, setForm] = useState({
    loanDays: String(settings.loanDays),
    fineRatePerDay: String(settings.fineRatePerDay),
    maxActiveLoans: String(settings.maxActiveLoans),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const loanDays = Number(form.loanDays);
    const fineRatePerDay = Number(form.fineRatePerDay);
    const maxActiveLoans = Number(form.maxActiveLoans);
    if (!Number.isInteger(loanDays) || loanDays < 1) return setError("Loan duration must be a whole number of days, at least 1.");
    if (!(fineRatePerDay >= 0) || form.fineRatePerDay.trim() === "") return setError("The fine per day cannot be negative.");
    if (!Number.isInteger(maxActiveLoans) || maxActiveLoans < 1) return setError("Each member must be allowed at least 1 book.");

    setSaving(true);
    setError("");
    try {
      const res = await saveSettings({ loanDays, fineRatePerDay, maxActiveLoans });
      close(() => onSaved(res));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <AppModal
      icon={Settings}
      title="Library settings"
      subtitle="These rules apply to every new loan and return."
      onClose={onClose}
      closeRef={closeRef}
      busy={saving}
      actions={
        <>
          <Button variant="outline" onClick={() => close(onClose)} disabled={saving} className={`h-10 px-5 ${outlineBtn}`}>Cancel</Button>
          <Button type="submit" form="settings-form" disabled={saving} className={`h-10 px-5 text-sm ${primaryBtn}`}>
            {saving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}Save
          </Button>
        </>
      }
    >
      <form id="settings-form" onSubmit={handleSubmit} className="space-y-5">
        {error && <ErrorBanner message={error} />}
        <Field id="st-fine" label="Fine per late day (₱)" hint="Charged for each day after the due date.">
          <IconInput icon={Banknote} id="st-fine" type="number" min="0" step="0.5" value={form.fineRatePerDay} onChange={change("fineRatePerDay")} required />
        </Field>
        <Field id="st-max" label="Books each member can borrow" hint="How many books one member can have out at the same time.">
          <IconInput icon={Library} id="st-max" type="number" min="1" step="1" value={form.maxActiveLoans} onChange={change("maxActiveLoans")} required />
        </Field>
        <Field id="st-days" label="Loan duration (days)" hint="A book is late once it is kept longer than this.">
          <IconInput icon={CalendarDays} id="st-days" type="number" min="1" step="1" value={form.loanDays} onChange={change("loanDays")} required />
        </Field>
      </form>
    </AppModal>
  );
}
