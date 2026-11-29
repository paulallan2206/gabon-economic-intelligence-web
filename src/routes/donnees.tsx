import { createFileRoute } from "@tanstack/react-router";
import { DataMethodology } from "@/components/dashboard/views";
import { pageHead } from "@/lib/economic-data";
export const Route = createFileRoute("/donnees")({
  head: () =>
    pageHead(
      "Données & méthodologie",
      "Sources, couverture et limites des données du Gabon : Banque mondiale, FMI, Banque de France et Gabon Eco.",
    ),
  component: DataMethodology,
});
