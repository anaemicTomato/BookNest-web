import { Chip } from "@mui/material";

// "All" plus one chip per category, like the member Catalog. value is a category id or null (All).
export default function CategoryChips({ categories, value, onChange }) {
  return (
    <div className="category-chips" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Chip
        label="All"
        clickable
        color={value === null ? "primary" : "default"}
        variant={value === null ? "filled" : "outlined"}
        onClick={() => onChange(null)}
      />
      {categories.map((c) => (
        <Chip
          key={c.id}
          label={c.name}
          clickable
          color={value === c.id ? "primary" : "default"}
          variant={value === c.id ? "filled" : "outlined"}
          onClick={() => onChange(c.id)}
        />
      ))}
    </div>
  );
}
