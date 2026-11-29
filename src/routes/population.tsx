import { createFileRoute } from "@tanstack/react-router";
import { Population } from "@/components/dashboard/views";
import { pageHead } from "@/lib/economic-data";
export const Route = createFileRoute("/population")({
  head: () =>
    pageHead(
      "Population & démographie",
      "Étudier la dynamique démographique gabonaise et la croissance annuelle de la population entre 2000 et 2025.",
    ),
  component: Population,
});
