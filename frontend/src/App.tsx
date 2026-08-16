import { useState } from "react";
import type { AppSchema } from "./types";
import { generateApp, modifyApp } from "./api";
import PromptBar from "./components/PromptBar";
import ModifyBox from "./components/ModifyBox";
import SchemaRenderer from "./components/SchemaRenderer";
import SchemaViewer from "./components/SchemaViewer";

export default function App() {
  const [schema, setSchema] = useState<AppSchema | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (prompt: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateApp(prompt);
      setSchema(result);
    } catch (e: any) {
      setError(e.message || "Failed to generate app");
    } finally {
      setLoading(false);
    }
  };

  const handleModify = async (instruction: string) => {
    if (!schema) return;
    setLoading(true);
    setError(null);
    try {
      const result = await modifyApp(schema, instruction);
      setSchema(result);
    } catch (e: any) {
      setError(e.message || "Failed to update app");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <span className="logo-dot" />
        <span className="brand">AI Internal App Builder</span>
      </header>

      <main>
        {!schema && <PromptBar onSubmit={handleGenerate} loading={loading} />}

        {error && <div className="error-banner">{error}</div>}

        {schema && (
          <>
            <ModifyBox onSubmit={handleModify} loading={loading} />
            <SchemaRenderer schema={schema} />
            <SchemaViewer schema={schema} />
            <button className="reset-link" onClick={() => setSchema(null)}>
              Start a new app
            </button>
          </>
        )}
      </main>
    </div>
  );
}
