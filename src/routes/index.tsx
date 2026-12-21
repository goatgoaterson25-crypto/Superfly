import { createFileRoute } from "@tanstack/react-router";
import { FeedApp } from "@/components/superfli/feed-app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <FeedApp />;
}
