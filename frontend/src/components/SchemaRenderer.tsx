import { useMemo, useState } from "react";
import type { AppSchema, Record_, RowAction, TableComponent } from "../types";
import TableRenderer from "./renderers/TableRenderer";
import FilterRenderer from "./renderers/FilterRenderer";
import SearchRenderer from "./renderers/SearchRenderer";

interface Props {
  schema: AppSchema;
}

export default function SchemaRenderer({ schema }: Props) {
  // One tab per page, but most generated apps will have a single page.
  const [activePage, setActivePage] = useState(0);
  const page = schema.pages[activePage];

  // Local, mutable copy of each data source's records, keyed by name.
  // Re-seeded whenever the schema identity changes (new generation/modification).
  const [dataState, setDataState] = useState<Record<string, Record_[]>>(() =>
    Object.fromEntries(page.dataSources.map((ds) => [ds.name, ds.records]))
  );
  const [schemaRef, setSchemaRef] = useState(schema);
  if (schemaRef !== schema) {
    setSchemaRef(schema);
    setDataState(
      Object.fromEntries(
        schema.pages[activePage].dataSources.map((ds) => [ds.name, ds.records])
      )
    );
  }

  // Control (filter/search) values keyed by component id.
  const [controls, setControls] = useState<Record<string, string>>({});

  const setControl = (id: string, value: string) =>
    setControls((c) => ({ ...c, [id]: value }));

  const filteredFor = (dataSourceName: string): Record_[] => {
    let records = dataState[dataSourceName] || [];
    for (const comp of page.components) {
      if (comp.dataSource !== dataSourceName) continue;
      const val = controls[comp.id];
      if (!val) continue;
      if (comp.type === "filter") {
        records = records.filter((r) => String(r[comp.field] ?? "") === val);
      } else if (comp.type === "search") {
        const needle = val.toLowerCase();
        records = records.filter((r) =>
          String(r[comp.field] ?? "").toLowerCase().includes(needle)
        );
      }
    }
    return records;
  };

  const handleAction = (
    table: TableComponent,
    filteredRecords: Record_[],
    filteredIndex: number,
    action: RowAction
  ) => {
    const record = filteredRecords[filteredIndex];
    setDataState((state) => {
      const source = state[table.dataSource] || [];
      const originalIndex = source.indexOf(record);
      if (originalIndex === -1) return state;
      let next: Record_[];
      if (action.actionType === "remove_row") {
        next = source.filter((_, i) => i !== originalIndex);
      } else {
        next = source.map((r, i) =>
          i === originalIndex ? { ...r, [action.field as string]: action.value } : r
        );
      }
      return { ...state, [table.dataSource]: next };
    });
  };

  const pageDataSourceNames = useMemo(
    () => page.dataSources.map((d) => d.name),
    [page]
  );

  return (
    <div className="app-render">
      <div className="app-render-header">
        <h2>{schema.name}</h2>
        {schema.description && <p className="app-desc">{schema.description}</p>}
      </div>

      {schema.pages.length > 1 && (
        <div className="page-tabs">
          {schema.pages.map((p, i) => (
            <button
              key={p.name}
              className={i === activePage ? "active" : ""}
              onClick={() => setActivePage(i)}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      {pageDataSourceNames.map((dsName) => {
        const relatedComponents = page.components.filter(
          (c) => c.dataSource === dsName
        );
        const table = relatedComponents.find(
          (c) => c.type === "table"
        ) as TableComponent | undefined;
        const controlComponents = relatedComponents.filter(
          (c) => c.type !== "table"
        );
        const records = filteredFor(dsName);

        return (
          <div className="data-block" key={dsName}>
            {controlComponents.length > 0 && (
              <div className="controls-row">
                {controlComponents.map((c) =>
                  c.type === "filter" ? (
                    <FilterRenderer
                      key={c.id}
                      component={c}
                      records={dataState[dsName] || []}
                      value={controls[c.id] || ""}
                      onChange={(v) => setControl(c.id, v)}
                    />
                  ) : (
                    <SearchRenderer
                      key={c.id}
                      component={c}
                      value={controls[c.id] || ""}
                      onChange={(v) => setControl(c.id, v)}
                    />
                  )
                )}
              </div>
            )}
            {table && (
              <TableRenderer
                component={table}
                records={records}
                onAction={(rowIndex, action) =>
                  handleAction(table, records, rowIndex, action)
                }
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
