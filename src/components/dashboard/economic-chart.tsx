import "@/dashboard-data.css";
import { useEffect, useState, type ReactNode } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownToLine, ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";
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
interface Series {
  id: IndicatorId;
  label: string;
  tone: string;
}
function ObservationTooltip({
  active,
  label,
  series,
}: {
  active?: boolean;
  label?: string | number;
  series: Series[];
}) {
  if (!active || label === undefined) return null;
  return (
    <div className="observation-tooltip">
      <strong>{label}</strong>
      {series.map((item) => {
        const observation = observations.find(
          (row) => row.indicator === item.id && row.year === Number(label),
        );
        return (
          <div key={item.id}>
            <span className={`tooltip-name accent-${item.tone}`}>{indicators[item.id].label}</span>
            <b>
              {formatNumber(observation?.value ?? null)} <small>{indicators[item.id].unit}</small>
            </b>
            <small>
              {observation?.source} · {statusLabels[observation?.status ?? "missing"]}{" "}
              {observation?.reference !== observation?.source ? observation?.reference : ""}
            </small>
          </div>
        );
      })}
    </div>
  );
}
export function EconomicChart({
  title,
  subtitle,
  series,
  children,
  compact = false,
}: {
  title: string;
  subtitle: string;
  series: Series[];
  children?: ReactNode;
  compact?: boolean;
}) {
  const { start, end } = usePeriod();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const rows = chartRows(
    series.map((item) => item.id),
    start,
    end,
  );
  const hasData = rows.some((row) => series.some((item) => row[item.id] !== null));
  const sources = [...new Set(series.map((item) => indicators[item.id].source))].join(" · ");
  return (
    <section className={`chart-panel ${compact ? "compact" : ""}`}>
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {children ?? (
          <Button
            variant="ghost"
            size="icon"
            disabled={!hasData}
            onClick={() =>
              exportObservations(
                start,
                end,
                series.map((item) => item.id),
              )
            }
            title="Exporter les données du graphique"
            aria-label={`Exporter les données : ${title}`}
          >
            <ArrowDownToLine />
          </Button>
        )}
      </div>
      <div className="chart-legends">
        {series.map((item) => (
          <span key={item.id}>
            <i className={`legend-line tone-${item.tone}`} />
            {item.label}
          </span>
        ))}
      </div>
      <div
        className="economic-chart"
        role="img"
        aria-label={`${title}, ${start}–${end}, ${subtitle}`}
      >
        {!hydrated ? (
          <div className="chart-loading" role="status">
            Chargement du graphique…
          </div>
        ) : !hasData ? (
          <div className="chart-unavailable">
            <ChartNoAxesCombined />
            <strong>Aucune observation sur cette période.</strong>
            <span>Les valeurs manquantes ne sont pas remplacées.</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={rows}
              margin={{ top: 15, right: 12, bottom: 5, left: compact ? -23 : -15 }}
              accessibilityLayer
            >
              <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 4" />
              <XAxis
                dataKey="year"
                type="number"
                domain={[start, end]}
                allowDecimals={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(value) =>
                  new Intl.NumberFormat("fr-FR", {
                    notation: Math.abs(Number(value)) >= 1000 ? "compact" : "standard",
                    maximumFractionDigits: 1,
                  }).format(Number(value))
                }
              />
              <ReferenceLine y={0} stroke="var(--border)" />
              <Tooltip
                content={<ObservationTooltip series={series} />}
                cursor={{ stroke: "var(--border)" }}
              />
              {series.map((item) => (
                <Line
                  key={item.id}
                  dataKey={item.id}
                  name={item.label}
                  type="linear"
                  stroke={`var(--${item.tone === "green" ? "primary" : item.tone === "gold" ? "gold-ink" : "blue"})`}
                  strokeWidth={2}
                  dot={{ r: 2, strokeWidth: 0 }}
                  activeDot={{ r: 4 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      <div className="chart-source">
        <span>Source : {sources}</span>
        <span>
          {start}–{end} · valeurs manquantes conservées
        </span>
      </div>
    </section>
  );
}
