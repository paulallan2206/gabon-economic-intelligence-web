import { createFileRoute } from "@tanstack/react-router";
import { Oil } from "@/components/dashboard/views";
import { pageHead } from "@/lib/economic-data";
export const Route = createFileRoute("/petrole")({
  head: () =>
    pageHead(
      "Dépendance pétrolière",
      "Analyser les dimensions productive, commerciale et budgétaire de la dépendance pétrolière au Gabon.",
    ),
  component: Oil,
});
