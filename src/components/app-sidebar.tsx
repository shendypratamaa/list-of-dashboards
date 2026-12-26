"use client";

import {
  BikeIcon,
  BoxesIcon,
  ChartNoAxesCombinedIcon,
  MegaphoneIcon,
  PackageIcon,
  SettingsIcon,
  StarIcon,
  TagIcon,
  TicketPercentIcon,
  UsersIcon,
  UsersRoundIcon,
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

/** A section without an href is a placeholder: this sample only builds Sales and Orders. */
type Section = { name: string; icon: LucideIcon; href?: string };

const GROUPS: { label: string; sections: Section[] }[] = [
  {
    label: "Overview",
    sections: [
      { name: "Sales", icon: ChartNoAxesCombinedIcon, href: "/" },
      { name: "Orders", icon: PackageIcon, href: "/orders/" },
    ],
  },
  {
    label: "Catalog",
    sections: [
      { name: "Products", icon: TagIcon },
      { name: "Inventory", icon: BoxesIcon },
    ],
  },
  {
    label: "Growth",
    sections: [
      { name: "Customers", icon: UsersIcon },
      { name: "Reviews", icon: StarIcon },
      { name: "Campaigns", icon: MegaphoneIcon },
      { name: "Discounts", icon: TicketPercentIcon },
    ],
  },
  {
    label: "Shop",
    sections: [
      { name: "Team", icon: UsersRoundIcon },
      { name: "Settings", icon: SettingsIcon },
    ],
  },
];

const withoutSlash = (path: string) => path.replace(/\/$/, "");

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useOrders();
  const { setOpenMobile } = useSidebar();
  const waiting = state.status === "ready" ? totalsByStatus(state.orders)["to-ship"].count : undefined;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex h-10 items-center gap-2 overflow-hidden">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BikeIcon className="size-4" />
          </span>
          <span className="grid text-sm leading-tight whitespace-nowrap">
            <span className="font-semibold">Pannier &amp; Post</span>
            <span className="text-xs text-muted-foreground">Bike bags</span>
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent role="navigation" aria-label="Main">
        {GROUPS.map(({ label, sections }) => (
          <SidebarGroup key={label} className="py-1">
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
      <SidebarFooter className="p-4 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
        This sample includes Sales and Orders. The other sections are placeholders.
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
