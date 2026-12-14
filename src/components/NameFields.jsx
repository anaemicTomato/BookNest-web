import { UserRound } from "lucide-react";
import { Field, IconInput } from "./kit";

// Three inputs: First name, Middle name (optional), Last name. form = { firstName, middleName, lastName }
export default function NameFields({ idPrefix, form, change, autoFocus }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Field id={`${idPrefix}-first`} label="First name">
        <IconInput icon={UserRound} id={`${idPrefix}-first`} value={form.firstName} onChange={change("firstName")} placeholder="First name" maxLength={50} required autoFocus={autoFocus} />
      </Field>
      <Field id={`${idPrefix}-middle`} label="Middle name" hint="Optional">
        <IconInput icon={UserRound} id={`${idPrefix}-middle`} value={form.middleName} onChange={change("middleName")} placeholder="Middle name" maxLength={50} />
      </Field>
      <Field id={`${idPrefix}-last`} label="Last name">
        <IconInput icon={UserRound} id={`${idPrefix}-last`} value={form.lastName} onChange={change("lastName")} placeholder="Last name" maxLength={50} required />
      </Field>
    </div>
  );
}
