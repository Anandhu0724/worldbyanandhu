import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

const GameApp = lazy(() => import("@/components/game/GameApp"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Anandhu's World · Interactive RPG Portfolio" },
      { name: "description", content: "Explore Anandhu Krishnan's portfolio as a 2D open-world RPG: projects as houses, clubs as offices, memories, badges and friends." },
      { property: "og:title", content: "Anandhu's World · Interactive RPG Portfolio" },
      { property: "og:description", content: "Explore Anandhu Krishnan's portfolio as a playable 2D open-world RPG." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Fallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="font-pixel text-xs text-secondary">Loading Anandhu's World…</p>
    </div>
  );
}

function Index() {
  return (
    <ClientOnly fallback={<Fallback />}>
      <Suspense fallback={<Fallback />}>
        <GameApp />
      </Suspense>
    </ClientOnly>
  );
}
