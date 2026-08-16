# AI Internal App Builder

**Describe an internal tool in plain English → get a working app.**

I built this as a side project to explore an idea that's been stuck in my
head: what if you could describe a business tool the way you'd describe it
to a coworker, and just... get it? Not a mockup, an actual working app you
can click around in.

```
"Build me an employee leave management dashboard.
 I need a table of employees, leave balance, pending
 requests, and an approve/reject button."
        │
        ▼
  LLM (requirement parser)
        │
        ▼
  App schema (JSON: pages, data sources, components, actions)
        │
        ▼
  Schema → UI renderer (React)
        │
        ▼
  Working internal application
        │
        ▼
  "Add a department filter" / "Require confirmation before approving"
        │
        ▼
  LLM modifies the schema → UI re-renders
```

## The core idea: schema, not screenshot

The fun engineering problem here isn't "generate a nice-looking table" —
it's translating a fuzzy English request into a **small, well-defined schema**
that a renderer can execute deterministically, and that a second LLM call can
*edit* without regenerating the whole app from scratch. The schema is the
real product; the UI is just one way of interpreting it.

```json
{
  "name": "Employee Leave Manager",
  "pages": [
    {
      "name": "Dashboard",
      "dataSources": [{ "name": "employees", "records": [ ... ] }],
      "components": [
        { "type": "table", "dataSource": "employees",
          "columns": ["name", "balance", "status"],
          "rowActions": [
            { "label": "Approve", "actionType": "update_field",
              "field": "status", "value": "Approved",
              "visibleWhenField": "status", "visibleWhenValue": "Pending" }
          ] },
        { "type": "filter", "label": "Department", "field": "department",
          "dataSource": "employees" }
      ]
    }
  ]
}
```

Three component types cover a surprising amount of internal-tool ground:
**table**, **filter**, and **search** — plus row-level **actions**
(`update_field`, `remove_row`, optionally gated behind a confirmation step).
Adding a component type (a form, a chart) means extending the schema and
adding one renderer — the LLM side doesn't have to change.

## Architecture

- **Backend** — FastAPI. `/api/generate` turns a prompt into a schema (and
  6-10 rows of realistic mock data per data source, generated in the same
  call, so the app is immediately interactive). `/api/modify` takes the
  current schema plus a new instruction and returns an updated schema.
  Both are validated against Pydantic models before being returned, so a
  malformed LLM response fails loudly instead of shipping a broken app.
- **Frontend** — React + TypeScript + Vite. `SchemaRenderer` walks the
  schema and renders tables/filters/search bound to shared in-memory data
  sources; row actions mutate that state directly. A "Show generated
  schema" toggle exposes the raw JSON so you can see exactly what the
  model produced.

```
backend/
  main.py          FastAPI app: /api/generate, /api/modify
  llm_service.py   Prompt design + Anthropic API calls + JSON parsing
  models.py        Pydantic schema (the contract between LLM output and UI)
frontend/
  src/
    App.tsx                 Wires prompt bar → renderer → modify box
    components/
      PromptBar.tsx          Initial "describe your app" input
      ModifyBox.tsx           "Modify with AI" input
      SchemaRenderer.tsx      Schema → live UI, owns app state
      SchemaViewer.tsx        Raw JSON toggle
      renderers/
        TableRenderer.tsx     Table + row actions + confirm dialog
        FilterRenderer.tsx    Dropdown filter bound to a data source field
        SearchRenderer.tsx    Text search bound to a data source field
    types.ts                 TS mirror of the Pydantic schema
    api.ts                   Fetch wrapper for the two endpoints
```

## Running it

**Backend**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # add your ANTHROPIC_API_KEY
uvicorn main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env   # defaults to http://localhost:8000
npm run dev
```

Open `http://localhost:5173`, describe an internal tool, then iterate on it
with the "Modify with AI" box — e.g. *"Add a department filter"* or
*"Require confirmation before approving leave."*

## Ideas for where this could go

- Point the generator at a real API instead of mock data: inspect its
  schema, infer fields, and generate the same table/filter/action
  components against live data.
- A visual editor layered on top of the same schema, for drag-and-drop
  tweaks instead of natural-language ones.
- Auth, persistence, and multi-user support if this ever needed to be more
  than a prototype.
