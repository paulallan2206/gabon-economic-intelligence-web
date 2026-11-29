import { createFileRoute } from "@tanstack/react-router";
import { Analyses } from "@/components/dashboard/views";
import { pageHead } from "@/lib/economic-data";
export const Route = createFileRoute("/analyses")({
  head: () =>
    pageHead(
      "Corrélations & analyses",
      "Comparer les dépendances pétrolières du Gabon en niveaux et en variations, sans assimiler corrélation et causalité.",
    ),
  component: Analyses,
});
