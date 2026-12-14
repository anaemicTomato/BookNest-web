const chip = (on) =>
  `rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
    on ? "border-[#4BC3A8] bg-[#E9F7F1] text-[#269A7E]" : "border-[#E1ECE7] text-[#71847A] hover:border-[#B7DCD0]"
  }`;

// "All" plus one chip per category. value is a category id or null (All).
export default function CategoryChips({ categories, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={chip(value === null)} onClick={() => onChange(null)}>All</button>
      {categories.map((c) => (
        <button key={c.id} type="button" className={chip(value === c.id)} onClick={() => onChange(c.id)}>
          {c.name}
        </button>
      ))}
    </div>
  );
}