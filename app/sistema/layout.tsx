import type { ReactNode } from "react";
import { InstalavelPainel } from "../instalavel";

export default function LayoutSistema({ children }: { children: ReactNode }) {
  return <><InstalavelPainel />{children}</>;
}
