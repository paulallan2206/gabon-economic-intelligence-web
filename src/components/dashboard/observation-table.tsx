import { Button } from "@/components/ui/button";
import { ArrowDownToLine } from "lucide-react";
import {
  chartRows,
  exportObservations,
  formatNumber,
  indicators,
  observations,
  statusLabels,
  type IndicatorId,
} from "@/lib/economic-data";
import { usePeriod } from "./period-context";
export function ObservationTable() {
  const { start, end } = usePeriod();
  const ids = Object.keys(indicators) as IndicatorId[];
  return (
    <div className="data-table-panel observation-table">
      <div className="table-toolbar">
        <span>
          Observations annuelles · {start}–{end}
        </span>
        <Button variant="outline" size="sm" onClick={() => exportObservations(start, end)}>
          <ArrowDownToLine />
          Exporter le CSV
        </Button>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Année</th>
              {ids.map((id) => (
                <th key={id}>
                  {indicators[id].shortLabel}
                  <small>{indicators[id].unit}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chartRows(ids, start, end).map((row) => (
              <tr key={row["year"]}>
                <td>{row["year"]}</td>
                {ids.map((id) => {
                  const observation = observations.find(
                    (item) => item.year === row["year"] && item.indicator === id,
                  );
                  return (
                    <td
                      key={id}
                      title={`${observation?.source} · ${observation?.reference} · ${statusLabels[observation?.status ?? "missing"]}`}
                    >
                      <span>{formatNumber(row[id] ?? null)}</span>
                      {id === "oil_revenue" && (
                        <small>{statusLabels[observation?.status ?? "missing"]}</small>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
