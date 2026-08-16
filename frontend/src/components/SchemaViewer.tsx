import { useState } from "react";
import type { AppSchema } from "../types";

export default function SchemaViewer({ schema }: { schema: AppSchema }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="schema-viewer">
      <button className="schema-toggle" onClick={() => setOpen((o) => !o)}>
        {open ? "Hide" : "Show"} generated schema
      </button>
      {open && <pre>{JSON.stringify(schema, null, 2)}</pre>}
    </div>
  );
}
