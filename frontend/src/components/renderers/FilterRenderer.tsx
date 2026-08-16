import type { FilterComponent, Record_ } from "../../types";

interface Props {
  component: FilterComponent;
  records: Record_[];
  value: string;
  onChange: (value: string) => void;
}

export default function FilterRenderer({ component, records, value, onChange }: Props) {
  const options = Array.from(
    new Set(records.map((r) => String(r[component.field] ?? "")))
  ).filter(Boolean);

  return (
    <div className="control filter-control">
      <label>{component.label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
