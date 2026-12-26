import { render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { useSyncExternalStore, type ReactNode } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { OrdersProvider } from "./orders-provider";
import { OrdersView } from "./orders-view";
import { SalesOverview } from "./sales-overview";
import { SidebarProvider } from "./ui/sidebar";

// Next.js updates useSearchParams after history.replaceState. Outside its router, this does the same.
vi.mock("next/navigation", () => {
  const listeners = new Set<() => void>();
  const replaceState = window.history.replaceState.bind(window.history);
  window.history.replaceState = (...args) => {
    replaceState(...args);
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return { useSearchParams: () => new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search)) };
});

beforeEach(() => window.history.replaceState(null, "", "/"));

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
    expect(channels[0]).toHaveTextContent(/Bike shops.*100%/);
  });
});

describe("sales metrics", () => {
  it("shows the chosen metric in the daily table", async () => {
    const user = renderPage(<SalesOverview />);
    await user.click(await screen.findByRole("tab", { name: /^Average order/ }, LOADED));
    await user.click(screen.getByRole("tab", { name: "Table" }));
    expect(screen.getAllByRole("columnheader", { name: "Average order" })).toHaveLength(2);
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

describe("filters in the URL", () => {
  it("opens the view in the link and ignores unknown values", async () => {
    window.history.replaceState(null, "", "/?status=returned&channel=Nowhere");
    renderPage(<OrdersView />);
    expect(await screen.findByRole("tab", { name: /^Returned/ }, LOADED)).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("combobox", { name: "Sales channel" })).toHaveTextContent("All channels");
  });

  it("saves changes and leaves out defaults", async () => {
    const user = renderPage(<OrdersView />);
    await user.type(await screen.findByRole("searchbox", {}, LOADED), "dublin");
    expect(screen.getByRole("searchbox")).toHaveValue("dublin");
    expect(window.location.search).toBe("?search=dublin");

    await user.clear(screen.getByRole("searchbox"));
    expect(window.location.search).toBe("");
  });
});

describe("failed loading", () => {
  it("offers another try and keeps the filters", async () => {
    window.history.replaceState(null, "", "/?period=7&simulate=error");
    const user = renderPage(<SalesOverview />);
    expect(await screen.findByRole("alert", {}, LOADED)).toHaveTextContent("The orders did not load");

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(await screen.findAllByText(/vs the 7 days before/, {}, LOADED)).toHaveLength(3);
  });
});
