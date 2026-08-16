import type { SearchComponent } from "../../types";

interface Props {
  component: SearchComponent;
  value: string;
  onChange: (value: string) => void;
}

export default function SearchRenderer({ component, value, onChange }: Props) {
  return (
    <div className="control search-control">
      <input
        type="text"
        placeholder={component.placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
