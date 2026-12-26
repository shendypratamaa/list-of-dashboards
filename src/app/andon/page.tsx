import type { Metadata } from "next";
import { AndonView } from "@/components/andon-view";

export const metadata: Metadata = { title: "Andon monitoring" };

export default function AndonPage() {
  return <AndonView />;
}
