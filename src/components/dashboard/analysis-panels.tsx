import { useEffect, useState } from "react";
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
import { Info, Scale } from "lucide-react";
import { usePeriod } from "./period-context";
import { formatNumber, indicators, observations, oilIds, statusLabels } from "@/lib/economic-data";
import {
  BASE_YEAR,
  baseIndexRows,
  gapSummary,
  gdpComparison,
  nationalPopulationCheck,
  populationValidation,
  yearsOver,
} from "@/lib/analysis-data";

const stroke = { green: "var(--primary)", blue: "var(--blue)", gold: "var(--gold-ink)" } as const;
type Tone = keyof typeof stroke;
interface Line_ {
  key: string;
  label: string;
  tone: Tone;
  unit: string;
  meta?: (year: number) => string;
}

function useHydrated() {
  const [h, set] = useState(false);
  useEffect(() => set(true), []);
  return h;
}

function SimpleChart({
  rows,
  lines,
  label,
  reference,
}: {
  rows: Record<string, number | null>[];
  lines: Line_[];
  label: string;
  reference: number;
}) {
  const { start, end } = usePeriod();
  const hydrated = useHydrated();
  const hasData = rows.some((r) => lines.some((l) => r[l.key] !== null));
  return (
    <>
      <div className="chart-legends">
        {lines.map((l) => (
          <span key={l.key}>
            <i className={`legend-line tone-${l.tone}`} />
            {l.label}
          </span>
        ))}
      </div>
      <div className="economic-chart" role="img" aria-label={label}>
        {!hydrated ? (
          <div className="chart-loading" role="status">Chargement du graphique…</div>
        ) : !hasData ? (
          <div className="chart-unavailable">
            <strong>Aucune observation commune sur cette période.</strong>
            <span>Les valeurs manquantes ne sont pas remplacées.</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 15, right: 12, bottom: 5, left: -15 }} accessibilityLayer>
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
              />
              <ReferenceLine y={reference} stroke="var(--border)" />
              <Tooltip
                cursor={{ stroke: "var(--border)" }}
                content={({ active, label: year }) =>
                  active && typeof year === "number" ? (
                    <div className="observation-tooltip">
                      <strong>{year}</strong>
                      {lines.map((l) => {
                        const v = rows.find((r) => r["year"] === year)?.[l.key] ?? null;
                        return (
                          <div key={l.key}>
                            <span>{l.label}</span>
                            <b>{v === null ? "Non disponible" : `${formatNumber(v)} ${l.unit}`}</b>
                            {l.meta && <small>{l.meta(year)}</small>}
                          </div>
                        );
                      })}
                    </div>
                  ) : null
                }
              />
              {lines.map((l) => (
                <Line
                  key={l.key}
                  dataKey={l.key}
                  name={l.label}
                  type="linear"
                  stroke={stroke[l.tone]}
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
    </>
  );
}

const meta = (id: (typeof oilIds)[number]) => (year: number) => {
  const o = observations.find((r) => r.indicator === id && r.year === year);
  if (!o || o.value === null) return "Hors échantillon commun";
  return `Niveau ${formatNumber(o.value)} ${indicators[id].unit} · ${o.source}${o.status ? " · " + (statusLabels[o.status] ?? o.status) : ""}`;
};

export function BaseIndexChart() {
  const { start, end } = usePeriod();
  const rows = baseIndexRows(start, end);
  const years = rows.filter((r) => r["oil_rents"] !== null).map((r) => r["year"]);
  const tones: Tone[] = ["green", "blue", "gold"];
  const names = ["Productive", "Commerciale", "Budgétaire"];
  return (
    <section className="chart-panel">
      <div className="panel-heading">
        <div>
          <h2>Indice base 100 des trois dépendances</h2>
          <p><strong>Indice base 100 en 2000. La référence reste fixe quelle que soit la période sélectionnée.</strong></p>
          <p>Indice sans unité · année de référence {BASE_YEAR} = 100 · échantillon commun aux trois dimensions</p>
        </div>
      </div>
      <SimpleChart
        rows={rows}
        reference={100}
        label={`Indice base 100 (${BASE_YEAR}), ${start}–${end}`}
        lines={oilIds.map((id, i) => ({ key: id, label: names[i]!, tone: tones[i]!, unit: "", meta: meta(id) }))}
      />
      <div className="chart-source">
        <span>Source : Banque mondiale · WDI ; FMI · Banque de France · fichier oil_dependency_index_base100.csv</span>
        <span>
          {years.length} années communes affichées ({start}–{end}) · 2006 et 2011 absents, aucune interpolation
        </span>
      </div>
      <div className="reading-note">
        <Info />
        <div>
          <h3>Comment lire cet indice</h3>
          <p>
            Chaque série est divisée par sa propre valeur de {BASE_YEAR}, puis multipliée par 100. Une valeur de 50 signifie
            que la part est deux fois plus faible qu’en {BASE_YEAR}. L’indice compare des trajectoires, pas des niveaux :
            les trois dénominateurs (PIB, exportations, recettes publiques) restent différents. La référence reste {BASE_YEAR}{" "}
            même lorsque le filtre commence plus tard ; seules les années renseignées pour les trois dimensions (2000–2021) sont
            tracées.
          </p>
        </div>
      </div>
    </section>
  );
}

function GapStats({ rows, unit }: { rows: { gap: number | null }[]; unit: string }) {
  const s = gapSummary(rows);
  if (!s) return <p className="matrix-footnote">Aucune année comparable sur cette période.</p>;
  return (
    <div className="stats-grid">
      <div><span>Années comparées</span><strong>{s.n}</strong></div>
      <div><span>Écart absolu moyen</span><strong>{formatNumber(s.meanAbs, 3)} {unit}</strong></div>
      <div><span>Écart absolu maximal</span><strong>{formatNumber(s.maxAbs, 3)} {unit}</strong></div>
      <div><span>Années à plus de 0,1 pt</span><strong>{s.over01}</strong></div>
    </div>
  );
}

function DivergenceList({ rows }: { rows: { year: number; gap: number | null }[] }) {
  const over = yearsOver(rows);
  return (
    <div className="matrix-footnote">
      <strong>Années où l’écart dépasse 0,1 point ({over.length}) : </strong>
      {over.length
        ? over.map((r) => `${r.year} (${r.gap! > 0 ? "+" : ""}${formatNumber(r.gap, 2)})`).join(" · ")
        : "aucune"}
    </div>
  );
}
export function GdpComparison() {
  const { start, end } = usePeriod();
  const rows = gdpComparison(start, end);
  return (
    <section className="chart-panel">
      <div className="panel-heading">
        <div>
          <h2>PIB réel : Banque mondiale (référence) et Gabon Eco (comparaison)</h2>
          <p>Croissance annuelle du PIB réel · % · {start}–{end}</p>
        </div>
        <Scale />
      </div>
      <SimpleChart
        rows={rows.map((r) => ({ year: r.year, national: r.national, wb: r.wb }))}
        reference={0}
        label={`Comparaison PIB réel Gabon Eco et Banque mondiale, ${start}–${end}`}
        lines={[
          { key: "wb", label: "Référence · Banque mondiale WDI", tone: "blue", unit: "%" },
          { key: "national", label: "Comparaison · Gabon Eco", tone: "green", unit: "%" },
        ]}
      />
      <GapStats rows={rows} unit="pt" />
      <DivergenceList rows={rows} />
      <div className="chart-source">
        <span>Référence : wb_gdp_real_growth.csv (WDI) · comparaison : gabon_eco_gdp_real_growth.csv</span>
        <span>Écart = Gabon Eco − Banque mondiale, en points de pourcentage</span>
      </div>
      <div className="reading-note">
        <Info />
        <div>
          <h3>Une comparaison légitime, mais pas un classement</h3>
          <p>
            La Banque mondiale est retenue comme série de référence ; Gabon Eco est conservée comme série comparative.
            Aucune observation n’est modifiée. Les deux séries mesurent la même chose (variation annuelle du PIB en volume, en %), sur les mêmes années. Elles
            divergent nettement certaines années, notamment 2005–2010 et 2025 : révisions, millésimes ou méthodes de
            comptes nationaux différents. L’écart signale une incertitude de mesure ; il ne permet pas de dire quelle source
            est « juste ». Le PIB par habitant en USD courants n’a pas d’équivalent Banque mondiale dans les fichiers
            fournis : aucune comparaison n’est donc produite pour cet indicateur.
          </p>
        </div>
      </div>
    </section>
  );
}

export function PopulationValidation() {
  const { start, end } = usePeriod();
  const rows = populationValidation(start, end);
  const national = nationalPopulationCheck(start, end);
  return (
    <section className="chart-panel">
      <div className="panel-heading">
        <div>
          <h2>Contrôle de cohérence démographique</h2>
          <p>Croissance implicite et croissance observée · % annuel · {start}–{end}</p>
        </div>
      </div>
      <h3 className="matrix-footnote"><strong>1. Contrôle mixte du fichier d’origine (non indépendant)</strong></h3>
      <SimpleChart
        rows={rows.map((r) => ({ year: r.year, implied: r.implied, wb: r.wb }))}
        reference={0}
        label={`Contrôle mixte démographique, ${start}–${end}`}
        lines={[
          { key: "wb", label: "Population observée · Banque mondiale WDI", tone: "blue", unit: "%" },
          { key: "implied", label: "Implicite · PIB WDI / PIB par habitant Gabon Eco", tone: "gold", unit: "%" },
        ]}
      />
      <GapStats rows={rows} unit="pt" />
      <div className="chart-source">
        <span>Source : population_growth_validation.csv · calcul recontrôlé à l’identique</span>
        <span>Implicite = (1 + g PIB WDI) / (1 + g PIB/hab Gabon Eco) − 1</span>
      </div>
      <h3 className="matrix-footnote"><strong>2. Contrôle à partir des seules séries Gabon Eco</strong></h3>
      <SimpleChart
        rows={national.map((r) => ({ year: r.year, implied: r.implied, wb: r.wb }))}
        reference={0}
        label={`Contrôle national démographique, ${start}–${end}`}
        lines={[
          { key: "wb", label: "Population observée · Banque mondiale WDI", tone: "blue", unit: "%" },
          { key: "implied", label: "Implicite · PIB et PIB par habitant Gabon Eco", tone: "green", unit: "%" },
        ]}
      />
      <GapStats rows={national} unit="pt" />
      <DivergenceList rows={national} />
      <div className="reading-note">
        <Info />
        <div>
          <h3>Pourquoi ce n’est pas une validation indépendante</h3>
          <p>
            Dans le fichier d’origine, la colonne intitulée « wb_gdp_per_capita_growth_pct » contient en réalité les
            valeurs Gabon Eco (identiques à la décimale près). Le premier contrôle mélange donc le PIB de la Banque
            mondiale et le PIB par habitant Gabon Eco ; son faible écart (moins de 0,07 point) montre une cohérence
            arithmétique, pas une confirmation indépendante. Le second contrôle n’utilise que Gabon Eco : ses écarts
            plus importants reproduisent les divergences de PIB entre les deux sources. Les fichiers fournis ne
            contiennent pas de série de croissance du PIB par habitant réellement issue de la Banque mondiale, ni la
            base démographique utilisée par Gabon Eco : la validation indépendante reste à effectuer.
          </p>
        </div>
      </div>
    </section>
  );
}
