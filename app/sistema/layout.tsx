import type { ReactNode } from "react";
import { noPainel } from "@/lib/site";
import { InstalavelPainel } from "../instalavel";

export default async function LayoutSistema({ children }: { children: ReactNode }) {
  return <>{(await noPainel()) && <InstalavelPainel />}{children}</>;
}
