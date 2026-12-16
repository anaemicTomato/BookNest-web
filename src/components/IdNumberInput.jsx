import { IdCard } from "lucide-react";
import { Field, IconInput } from "./kit";
import { formatIdNumber } from "../utils/people";

// The ID number is always YYYY-NNNN: the year they enrolled, then their enrollment number (0336 = 336th student)
export default function IdNumberInput({ id, value, onChange, hint }) {
  return (
    <Field id={id} label="ID number" hint={hint ?? "Format: year-number, like 2024-0336."}>
      <IconInput
        icon={IdCard}
        id={id}
        value={value}
        onChange={(e) => onChange(formatIdNumber(e.target.value))}
        placeholder="2024-0336"
        inputMode="numeric"
        maxLength={9}
        pattern="\d{4}-\d{4}"
        title="Use the format 2024-0336 (4 digits, a dash, 4 digits)"
        required
      />
    </Field>
  );
}
