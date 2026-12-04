<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Dashboard architecture

- Keep the shared dashboard shell and period provider around the root Outlet so navigation preserves the selected analysis period.
- Keep indicator definitions and verified observations in the browser-safe economic-data module; derive KPIs from available observations rather than literal values.
- Before source files are integrated, render explicit unavailable states instead of chart curves or numerical substitutes; this preserves data provenance.
- Keep normalized observations, original imported CSVs, and file hashes together under src/data; preserve source references and budgetary statuses without executing imported notebooks.
- Calculate Pearson correlations on the all-dimensions common sample; annual changes require consecutive calendar years inside the selected period so missing years cannot produce multi-year differences.
- Render data charts with Recharts using semantic CSS tokens and connectNulls=false; CSV exports retain empty values and include units, source references, and statuses.
- Keep each analysis section as a separate content route with its own metadata so navigation and page sharing remain meaningful.
- Complementary analyses (Spearman, base-100 index, source comparisons) live in src/lib/analysis-data.ts; Spearman uses average ranks on the same common sample as Pearson and never replaces it; base-100 keeps base year 2000 on the three-dimension common sample to reproduce oil_dependency_index_base100.csv.
- Validation panels read the original source CSVs via ?raw without recalculating them, so displayed checks stay traceable to the project's exports.
