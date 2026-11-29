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
import { PageHeading, PeriodFilter, DataNotice, Kpi, EmptyChart, SectionHeading } from "./common";
import { usePeriod } from "./period-context";
import { indicators, type IndicatorId } from "@/lib/economic-data";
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
            —<span>{indicators[item.id].unit}</span>
          </div>
          <div className="dimension-bottom">
            <span>Couverture à confirmer</span>
            <ArrowUpRight size={16} />
          </div>
        </article>
      ))}
    </div>
  );
}
export function Overview() {
  const [mode, setMode] = useState("growth");
  return (
    <>
      <PageHeading
        eyebrow="COMPRENDRE LE GABON"
        title="L’économie gabonaise, en perspective."
        description="Croissance, démographie et pétrole : une lecture croisée de 25 années d’évolution."
      />
      <PeriodFilter />
      <DataNotice />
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
        <EmptyChart
          title="Trajectoires de croissance"
          subtitle={
            mode === "growth" ? "Variation annuelle · %" : "Dollars américains courants · USD"
          }
          legend={
            mode === "growth"
              ? [
                  { label: "PIB réel", tone: "green" },
                  { label: "PIB réel par habitant", tone: "blue" },
                ]
              : [{ label: "PIB par habitant", tone: "blue" }]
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
        </EmptyChart>
        <EmptyChart
          title="Dynamique démographique"
          subtitle="Croissance de la population · % annuel"
          legend={[{ label: "Population", tone: "blue" }]}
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
            La dépendance pétrolière se lit dans la production, les exportations et les finances
            publiques. Ces dimensions doivent être comparées sur leurs périodes communes de
            disponibilité.
          </p>
          <Button asChild variant="link">
            <Link to="/analyses">
              Explorer les analyses <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </>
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
      <EmptyChart
        title="Croissance du PIB réel et du PIB réel par habitant"
        subtitle="Variation annuelle · %"
        legend={[
          { label: "PIB réel", tone: "green" },
          { label: "PIB réel par habitant", tone: "blue" },
        ]}
      />
      <div className="reading-note">
        <Info />
        <div>
          <h3>Deux lectures complémentaires</h3>
          <p>
            La croissance par habitant intègre l’évolution démographique. Les deux séries seront
            comparées sans combler les années manquantes.
          </p>
        </div>
      </div>
      <EmptyChart
        title="PIB par habitant en dollars courants"
        subtitle="USD courants · Les variations reflètent aussi les prix et les taux de change"
        legend={[{ label: "PIB par habitant", tone: "blue" }]}
      />
    </>
  );
}
export function Population() {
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
      <EmptyChart
        title="Évolution de la croissance démographique"
        subtitle="Variation annuelle de la population · %"
        legend={[{ label: "Croissance démographique", tone: "blue" }]}
      />
      <div className="reading-note">
        <Info />
        <div>
          <h3>Le ralentissement démographique à examiner</h3>
          <p>
            La présence, l’ampleur et les périodes d’un éventuel ralentissement seront évaluées à
            partir de la série réelle, une fois importée. Aucune tendance n’est présumée.
          </p>
        </div>
      </div>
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
      <EmptyChart
        title="Les trajectoires de dépendance pétrolière"
        subtitle="Parts en % · Les dénominateurs diffèrent selon la dimension"
        legend={dimensions.map((d) => ({ label: d.name, tone: d.tone }))}
      />
      <SectionHeading number="01" title="Des mesures à ne pas confondre" />
      <div className="method-list">
        {dimensions.map((d) => (
          <div key={d.id}>
            <d.icon />
            <h3>{d.name}</h3>
            <p>{d.measure}</p>
            <span>{indicators[d.id].source}</span>
          </div>
        ))}
      </div>
      <div className="reading-note">
        <Info />
        <div>
          <h3>Des couvertures potentiellement différentes</h3>
          <p>
            Les périodes de disponibilité et le statut des recettes publiques seront documentés à
            partir des fichiers sources. Les comparaisons porteront uniquement sur des observations
            disponibles et comparables.
          </p>
        </div>
      </div>
    </>
  );
}
export function Analyses() {
  const [mode, setMode] = useState("levels");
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
              {dimensions.map((d) => (
                <tr key={d.name}>
                  <th>{d.name}</th>
                  {dimensions.map((other) => (
                    <td key={other.name}>
                      <span>—</span>
                      <small>Non calculée</small>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="matrix-footnote">
          Calcul en attente des séries réelles · Nombre d’observations et période commune à
          documenter.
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
              : "Les variations annuelles ne seront calculées que pour deux années consécutives renseignées. Une année manquante interrompt le calcul ; elle n’est jamais remplacée par zéro."}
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
      "Croissance, revenu par habitant, population et indicateurs de dépendance pétrolière.",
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
      "Source du projet à identifier précisément dans les fichiers et leur documentation.",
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
          <h2>Les fichiers sources ne sont pas encore importés.</h2>
          <p>
            CSV ou JSON du projet · Les indicateurs restent non renseignés jusqu’à leur intégration.
          </p>
        </div>
        <span className="status-label">EN ATTENTE</span>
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
              Couverture à confirmer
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
            disabled
            title="L’export sera disponible lorsque les données seront intégrées"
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
                <th>Source prévue</th>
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
                    <span className="unavailable">À confirmer</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <SectionHeading number="03" title="Principes & limites d’interprétation" />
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
            "Les données exécutées, provisoires, estimées ou prévisionnelles seront distinguées selon la documentation des sources.",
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
