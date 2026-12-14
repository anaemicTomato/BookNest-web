import { SearchInput } from "./kit";

export default function SearchField({ value, onChange, placeholder }) {
  return <SearchInput value={value} onChange={onChange} placeholder={placeholder} />;
}