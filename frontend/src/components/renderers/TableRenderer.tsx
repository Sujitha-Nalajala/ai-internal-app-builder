import { useState } from "react";
import type { Record_, RowAction, TableComponent } from "../../types";

interface Props {
  component: TableComponent;
  records: Record_[];
  onAction: (rowIndex: number, action: RowAction) => void;
}

export default function TableRenderer({ component, records, onAction }: Props) {
  const [confirmTarget, setConfirmTarget] = useState<{
    rowIndex: number;
    action: RowAction;
  } | null>(null);

  const runAction = (rowIndex: number, action: RowAction) => {
    if (action.confirm) {
      setConfirmTarget({ rowIndex, action });
    } else {
      onAction(rowIndex, action);
    }
  };

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {component.columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
            {component.rowActions && component.rowActions.length > 0 && (
              <th>Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {records.length === 0 && (
            <tr>
              <td
                className="empty-row"
                colSpan={component.columns.length + 1}
              >
                No matching rows
              </td>
            </tr>
          )}
          {records.map((row, i) => (
            <tr key={i}>
              {component.columns.map((col) => (
                <td key={col}>{String(row[col] ?? "")}</td>
              ))}
              {component.rowActions && component.rowActions.length > 0 && (
                <td className="actions-cell">
                  {component.rowActions
                    .filter(
                      (a) =>
                        !a.visibleWhenField ||
                        row[a.visibleWhenField] === a.visibleWhenValue
                    )
                    .map((a) => (
                      <button
                        key={a.label}
                        className={`row-action ${a.actionType}`}
                        onClick={() => runAction(i, a)}
                      >
                        {a.label}
                      </button>
                    ))}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {confirmTarget && (
        <div className="confirm-overlay">
          <div className="confirm-box">
            <p>
              Are you sure you want to <strong>{confirmTarget.action.label}</strong>
              ?
            </p>
            <div className="confirm-buttons">
              <button
                onClick={() => {
                  onAction(confirmTarget.rowIndex, confirmTarget.action);
                  setConfirmTarget(null);
                }}
              >
                Confirm
              </button>
              <button
                className="secondary"
                onClick={() => setConfirmTarget(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
