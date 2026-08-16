import { useState } from "react";

interface Props {
  onSubmit: (instruction: string) => void;
  loading: boolean;
}

export default function ModifyBox({ onSubmit, loading }: Props) {
  const [value, setValue] = useState("");

  const submit = () => {
    if (!value.trim()) return;
    onSubmit(value.trim());
    setValue("");
  };

  return (
    <div className="modify-box">
      <input
        type="text"
        placeholder='Modify with AI — e.g. "Add a department filter" or "Require confirmation before approving"'
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
      />
      <button disabled={loading || !value.trim()} onClick={submit}>
        {loading ? "Updating..." : "Update app"}
      </button>
    </div>
  );
}
