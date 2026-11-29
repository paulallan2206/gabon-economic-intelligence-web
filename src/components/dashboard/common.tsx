import { Link } from "@tanstack/react-router";
import {
  ArrowDownToLine,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  Database,
  Info,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePeriod } from "./period-context";
import { indicators, latestObservation, observations, type IndicatorId } from "@/lib/economic-data";
import type { ReactNode } from "react";
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          <span />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <Button asChild variant="outline" className="source-button">
        <Link to="/donnees">
          <Database />
          Voir les données
          <ArrowUpRight />
        </Link>
      </Button>
    </div>
  );
}
export function PeriodFilter() {
  const { start, end, setPeriod } = usePeriod();
  const years = Array.from({ length: 26 }, (_, index) => 2000 + index);
  return (
    <div className="filter-bar">
      <div className="period-filter">
        <CalendarDays size={16} />
        <span>Période d’analyse</span>
        <select
          aria-label="Année de début"
          value={start}
          onChange={(e) => setPeriod(Number(e.target.value), end)}
        >
          {years
            .filter((year) => year <= end)
            .map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
        </select>
        <span className="period-dash">—</span>
        <select
          aria-label="Année de fin"
          value={end}
          onChange={(e) => setPeriod(start, Number(e.target.value))}
        >
          {years
            .filter((year) => year >= start)
            .map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
        </select>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setPeriod(2000, 2025)}
          aria-label="Réinitialiser la période"
          title="Réinitialiser la période"
        >
          <SlidersHorizontal size={15} />
        </Button>
      </div>
      <div className="data-status">
        <span />
        En attente des données sources
      </div>
    </div>
  );
}
export function DataNotice() {
  return (
    <div className="data-notice">
      <Info size={17} />
      <p>
        <strong>La rigueur avant les chiffres.</strong> Les indicateurs seront disponibles après
        l’import des fichiers réels. Aucune donnée n’est simulée.
      </p>
      <Link to="/donnees">
        En savoir plus <ArrowUpRight size={14} />
      </Link>
    </div>
  );
}
export function Kpi({
  id,
  icon,
  accent = "green",
}: {
  id: IndicatorId;
  icon: ReactNode;
  accent?: string;
}) {
  const { start, end } = usePeriod();
  const metric = indicators[id];
  const latest = latestObservation(observations, id, start, end);
  return (
    <article className={`kpi-card accent-${accent}`}>
      <div className="kpi-top">
        <span>{metric.label}</span>
        <div className="kpi-icon">{icon}</div>
      </div>
      <div className="kpi-value">
        {latest
          ? new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(latest.value ?? NaN)
          : "—"}
        <span>{metric.unit}</span>
      </div>
      <div className="kpi-foot">
        <span className="small-status-dot" />
        {latest ? `${latest.year} · ${latest.source}` : "Donnée non disponible"}
        <span className="kpi-period">
          {start}–{end}
        </span>
      </div>
    </article>
  );
}
export function EmptyChart({
  title,
  subtitle,
  legend,
  children,
  compact = false,
}: {
  title: string;
  subtitle: string;
  legend: { label: string; tone: string }[];
  children?: ReactNode;
  compact?: boolean;
}) {
  const { start, end } = usePeriod();
  const ticks = Array.from(
    new Set([
      start,
      Math.round(start + (end - start) / 4),
      Math.round(start + (end - start) / 2),
      Math.round(start + ((end - start) * 3) / 4),
      end,
    ]),
  );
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
            disabled
            title="Export disponible après import"
            aria-label="Exporter le graphique"
          >
            <ArrowDownToLine />
          </Button>
        )}
      </div>
      <div className="chart-legends">
        {legend.map((item) => (
          <span key={item.label}>
            <i className={`legend-line tone-${item.tone}`} />
            {item.label}
          </span>
        ))}
      </div>
      <div className="empty-chart">
        <div className="chart-grid" />
        <div className="empty-chart-message">
          <span className="empty-chart-icon">
            <ChartNoAxesCombined size={25} />
          </span>
          <strong>Les données donnent le tempo.</strong>
          <span>Cette série attend ses données sources.</span>
          <Link to="/donnees">
            Consulter la couverture <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
      <div className="chart-x-axis">
        {ticks.map((year) => (
          <span key={year}>{year}</span>
        ))}
      </div>
      <div className="chart-source">
        <span>
          Source :{" "}
          {legend.some((l) => l.tone === "gold")
            ? "WDI · FMI · Banque de France"
            : "Banque mondiale · WDI"}
        </span>
        <span>
          {start}–{end}
        </span>
      </div>
    </section>
  );
}
export function SectionHeading({
  number,
  title,
  detail,
}: {
  number: string;
  title: string;
  detail?: string;
}) {
  return (
    <div className="section-heading">
      <h2>
        <span>{number}</span>
        {title}
      </h2>
      {detail && <span>{detail}</span>}
    </div>
  );
}
