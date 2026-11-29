import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/components/dashboard/views";
import { pageHead } from "@/lib/economic-data";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Vue d’ensemble",
      "Une lecture croisée de la croissance, de la démographie et des dépendances pétrolières du Gabon entre 2000 et 2025.",
    ),
  component: Overview,
});
