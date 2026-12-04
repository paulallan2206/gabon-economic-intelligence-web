import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Coins,
  Users,
  TrendingUp,
  Factory,
  Ship,
  Landmark,
  Info,
  Database,
  FileSpreadsheet,
  ArrowDownToLine,
  ExternalLink,
  CircleCheck,
  GitCompareArrows,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, PeriodFilter, DataNotice, Kpi, SectionHeading } from "./common";
import { usePeriod } from "./period-context";
import {
  indicators,
  observations,
  latestObservation,
  formatNumber,
  getCoverage,
  correlationSample,
  oilIds,
  pearson,
  exportObservations,
  meanValue,
  summaryStats,
  type IndicatorId,
} from "@/lib/economic-data";
import { EconomicChart } from "./economic-chart";
import { ObservationTable } from "./observation-table";
import { BaseIndexChart, GdpComparison, PopulationValidation } from "./analysis-panels";
import { spearman } from "@/lib/analysis-data";
const dimensions = [
  {
    id: "oil_rents" as const,
    name: "Productive",
    icon: Factory,
    tone: "green",
    description: "Le poids du pétrole dans la création de richesse.",
    measure: "Rentes pétrolières / PIB",
  },
  {
    id: "fuel_exports" as const,
    name: "Commerciale",
    icon: Ship,
    tone: "blue",
    description: "La place des combustibles dans les échanges extérieurs.",
    measure: "Combustibles / exportations de marchandises",
  },
  {
    id: "oil_revenue" as const,
    name: "Budgétaire",
    icon: Landmark,
    tone: "gold",
    description: "La contribution du pétrole aux ressources de l’État.",
    measure: "Recettes pétrolières / recettes publiques",
  },
];
function OilDimensions() {
  const { start, end } = usePeriod();
  return (
    <div className="oil-dimensions">
      {dimensions.map((item, index) => (
        <article key={item.id} className={`oil-dimension accent-${item.tone}`}>
          <div className="dimension-top">
            <span className="dimension-icon">
              <item.icon size={20} />
            </span>
            <span className="dimension-number">0{index + 1}</span>
          </div>
          <h3>{item.name}</h3>
          <p>{item.description}</p>
          <div className="dimension-value">
            {formatNumber(latestObservation(observations, item.id, start, end)?.value ?? null)}
            <span>{indicators[item.id].unit}</span>
          </div>
          <div className="dimension-bottom">
            <span>
              {(() => {
                const coverage = getCoverage(item.id, start, end);
                const latest = latestObservation(observations, item.id, start, end);
                return coverage.available
                  ? `${coverage.first}–${coverage.last} · ${coverage.available} observations · dernière : ${latest?.year}`
                  : "Aucune observation sur cette période";
              })()}
            </span>
            <ArrowUpRight size={16} />
          </div>
        </article>
      ))}
    </div>
  );
}
function KeyFindings() {
  const { start, end } = usePeriod();
  const gdp = meanValue("gdp_growth", start, end);
  const perHead = meanValue("gdp_per_capita_growth", start, end);
  const gap = gdp !== null && perHead !== null ? gdp - perHead : null;
  const levels = correlationSample(observations, oilIds, start, end, false);
  const changes = correlationSample(observations, oilIds, start, end, true);
  const rLevels = pearson(levels, 0, 2);
  const rChanges = pearson(changes, 0, 2);
  const missing = observations.filter(
    (row) => row.value === null && row.year >= start && row.year <= end,
  ).length;
  const fmt = (v: number | null, d = 2) => (v === null ? "—" : formatNumber(v, d));
  const findings = [
    {
      tone: "green",
      label: "Croissance absorbée par la démographie",
      value: fmt(gap),
      unit: "pt/an",
      text:
        gap === null
          ? "Données insuffisantes sur la période pour comparer les deux croissances."
          : `Écart moyen entre la croissance du PIB réel (${fmt(gdp)} %) et celle du PIB réel par habitant (${fmt(perHead)} %).`,
      to: "/croissance" as const,
    },
    {
      tone: "gold",
      label: "Rentes et recettes pétrolières, en niveaux",
      value: fmt(rLevels),
      unit: "r de Pearson",
      text: `Corrélation des niveaux sur ${levels.length} années communes aux trois dimensions : des séries qui évoluent ensemble.`,
      to: "/analyses" as const,
    },
    {
      tone: "blue",
      label: "Les mêmes, en variations annuelles",
      value: fmt(rChanges),
      unit: "r de Pearson",
      text: `Sur ${changes.length} variations strictement annuelles, le lien est ${rChanges !== null && rLevels !== null && Math.abs(rChanges) < Math.abs(rLevels) ? "plus faible : une part du lien en niveaux vient de tendances communes" : "à interpréter avec prudence"}.`,
      to: "/analyses" as const,
    },
    {
      tone: "green",
      label: "Rigueur méthodologique",
      value: String(missing),
      unit: "valeurs manquantes conservées",
      text: "Aucune valeur imputée ; les variations qui enjambent une année manquante sont exclues des calculs.",
      to: "/donnees" as const,
    },
  ];
  return (
    <section className="findings" aria-labelledby="findings-title">
      <div className="findings-head">
        <div className="eyebrow">
          <span />
          NOS RÉSULTATS D’ANALYSE · {start}–{end}
        </div>
        <h2 id="findings-title">Ce que révèlent les données</h2>
        <p>Chiffres recalculés en direct à partir de vos fichiers, selon la période choisie.</p>
      </div>
      <div className="findings-grid">
        {findings.map((f) => (
          <Link key={f.label} to={f.to} className={`finding accent-${f.tone}`}>
            <span className="finding-label">{f.label}</span>
            <span className="finding-value">
              {f.value}
              <small>{f.unit}</small>
            </span>
            <span className="finding-text">{f.text}</span>
            <span className="finding-link">
              Voir le détail <ArrowRight size={14} />
            </span>
          </Link>
        ))}
      </div>
      <p className="findings-foot">Corrélations descriptives : elles ne prouvent aucune causalité.</p>
    </section>
  );
}
export function Overview() {
  const { start, end } = usePeriod();
  const [mode, setMode] = useState("growth");
  return (
    <>
      <PageHeading
        eyebrow="COMPRENDRE LE GABON"
        title="L’économie gabonaise, en perspective."
        description="Croissance, démographie et pétrole : une lecture croisée de 2000 à 2025, soit 26 années calendaires."
      />
      <PeriodFilter />
      <KeyFindings />
      <SectionHeading
        number="01"
        title="Les grands indicateurs"
        detail="Dernière observation disponible sur la période"
      />
      <div className="kpi-grid">
        <Kpi id="gdp_growth" icon={<TrendingUp size={18} />} />
        <Kpi id="gdp_per_capita_growth" icon={<ChartNoAxesCombined size={18} />} accent="blue" />
        <Kpi id="gdp_per_capita" icon={<Coins size={18} />} accent="gold" />
        <Kpi id="population_growth" icon={<Users size={18} />} accent="blue" />
      </div>
      <div className="overview-charts">
        <EconomicChart
          title="Trajectoires de croissance"
          subtitle={
            mode === "growth" ? "Variation annuelle · %" : "Dollars américains courants · USD"
          }
          series={
            mode === "growth"
              ? [
                  { id: "gdp_growth", label: "PIB réel", tone: "green" },
                  { id: "gdp_per_capita_growth", label: "PIB réel par habitant", tone: "blue" },
                ]
              : [{ id: "gdp_per_capita", label: "PIB par habitant", tone: "blue" }]
          }
        >
          <div className="segmented">
            <Button
              variant="ghost"
              size="sm"
              className={mode === "growth" ? "selected" : ""}
              onClick={() => setMode("growth")}
            >
              Croissance
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={mode === "level" ? "selected" : ""}
              onClick={() => setMode("level")}
            >
              PIB / hab.
            </Button>
          </div>
        </EconomicChart>
        <EconomicChart
          title="Dynamique démographique"
          subtitle="Croissance de la population · % annuel"
          series={[{ id: "population_growth", label: "Population", tone: "blue" }]}
          compact
        />
      </div>
      <SectionHeading number="02" title="Le pétrole, trois dimensions de dépendance" />
      <OilDimensions />
      <div className="analysis-band">
        <div className="analysis-heading">
          <span className="analysis-symbol">
            <GitCompareArrows size={20} />
          </span>
          <div className="eyebrow">REGARD ANALYTIQUE</div>
          <h2>Au-delà d’un seul indicateur.</h2>
        </div>
        <div>
          <p>
            Sur {start}–{end}, la croissance moyenne du PIB réel par habitant atteint{" "}
            {formatNumber(meanValue("gdp_per_capita_growth", start, end))} % par an. Les trois
            dimensions pétrolières disposent de{" "}
            {correlationSample(observations, oilIds, start, end, false).length} années communes
            renseignées. Ces constats sont descriptifs, non causaux.
          </p>
          <Button asChild variant="link">
            <Link to="/analyses">
              Explorer les analyses <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
      <DataNotice />
    </>
  );
}
function GrowthStats() {
  const { start, end } = usePeriod();
  const ids: IndicatorId[] = ["gdp_growth", "gdp_per_capita_growth"];
  return (
    <div className="reading-note">
      <Info />
      <div>
        <h3>Statistiques descriptives sur {start}–{end}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th>Série (% annuel)</th><th>Obs.</th><th>Moyenne</th><th>Médiane</th>
                <th>Min</th><th>Max</th><th>Années &gt; 0</th><th>Années &lt; 0</th>
              </tr>
            </thead>
            <tbody>
              {ids.map((id) => {
                const s = summaryStats(id, start, end);
                return (
                  <tr key={id}>
                    <td>{indicators[id].shortLabel}</td>
                    <td>{s?.count ?? "—"}</td>
                    <td>{formatNumber(s?.mean ?? null)}</td>
                    <td>{formatNumber(s?.median ?? null)}</td>
                    <td>{formatNumber(s?.min ?? null)}</td>
                    <td>{formatNumber(s?.max ?? null)}</td>
                    <td>{s?.positive ?? "—"}</td>
                    <td>{s?.negative ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p>Calculé uniquement sur les observations disponibles ; aucune valeur n’est imputée.</p>
      </div>
    </div>
  );
}
export function Growth() {
  return (
    <>
      <PageHeading
        eyebrow="TRAJECTOIRES ÉCONOMIQUES"
        title="Croissance économique"
        description="Distinguer la croissance de la richesse nationale de son évolution par habitant."
      />
      <PeriodFilter />
      <DataNotice />
      <div className="kpi-grid two">
        <Kpi id="gdp_growth" icon={<TrendingUp />} />
        <Kpi id="gdp_per_capita_growth" icon={<ChartNoAxesCombined />} accent="blue" />
      </div>
      <EconomicChart
        title="Croissance du PIB réel et du PIB réel par habitant"
        subtitle="Variation annuelle · %"
        series={[
          { id: "gdp_growth", label: "PIB réel", tone: "green" },
          { id: "gdp_per_capita_growth", label: "PIB réel par habitant", tone: "blue" },
        ]}
      />
      <div className="reading-note">
        <Info />
        <div>
          <h3>Deux lectures complémentaires</h3>
          <p>
            La croissance par habitant intègre l’évolution démographique. Les deux séries sont
            comparées sans combler les années manquantes.
          </p>
        </div>
      </div>
      <GrowthStats />
      <GdpComparison />
      <EconomicChart
        title="PIB par habitant en dollars courants"
        subtitle="USD courants · Les variations reflètent aussi les prix et les taux de change"
        series={[{ id: "gdp_per_capita", label: "PIB par habitant", tone: "blue" }]}
      />
    </>
  );
}
function PopulationStats() {
  const { start, end } = usePeriod();
  const s = summaryStats("population_growth", start, end);
  const c = getCoverage("population_growth", start, end);
  return (
    <div className="stats-grid" aria-label="Statistiques démographiques">
      <div><span>Observations ({start}–{end})</span><strong>{s?.count ?? 0} · {c.missing} manquante(s)</strong></div>
      <div><span>Moyenne · médiane</span><strong>{formatNumber(s?.mean ?? null)} % · {formatNumber(s?.median ?? null)} %</strong></div>
      <div><span>Minimum</span><strong>{formatNumber(s?.min ?? null)} %</strong></div>
      <div><span>Maximum</span><strong>{formatNumber(s?.max ?? null)} %</strong></div>
    </div>
  );
}
export function Population() {
  const { start, end } = usePeriod();
  return (
    <>
      <PageHeading
        eyebrow="POPULATION & DÉMOGRAPHIE"
        title="La dimension humaine de la croissance."
        description="Observer la dynamique démographique du Gabon et son évolution au fil du temps."
      />
      <PeriodFilter />
      <DataNotice />
      <div className="kpi-grid two">
        <Kpi id="population_growth" icon={<Users />} accent="blue" />
        <Kpi id="gdp_per_capita_growth" icon={<ChartNoAxesCombined />} />
      </div>
      <EconomicChart
        title="Évolution de la croissance démographique"
        subtitle="Variation annuelle de la population · %"
        series={[{ id: "population_growth", label: "Croissance démographique", tone: "blue" }]}
      />
      <div className="reading-note">
        <Info />
        <div>
          <h3>Le ralentissement démographique à examiner</h3>
          <p>
            La moyenne annuelle WDI est de{" "}
            {formatNumber(meanValue("population_growth", 2000, 2012))} % sur 2000–2012, contre{" "}
            {formatNumber(meanValue("population_growth", 2013, 2025))} % sur 2013–2025. Sur la
            période sélectionnée ({start}–{end}), elle atteint{" "}
            {formatNumber(meanValue("population_growth", start, end))} %. Comparaison descriptive,
            calculée à partir des observations.
          </p>
        </div>
      </div>
      <PopulationStats />
      <PopulationValidation />
    </>
  );
}
export function Oil() {
  return (
    <>
      <PageHeading
        eyebrow="RESSOURCES & STRUCTURE ÉCONOMIQUE"
        title="Le pétrole, au cœur des équilibres."
        description="Trois dimensions distinctes pour analyser la dépendance de l’économie gabonaise."
      />
      <PeriodFilter />
      <DataNotice />
      <OilDimensions />
      <EconomicChart
        title="Les trajectoires de dépendance pétrolière"
        subtitle="Parts en % · Les dénominateurs diffèrent selon la dimension"
        series={dimensions.map((d) => ({ id: d.id, label: d.name, tone: d.tone }))}
      />
      <BaseIndexChart />
      <SectionHeading number="01" title="Des mesures à ne pas confondre" />
      <div className="method-list">
        {dimensions.map((d) => (
          <div key={d.id}>
            <d.icon />
            <h3>{d.name}</h3>
            <p>{d.measure}</p>
            <p>
              Unité : {indicators[d.id].unit} · {getCoverage(d.id).available} observations sur 26
              ({getCoverage(d.id).first}–{getCoverage(d.id).last})
            </p>
            <span>{indicators[d.id].source}</span>
          </div>
        ))}
      </div>
      <div className="reading-note">
        <Info />
        <div>
          <h3>Des couvertures potentiellement différentes</h3>
          <p>
            Rentes pétrolières : 2000–2021. Exportations de combustibles : 2000–2023. Recettes
            pétrolières : 2000–2024, avec 2006 et 2011 manquants. Le dénominateur budgétaire
            correspond aux recettes hors dons. Les statuts réalisés, estimés et préliminaires sont
            conservés ; les combustibles ne se limitent pas au pétrole brut.
          </p>
        </div>
      </div>
    </>
  );
}
export function Analyses() {
  const [mode, setMode] = useState("levels");
  const [method, setMethod] = useState<"pearson" | "spearman">("pearson");
  const coefficient = method === "pearson" ? pearson : spearman;
  const { start, end } = usePeriod();
  const sample = correlationSample(observations, oilIds, start, end, mode === "changes");
  return (
    <>
      <PageHeading
        eyebrow="RELATIONS & INTERPRÉTATION"
        title="Mettre les dépendances en relation."
        description="Comparer les dimensions pétrolières, sans confondre corrélation et causalité."
      />
      <PeriodFilter />
      <div className="causality-note">
        <Info />
        <strong>Une corrélation ne constitue jamais une preuve de causalité.</strong>
      </div>
      <section className="correlation-section">
        <div className="panel-heading">
          <div>
            <h2>Corrélations entre les dimensions pétrolières</h2>
            <p>
              {mode === "levels"
                ? "Relations entre les niveaux annuels observés"
                : "Relations entre les variations de deux années consécutives"}
            </p>
          </div>
          <div className="segmented" aria-label="Coefficient">
            <Button
              variant="ghost"
              size="sm"
              className={method === "pearson" ? "selected" : ""}
              onClick={() => setMethod("pearson")}
            >
              Pearson
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={method === "spearman" ? "selected" : ""}
              onClick={() => setMethod("spearman")}
            >
              Spearman
            </Button>
          </div>
          <div className="segmented">
            <Button
              variant="ghost"
              size="sm"
              className={mode === "levels" ? "selected" : ""}
              onClick={() => setMode("levels")}
            >
              En niveaux
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={mode === "changes" ? "selected" : ""}
              onClick={() => setMode("changes")}
            >
              Variations annuelles
            </Button>
          </div>
        </div>
        <div className="correlation-matrix">
          <table>
            <thead>
              <tr>
                <th />
                <th>Productive</th>
                <th>Commerciale</th>
                <th>Budgétaire</th>
              </tr>
            </thead>
            <tbody>
              {dimensions.map((d, a) => (
                <tr key={d.name}>
                  <th>{d.name}</th>
                  {dimensions.map((other, b) => (
                    <td key={other.name}>
                      <span>{formatNumber(coefficient(sample, a, b), 3)}</span>
                      <small>
                        {sample.length >= 3 ? `n = ${sample.length}` : "Observations insuffisantes"}
                      </small>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="matrix-footnote">
          {method === "pearson" ? "Pearson (relation linéaire)" : "Spearman (rangs moyens, relation monotone)"} · {mode === "levels" ? "niveaux en %" : "variations en points de pourcentage"} ·{" "}
          {sample.length} observations communes{" "}
          {sample.length ? `(${sample[0]?.year}–${sample.at(-1)?.year})` : ""} · filtre {start}–
          {end}. Minimum : 3 observations et variance non nulle.
        </p>
      </section>
      <div className="reading-note">
        <GitCompareArrows />
        <div>
          <h3>
            {mode === "levels"
              ? "Lire les corrélations en niveaux"
              : "Lire les corrélations sur les variations"}
          </h3>
          <p>
            {mode === "levels"
              ? "Des tendances communes peuvent augmenter la corrélation sans traduire une relation directe entre les dimensions. Les résultats nécessitent une lecture prudente."
              : "Les variations sont calculées uniquement entre deux années consécutives renseignées et incluses dans le filtre. Les exports du projet contiennent 19 différences, dont 2005→2007 et 2010→2012 : ces écarts sur deux ans sont exclus ici. Sur 2000–2025, 17 variations annuelles communes subsistent. Aucun zéro ne remplace une absence."}
          </p>
          <p>
            Spearman complète Pearson sans le remplacer : il compare les rangs des années, donc il est moins sensible aux
            valeurs extrêmes (comme 2015–2016) et capte une relation monotone non linéaire. Il est calculé sur exactement
            le même échantillon commun. Sur 2000–2025 en niveaux, il reproduit le fichier oil_dependency_spearman.csv
            (n = 20). En variations, les fichiers d’origine incluent deux écarts sur deux ans que la plateforme exclut : les
            valeurs affichées diffèrent donc volontairement de oil_dependency_changes_spearman.csv. Avec 17 à 20 années,
            l’incertitude reste élevée et aucun coefficient ne démontre une causalité.
          </p>
        </div>
      </div>
    </>
  );
}
const sources = [
  {
    name: "Banque mondiale",
    tag: "WDI",
    description:
      "Population, rentes pétrolières et exportations de combustibles. Série de PIB réel utilisée pour validation.",
    href: "https://data.worldbank.org/country/gabon",
  },
  {
    name: "Fonds monétaire international",
    tag: "FMI",
    description: "Rapports pays et données sur les finances publiques et les recettes pétrolières.",
    href: "https://www.imf.org/en/Countries/GAB",
  },
  {
    name: "Banque de France",
    tag: "BDF",
    description: "Rapports économiques et financiers de la zone franc.",
    href: "https://www.banque-france.fr/",
  },
  {
    name: "Gabon Eco",
    tag: "GABON",
    description:
      "Séries nationales de PIB réel, PIB réel par habitant et PIB par habitant. 26 années, statut final fourni par la source.",
    href: null,
  },
];
export function DataMethodology() {
  const { start, end } = usePeriod();
  const ids = Object.keys(indicators) as IndicatorId[];
  return (
    <>
      <PageHeading
        eyebrow="TRANSPARENCE & TRAÇABILITÉ"
        title="Des données à leurs sources."
        description="La qualité d’une analyse commence par la transparence de ses données et de ses limites."
      />
      <PeriodFilter />
      <div className="import-state">
        <span className="import-icon">
          <FileSpreadsheet size={27} />
        </span>
        <div>
          <h2>Les données de votre projet sont intégrées.</h2>
          <p>
            7 indicateurs · {observations.filter((row) => row.value !== null).length} valeurs
            disponibles sur {observations.length} observations · fichiers CSV de l’archive.
          </p>
        </div>
        <span className="status-label">IMPORTÉ</span>
      </div>
      <SectionHeading number="01" title="Les sources de référence" />
      <div className="sources-grid">
        {sources.map((source) => (
          <article className="source-card" key={source.name}>
            <div className="source-card-top">
              <span className="source-tag">{source.tag}</span>
              {source.href && (
                <Button asChild size="icon" variant="ghost">
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Consulter ${source.name}`}
                  >
                    <ExternalLink size={16} />
                  </a>
                </Button>
              )}
            </div>
            <h3>{source.name}</h3>
            <p>{source.description}</p>
            <span className="source-awaiting">
              <span />
              Références du projet
            </span>
          </article>
        ))}
      </div>
      <SectionHeading
        number="02"
        title="Dictionnaire & couverture des données"
        detail={`${start}–${end}`}
      />
      <div className="data-table-panel">
        <div className="table-toolbar">
          <span>
            <Database size={16} />7 indicateurs économiques
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportObservations(start, end)}
            title="Exporter les observations, sources et statuts de la période"
          >
            <ArrowDownToLine />
            Exporter le CSV
          </Button>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Indicateur</th>
                <th>Unité</th>
                <th>Source utilisée</th>
                <th>Couverture réelle</th>
              </tr>
            </thead>
            <tbody>
              {ids.map((id) => (
                <tr key={id}>
                  <td>{indicators[id].label}</td>
                  <td>{indicators[id].unit}</td>
                  <td>{indicators[id].source}</td>
                  <td>
                    <span className="unavailable">
                      {(() => {
                        const coverage = getCoverage(id, start, end);
                        return coverage.available
                          ? `${coverage.first}–${coverage.last} · ${coverage.available} valeurs · ${coverage.missing} manquantes`
                          : "Aucune observation";
                      })()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <SectionHeading number="03" title="Les observations annuelles" />
      <ObservationTable />
      <div className="reading-note">
        <Info />
        <div>
          <h3>Traçabilité et contrôle des exports</h3>
          <p>
            Les valeurs affichées proviennent des trois CSV Gabon Eco, de wb_population_growth.csv
            et de oil_dependency_complete.csv. Les recettes 2022–2024 utilisent la série de
            référence Banque de France, qui remplace les premières valeurs DGEPF dans le notebook.
            Les données brutes WDI et les références budgétaires du notebook ont été contrôlées ;
            aucune valeur récente n’a été récupérée en ligne. Les graphiques conservent les trous et
            les exports CSV les cellules vides.
          </p>
        </div>
      </div>
      <SectionHeading number="04" title="Principes & limites d’interprétation" />
      <div className="principles-grid">
        {[
          [
            "Valeurs manquantes préservées",
            "Une donnée absente reste absente. Aucun zéro, aucune interpolation et aucune extrapolation ne lui sont substitués.",
          ],
          [
            "Périodes réellement disponibles",
            "Chaque série conserve sa couverture. Les comparaisons et corrélations utilisent uniquement les périodes communes renseignées.",
          ],
          [
            "Statut budgétaire explicite",
            "Les statuts réalisés, estimés et préliminaires sont conservés dans le tableau et l’export. Les millésimes FMI et Banque de France diffèrent ; le statut final de Gabon Eco est celui fourni dans son fichier, pas une validation indépendante.",
          ],
          [
            "Corrélation, pas causalité",
            "Une association statistique n’établit pas de lien causal. Les tendances, la taille de l’échantillon et les ruptures doivent être examinées.",
          ],
        ].map(([title, text]) => (
          <div className="principle" key={title}>
            <CircleCheck size={19} />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
