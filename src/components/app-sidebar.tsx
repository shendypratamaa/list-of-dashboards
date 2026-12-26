"use client";

import { BikeIcon, ChartNoAxesCombinedIcon, PackageIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { useOrders } from "./orders-provider";

const PAGES = [
  { name: "Sales", href: "/", icon: ChartNoAxesCombinedIcon },
  { name: "Orders", href: "/orders/", icon: PackageIcon },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { orders } = useOrders();
  const { setOpenMobile } = useSidebar();
  const waiting = orders?.filter((order) => order.fulfillment.status === "to-ship").length;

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
      <SidebarContent>
        <SidebarGroup>
          <nav aria-label="Main">
            <SidebarMenu>
              {PAGES.map(({ name, href, icon: Icon }) => {
                const isCurrent = pathname.replace(/\/$/, "") === href.replace(/\/$/, "");
                return (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton
                      isActive={isCurrent}
                      tooltip={name}
                      onClick={() => setOpenMobile(false)}
                      render={<Link href={href} aria-current={isCurrent ? "page" : undefined} />}
                    >
                      <Icon />
                      <span>{name}</span>
                    </SidebarMenuButton>
                    {name === "Orders" && waiting !== undefined && <SidebarMenuBadge>{waiting}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
