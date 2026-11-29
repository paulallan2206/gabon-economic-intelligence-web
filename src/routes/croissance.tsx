import { createFileRoute } from "@tanstack/react-router";
import { Growth } from "@/components/dashboard/views";
import { pageHead } from "@/lib/economic-data";
export const Route = createFileRoute("/croissance")({
  head: () =>
    pageHead(
      "Croissance économique",
      "Évolution du PIB réel et du PIB réel par habitant du Gabon sur la période 2000–2025.",
    ),
  component: Growth,
});
