import { UserRound } from "lucide-react";
import { Field, IconInput } from "./kit";
import { cleanName } from "../utils/people";

// Three inputs: First name, Middle name (optional), Last name. form = { firstName, middleName, lastName }
export default function NameFields({ idPrefix, form, change, autoFocus }) {
  // digits and symbols are removed as the person types
  const onName = (field) => (e) => change(field)({ target: { value: cleanName(e.target.value) } });
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Field id={`${idPrefix}-first`} label="First name">
        <IconInput icon={UserRound} id={`${idPrefix}-first`} value={form.firstName} onChange={onName("firstName")} placeholder="First name" maxLength={50} required autoFocus={autoFocus} />
      </Field>
      <Field id={`${idPrefix}-middle`} label="Middle name" hint="Optional">
        <IconInput icon={UserRound} id={`${idPrefix}-middle`} value={form.middleName} onChange={onName("middleName")} placeholder="Middle name" maxLength={50} />
      </Field>
      <Field id={`${idPrefix}-last`} label="Last name">
        <IconInput icon={UserRound} id={`${idPrefix}-last`} value={form.lastName} onChange={onName("lastName")} placeholder="Last name" maxLength={50} required />
      </Field>
    </div>
  );
}
