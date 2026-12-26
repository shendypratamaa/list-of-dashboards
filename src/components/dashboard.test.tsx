import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { OrdersProvider } from "./orders-provider";
import { OrdersView } from "./orders-view";
import { SalesOverview } from "./sales-overview";

beforeAll(() => {
  // jsdom has no layout and only part of <dialog>.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
});

describe("sales page", () => {
  it("updates the summary when the period and channel change", async () => {
    const user = userEvent.setup();
    render(
      <OrdersProvider>
        <SalesOverview />
      </OrdersProvider>,
    );
    const before = screen.getByText(/The shop sold/).textContent;

    await user.selectOptions(screen.getByLabelText("Period"), "last 7 days");
    await user.selectOptions(screen.getByLabelText("Sales channel"), "bike shops");

    expect(screen.getByText(/The shop sold/)).toHaveTextContent(/the 7 days before/);
    expect(screen.getByText(/The shop sold/).textContent).not.toBe(before);
    expect(within(screen.getByRole("region", { name: "Where it sold" })).getAllByRole("listitem")).toHaveLength(1);
  });
});

describe("orders page", () => {
  it("explains what is missing, then ships the order", async () => {
    const user = userEvent.setup();
    render(
      <OrdersProvider>
        <OrdersView />
      </OrdersProvider>,
    );
    const [first] = screen.getAllByRole("button", { name: /^Open order/ });
    const name = first.getAttribute("aria-label")!;
    await user.click(first);

    await user.click(screen.getByRole("button", { name: "Mark as shipped" }));
    expect(await screen.findByText("Choose a carrier.")).toBeVisible();
    expect(screen.getByText("Enter the tracking number from the label.")).toBeVisible();

    await user.selectOptions(screen.getByLabelText("Carrier"), "UPS");
    await user.type(screen.getByLabelText("Tracking number"), "1Z999AA10123");
    await user.click(screen.getByRole("button", { name: "Mark as shipped" }));

    expect(await screen.findByText(/marked as shipped with UPS/)).toBeVisible();
    expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
  });

  it("says what to do when nothing matches", async () => {
    const user = userEvent.setup();
    render(
      <OrdersProvider>
        <OrdersView />
      </OrdersProvider>,
    );
    await user.type(screen.getByRole("searchbox"), "zzzz");
    expect(screen.getByText(/No orders match/)).toBeVisible();
  });
});
