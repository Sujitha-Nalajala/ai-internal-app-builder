import { useState } from "react";

interface Props {
  onSubmit: (prompt: string) => void;
  loading: boolean;
}

const EXAMPLES = [
  "Build me an employee leave management dashboard. I need a table of employees, leave balance, pending requests, and an approve/reject button.",
  "Build an order fulfillment tool with a table of orders, a status filter, and a button to mark an order as shipped.",
  "Build a support ticket queue with a search box, a priority filter, and a button to close a ticket.",
];

export default function PromptBar({ onSubmit, loading }: Props) {
  const [value, setValue] = useState("");

  return (
    <div className="prompt-bar">
      <h1>Describe an internal tool</h1>
      <p className="subtitle">
        Plain English in → a working internal application out.
      </p>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Build me a leave management dashboard with..."
        rows={4}
      />
      <button
        disabled={loading || !value.trim()}
        onClick={() => onSubmit(value.trim())}
      >
        {loading ? "Generating..." : "Generate app"}
      </button>
      <div className="examples">
        <span>Try:</span>
        {EXAMPLES.map((ex) => (
          <button key={ex} className="example-chip" onClick={() => setValue(ex)}>
            {ex.slice(0, 46)}...
          </button>
        ))}
      </div>
    </div>
  );
}
