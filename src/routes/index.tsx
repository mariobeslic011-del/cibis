import { createFileRoute } from "@tanstack/react-router";
import { BisApp } from "@/shell/app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <BisApp />;
}
