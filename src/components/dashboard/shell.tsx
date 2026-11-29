import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronRight,
  Database,
  Globe2,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pickaxe,
  GitCompareArrows,
  Users,
  X,
  CircleHelp,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PeriodProvider } from "./period-context";
export const navigation = [
  { to: "/", label: "Vue d’ensemble", icon: LayoutGrid },
  { to: "/croissance", label: "Croissance économique", icon: ChartNoAxesCombined },
  { to: "/population", label: "Population & démographie", icon: Users },
  { to: "/petrole", label: "Dépendance pétrolière", icon: Pickaxe },
  { to: "/analyses", label: "Corrélations & analyses", icon: GitCompareArrows },
  { to: "/donnees", label: "Données & méthodologie", icon: Database },
] as const;
export function DashboardShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const current = navigation.find((item) => item.to === pathname);
  return (
    <PeriodProvider>
      <div className={`dashboard-shell ${collapsed ? "is-collapsed" : ""}`}>
        {mobileOpen && (
          <div className="mobile-shade" onClick={() => setMobileOpen(false)} aria-hidden="true" />
        )}
        <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
          <Link to="/" className="brand" aria-label="Gabon Economic Intelligence, accueil">
            <div className="brand-symbol">
              <ChartNoAxesCombined size={23} />
            </div>
            <div className="brand-copy">
              <strong>GABON</strong>
              <span>ECONOMIC INTELLIGENCE</span>
            </div>
          </Link>
          <div className="sidebar-region">
            <span className="region-dot" />
            GABON <span className="region-code">GA</span>
          </div>
          <div className="sidebar-section-label">ESPACE D’ANALYSE</div>
          <nav className="main-nav" aria-label="Navigation principale">
            {navigation.map((item) => (
              <Button
                key={item.to}
                variant="ghost"
                asChild
                className={`nav-item ${pathname === item.to ? "active" : ""}`}
                title={item.label}
              >
                <Link to={item.to} onClick={() => setMobileOpen(false)}>
                  <item.icon size={19} />
                  <span>{item.label}</span>
                  {pathname === item.to && <span className="active-dot" />}
                </Link>
              </Button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="project-note">
              <div className="project-note-icon">
                <Globe2 size={19} />
              </div>
              <strong>Une économie, plusieurs lectures.</strong>
              <p>Les données au service d’une meilleure compréhension du Gabon.</p>
              <Link to="/donnees">
                Explorer la méthodologie <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="sidebar-foot">
              <span className="flag-stripes">
                <i />
                <i />
                <i />
              </span>
              <span>Projet de data science</span>
              <Button
                variant="ghost"
                size="icon"
                className="mobile-close"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
              >
                <X />
              </Button>
            </div>
          </div>
        </aside>
        <div className="main-shell">
          <header className="topbar">
            <div className="breadcrumb">
              <Button
                variant="ghost"
                size="icon"
                className="desktop-collapse"
                onClick={() => setCollapsed(!collapsed)}
                aria-label={collapsed ? "Développer le menu" : "Réduire le menu"}
                title={collapsed ? "Développer le menu" : "Réduire le menu"}
              >
                {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="mobile-menu"
                onClick={() => setMobileOpen(true)}
                aria-label="Ouvrir le menu"
              >
                <Menu />
              </Button>
              <span className="breadcrumb-project">Observatoire économique</span>
              <ChevronRight size={14} />
              <span>{current?.label ?? "Page"}</span>
            </div>
            <div className="topbar-actions">
              <span className="study-period">
                ÉDITION <strong>2000 — 2025</strong>
              </span>
              <span className="header-divider" />
              <Button asChild variant="ghost" size="icon" title="Données et méthodologie">
                <Link to="/donnees" aria-label="Données et méthodologie">
                  <CircleHelp size={19} />
                </Link>
              </Button>
            </div>
          </header>
          <main className="page-content">{children}</main>
          <footer className="page-footer">
            <span>
              Gabon Economic Intelligence <span className="footer-dot">·</span> 2000–2025
            </span>
            <span>
              Sources : WDI, FMI, Banque de France & Gabon Eco <ExternalLink size={12} />
            </span>
          </footer>
        </div>
      </div>
    </PeriodProvider>
  );
}
