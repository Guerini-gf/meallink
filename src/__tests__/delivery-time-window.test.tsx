import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { resetQueries } from "@/test/canteen-fixtures";

vi.mock("@/integrations/supabase/client", async () => {
  const { createSupabaseMock } = await import("@/test/supabase-mock");
  const fixtures = await import("@/test/canteen-fixtures");
  const mock = createSupabaseMock({ userId: fixtures.EMPLOYEE_ID, handler: fixtures.handler });
  return { supabase: mock.client };
});
vi.mock("@/lib/notifications", () => ({ setupNotifications: vi.fn() }));

import { CustomerInterface } from "@/components/customer/CustomerInterface";
import { isWithinDeliveryWindow, clampToDeliveryWindow } from "@/lib/deliveryWindow";

describe("delivery time window (12:00–14:30)", () => {
  beforeEach(() => resetQueries());

  it("offers the employee only 12:00 to 14:30 in the order form", async () => {
    render(
      <MemoryRouter>
        <CustomerInterface />
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByText("APP MONITOR DIPENDENTE")).toBeInTheDocument());

    const input = await screen.findByLabelText("Orario di consegna");
    expect(input).toHaveAttribute("min", "12:00");
    expect(input).toHaveAttribute("max", "14:30");
    expect(input).toHaveAttribute("step", "900");
  });

  it("refuses a delivery time outside 12:00–14:30", () => {
    expect(isWithinDeliveryWindow("12:00")).toBe(true);
    expect(isWithinDeliveryWindow("14:30")).toBe(true);
    expect(isWithinDeliveryWindow("11:45")).toBe(false);
    expect(isWithinDeliveryWindow("14:45")).toBe(false);
    expect(isWithinDeliveryWindow(null)).toBe(false);
    expect(isWithinDeliveryWindow("")).toBe(false);
  });

  it("falls back to 12:30 when a saved order holds an out-of-window time", () => {
    expect(clampToDeliveryWindow("11:15")).toBe("12:30");
    expect(clampToDeliveryWindow("15:00")).toBe("12:30");
    expect(clampToDeliveryWindow("14:30")).toBe("14:30");
    expect(clampToDeliveryWindow("12:00:00")).toBe("12:00");
  });
});
