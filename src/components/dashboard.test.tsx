import { render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { useSyncExternalStore, type ReactNode } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { greetingFor } from "./analytics-greeting";
import { AnalyticsView } from "./analytics-view";
import { AndonView } from "./andon-view";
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
    await choose(user, "Sales channel", "Business");

    expect(screen.getAllByText(/Compared with the 7 days before/)).toHaveLength(3);
    const channels = within(screen.getByRole("list", { name: "Channels" })).getAllByRole("listitem");
    expect(channels).toHaveLength(1);
    expect(channels[0]).toHaveTextContent(/Business.*100%/);
  });
});

describe("recent orders", () => {
  it("filters by status and opens the Orders page with the same filter", async () => {
    window.history.replaceState(null, "", "/?channel=Business");
    const user = renderPage(<SalesOverview />);
    const table = await screen.findByRole("table", { name: "Recent orders" }, LOADED);
    expect(within(table).getAllByRole("row")).toHaveLength(7);

    await choose(user, "Order status", "Delivered");
    const rows = within(screen.getByRole("table", { name: "Recent orders" })).getAllByRole("row").slice(1);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row).toHaveTextContent("Delivered");
    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
      "href",
      // Next.js adds the slash before the query only when its trailingSlash setting is loaded.
      expect.stringMatching(/^\/orders\/?\?status=delivered&channel=Business$/),
    );
  });

  it("says so when the period has no orders with the status", async () => {
    window.history.replaceState(null, "", "/?period=7");
    const user = renderPage(<SalesOverview />);
    await screen.findByRole("table", { name: "Recent orders" }, LOADED);
    await choose(user, "Order status", "Delivered");
    expect(screen.getByText("No orders with this status in this period.")).toBeInTheDocument();
  });
});

describe("fulfillment", () => {
  it("covers every order of the chosen period and channel", async () => {
    window.history.replaceState(null, "", "/?channel=Business");
    renderPage(<SalesOverview />);
    const list = await screen.findByRole("list", { name: "Fulfillment" }, LOADED);
    const counts = within(list).getAllByRole("listitem").map((item) => Number(within(item).getByText(/^\d+$/).textContent));
    expect(counts).toHaveLength(4);
    const total = counts.reduce((sum, count) => sum + count, 0);
    expect(screen.getByText(`${total} orders placed in this period`)).toBeInTheDocument();
  });
});

describe("sales trend", () => {
  it("shows the chosen metric in the daily table", async () => {
    const user = renderPage(<SalesOverview />);
    await user.click(await screen.findByRole("tab", { name: "Table" }, LOADED));
    await choose(user, "Metric", "Average order");
    expect(screen.getAllByRole("columnheader", { name: "Average order" })).toHaveLength(2);
  });
});

describe("greetingFor", () => {
  it.each([
    [4, "Good night"],
    [5, "Good morning"],
    [12, "Good afternoon"],
    [18, "Good evening"],
  ])("greets at %i:00 with %s", (hour, greeting) => {
    expect(greetingFor(hour)).toBe(greeting);
  });
});

describe("analytics page", () => {
  it("applies the device to the numbers and the lists", async () => {
    const user = renderPage(<AnalyticsView />);
    const visitors = await screen.findByRole("button", { name: /^Visitors/ }, LOADED);
    const before = [visitors.textContent, screen.getByRole("list", { name: "Top pages" }).textContent];
    await choose(user, "Device", "Mobile");
    expect(visitors.textContent).not.toBe(before[0]);
    expect(screen.getByRole("list", { name: "Top pages" }).textContent).not.toBe(before[1]);
    expect(window.location.search).toBe("?device=Mobile");

    await user.click(screen.getByRole("button", { name: /^Bounce rate/ }));
    await user.click(screen.getByRole("tab", { name: "Table" }));
    expect(screen.getByRole("columnheader", { name: "Bounce rate" })).toBeInTheDocument();
  });
});

describe("andon page", () => {
  it("starts the line again when its call is answered and resolved", async () => {
    const user = renderPage(<AndonView />);
    const board = within(await screen.findByRole("list", { name: "Production lines" }, LOADED));
    expect(board.getByText("Stopped")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Respond to A118" }));
    expect(board.getByText("Stopped")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Resolve A118" }));
    expect(board.queryByText("Stopped")).not.toBeInTheDocument();

    expect(screen.queryByRole("button", { name: /A118/ })).not.toBeInTheDocument();
    expect(screen.getByText(/^A118, Machine/)).toBeInTheDocument();
  });

  it("adds a simulated call to the board", async () => {
    const user = renderPage(<AndonView />);
    await user.click(await screen.findByRole("button", { name: "Simulate a call" }, LOADED));
    expect(screen.getByRole("button", { name: "Respond to A119" })).toBeInTheDocument();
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

    await choose(user, "Carrier", "JNE");
    await user.type(screen.getByLabelText("Tracking number"), "1Z999AA10123");
    await user.click(screen.getByRole("button", { name: "Mark as shipped" }));

    expect(await screen.findByText(/marked as shipped with JNE/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
  });

  it("shows the first order beside the list on wide screens, then the next one after shipping", async () => {
    const narrow = window.matchMedia;
    vi.stubGlobal("matchMedia", (query: string) => ({ ...narrow(query), matches: query.includes("min-width") }));
    const user = renderPage(<OrdersView />);
    const panel = within(await screen.findByRole("region", { name: "Order details" }, LOADED));
    const first = panel.getByText(/^Order P/).textContent;

    await choose(user, "Carrier", "SiCepat");
    await user.type(panel.getByLabelText("Tracking number"), "1234567890");
    await user.click(panel.getByRole("button", { name: "Mark as shipped" }));

    expect(await screen.findByText(/marked as shipped with SiCepat/)).toBeInTheDocument();
    expect(panel.getByText(/^Order P/).textContent).not.toBe(first);
    vi.stubGlobal("matchMedia", narrow);
  });

  it("switches tabs and keeps the counts in step with the channel", async () => {
    const user = renderPage(<OrdersView />);
    const all = await screen.findByRole("tab", { name: /^All/ }, LOADED);
    const before = all.textContent;
    await choose(user, "Sales channel", "Business");
    expect(all.textContent).not.toBe(before);

    await user.click(screen.getByRole("tab", { name: /^Returned/ }));
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row).toHaveTextContent(/Business.*Returned/);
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
    expect(await screen.findByRole("alert", {}, LOADED)).toHaveTextContent("The data did not load");

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(await screen.findAllByText(/Compared with the 7 days before/, {}, LOADED)).toHaveLength(3);
  });
});
