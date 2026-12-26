import { render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { OrdersProvider } from "./orders-provider";
import { OrdersView } from "./orders-view";
import { SalesOverview } from "./sales-overview";
import { SidebarProvider } from "./ui/sidebar";

beforeAll(() => {
  // jsdom has no layout, so it lacks these browser APIs.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});

/** Waits longer than the simulated loading time. */
const LOADED = { timeout: 3000 };

function renderPage(page: ReactNode) {
  render(
    <OrdersProvider>
      <SidebarProvider>{page}</SidebarProvider>
    </OrdersProvider>,
  );
  return userEvent.setup();
}

async function choose(user: UserEvent, label: string, option: string) {
  await user.click(screen.getByRole("combobox", { name: label }));
  await user.click(await screen.findByRole("option", { name: option }));
}

describe("sales page", () => {
  it("updates every number when the period and channel change", async () => {
    const user = renderPage(<SalesOverview />);
    expect(screen.getByText("Loading sales")).toBeInTheDocument();
    expect(within(await screen.findByRole("list", { name: "Channels" }, LOADED)).getAllByRole("listitem")).toHaveLength(
      3,
    );

    await choose(user, "Period", "Last 7 days");
    await choose(user, "Sales channel", "Bike shops");

    expect(screen.getAllByText(/vs the 7 days before/)).toHaveLength(3);
    const channels = within(screen.getByRole("list", { name: "Channels" })).getAllByRole("listitem");
    expect(channels).toHaveLength(1);
    expect(channels[0]).toHaveTextContent("Bike shops100%");
  });
});

describe("orders page", () => {
  it("explains what is missing, then ships the order", async () => {
    const user = renderPage(<OrdersView />);
    const [first] = await screen.findAllByRole("button", { name: /^Open order/ }, LOADED);
    const name = first.getAttribute("aria-label")!;
    await user.click(first);

    await user.click(await screen.findByRole("button", { name: "Mark as shipped" }));
    expect(await screen.findByText("Choose a carrier.")).toBeInTheDocument();
    expect(screen.getByText("Enter the tracking number from the label.")).toBeInTheDocument();

    await choose(user, "Carrier", "UPS");
    await user.type(screen.getByLabelText("Tracking number"), "1Z999AA10123");
    await user.click(screen.getByRole("button", { name: "Mark as shipped" }));

    expect(await screen.findByText(/marked as shipped with UPS/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
  });

  it("switches tabs and keeps the counts in step with the channel", async () => {
    const user = renderPage(<OrdersView />);
    const all = await screen.findByRole("tab", { name: /^All/ }, LOADED);
    const before = all.textContent;
    await choose(user, "Sales channel", "Bike shops");
    expect(all.textContent).not.toBe(before);

    await user.click(screen.getByRole("tab", { name: /^Returned/ }));
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row).toHaveTextContent(/Bike shops.*Returned/);
  });

  it("says what to do when nothing matches", async () => {
    const user = renderPage(<OrdersView />);
    await user.type(await screen.findByRole("searchbox", {}, LOADED), "zzzz");
    expect(await screen.findByText(/No orders match/, {}, LOADED)).toBeInTheDocument();
  });
});
