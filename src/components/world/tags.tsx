import { AppWindow, Globe, LayoutDashboard, PanelTop, Smartphone } from "lucide-react";
import type { Tag } from "./projects";

const ICON = { Mobile: Smartphone, Dashboard: LayoutDashboard, "Web app": AppWindow, Website: Globe, "Landing page": PanelTop };
/** What a project is made for, so you can tell a phone app from a dashboard before opening it. */
export const Tags = ({ of }: { of: Tag[] }) => (
  <span className="tags">{of.map((t) => { const Icon = ICON[t]; return <span key={t} title={t}><Icon aria-hidden /><b>{t}</b></span>; })}</span>
);
