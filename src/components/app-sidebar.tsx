"use client";

import {
  BoxesIcon,
  CalendarDaysIcon,
  ChartNoAxesCombinedIcon,
  ClipboardCheckIcon,
  CodeXmlIcon,
  CogIcon,
  CreditCardIcon,
  FileChartColumnIcon,
  FileTextIcon,
  MegaphoneIcon,
  MousePointerClickIcon,
  PackageIcon,
  SettingsIcon,
  SirenIcon,
  StarIcon,
  TagIcon,
  TicketPercentIcon,
  UsersIcon,
  UsersRoundIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { totalsByStatus } from "@/lib/orders";
import { useOrders } from "./orders-provider";

/** A section without an href is a placeholder that shows how a full admin would be laid out. */
type Section = { name: string; icon: LucideIcon; href?: string };

const GROUPS: { label: string; sections: Section[] }[] = [
  {
    label: "Store",
    sections: [
      { name: "Sales", icon: ChartNoAxesCombinedIcon, href: "/" },
      { name: "Orders", icon: PackageIcon, href: "/orders/" },
      { name: "Products", icon: TagIcon },
      { name: "Inventory", icon: BoxesIcon },
      { name: "Customers", icon: UsersIcon },
      { name: "Discounts", icon: TicketPercentIcon },
    ],
  },
  {
    label: "Website",
    sections: [
      { name: "Analytics", icon: MousePointerClickIcon, href: "/analytics/" },
      { name: "Campaigns", icon: MegaphoneIcon },
      { name: "Reviews", icon: StarIcon },
      { name: "Pages", icon: FileTextIcon },
    ],
  },
  {
    label: "Workshop",
    sections: [
      { name: "Andon monitoring", icon: SirenIcon, href: "/andon/" },
      { name: "Production plan", icon: CalendarDaysIcon },
      { name: "Machines", icon: CogIcon },
      { name: "Quality checks", icon: ClipboardCheckIcon },
      { name: "Maintenance", icon: WrenchIcon },
    ],
  },
  {
    label: "Company",
    sections: [
      { name: "Reports", icon: FileChartColumnIcon },
      { name: "Team", icon: UsersRoundIcon },
      { name: "Billing", icon: CreditCardIcon },
      { name: "Settings", icon: SettingsIcon },
    ],
  },
];

const CODE_URL = "https://github.com/shendypratamaa/list-of-dashboards";

const withoutSlash = (path: string) => path.replace(/\/$/, "");

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useOrders();
  const { setOpenMobile } = useSidebar();
  const waiting = state.status === "ready" ? totalsByStatus(state.data)["to-ship"].count : undefined;

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <div className="flex h-10 items-center gap-2 overflow-hidden">
          <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
            SP
          </span>
          <span className="grid text-sm leading-tight whitespace-nowrap">
            <span className="font-semibold">Shendy Pratama</span>
            <span className="text-xs text-muted-foreground">List of dashboards</span>
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent role="navigation" aria-label="Main">
        {GROUPS.map(({ label, sections }) => (
          <SidebarGroup key={label} >
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarMenu>
              {sections.map(({ name, icon: Icon, href }) => {
                const isCurrent = href !== undefined && withoutSlash(pathname) === withoutSlash(href);
                return (
                  <SidebarMenuItem key={name}>
                    {href ? (
                      <SidebarMenuButton
                        isActive={isCurrent}
                        tooltip={name}
                        onClick={() => setOpenMobile(false)}
                        render={<Link href={href} aria-current={isCurrent ? "page" : undefined} />}
                      >
                        <Icon />
                        <span>{name}</span>
                      </SidebarMenuButton>
                    ) : (
                      <SidebarMenuButton disabled>
                        <Icon />
                        <span>{name}</span>
                      </SidebarMenuButton>
                    )}
                    {name === "Orders" && waiting !== undefined && <SidebarMenuBadge>{waiting}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="View the code" render={<a href={CODE_URL} target="_blank" rel="noreferrer" />}>
              <CodeXmlIcon />
              <span>View the code</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
