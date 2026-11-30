import { render, screen, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeDateFormatter } from "../src/datetime/format";
import { DateFormatProvider, useDateFormat } from "../src/datetime/context";
import { DateTimeField } from "../src/datetime/fields";

describe("makeDateFormatter", () => {
  const ist = makeDateFormatter({ dateFormat: "DD/MM/YYYY", timeFormat: "12h", timeZone: "Asia/Kolkata" });

  it("prints a moment in the organisation's zone and formats", () => {
    expect(ist.date("2026-11-30T20:00:00Z")).toBe("01/12/2026");
    expect(ist.time("2026-11-30T20:00:00Z")).toBe("01:30 AM");
    expect(ist.dateTime("2026-12-05T17:00:00+00:00")).toBe("05/12/2026, 10:30 PM");
  });

  it("puts midnight at 00, never 24", () => {
    const f = makeDateFormatter({ timeFormat: "24h", timeZone: "Asia/Kolkata" });
    expect(f.dateTime("2026-11-30T18:30:00Z")).toBe("01/12/2026, 00:00");
  });

  it("never moves a plain date to another day, whatever the zone", () => {
    const f = makeDateFormatter({ dateFormat: "DD MMM YYYY", timeZone: "America/Los_Angeles" });
    expect(f.date("2026-12-01")).toBe("01 Dec 2026");
    expect(f.dateTime("2026-12-01")).toBe("01 Dec 2026");
  });

  it("prints a plain time of day", () => {
    expect(ist.time("17:05")).toBe("05:05 PM");
    expect(ist.time("17:05:00")).toBe("05:05 PM");
  });

  it("takes a Date, and shows a dash for nothing or nonsense", () => {
    expect(ist.date(new Date("2026-12-01T00:00:00Z"))).toBe("01/12/2026");
    for (const v of [null, undefined, "", "soon", "2026-13-45"]) {
      expect(ist.date(v)).toBe("—");
      expect(ist.time(v)).toBe("—");
      expect(ist.dateTime(v)).toBe("—");
    }
  });

  it("defaults to DD/MM/YYYY and 12h", () => {
    expect(makeDateFormatter({ timeZone: "UTC" }).dateTime("2026-12-01T09:05:00Z")).toBe("01/12/2026, 09:05 AM");
  });

  it("reaches components through the provider", () => {
    function Shown() {
      return <p>{useDateFormat().dateTime("2026-12-01T09:05:00Z")}</p>;
    }
    render(
      <DateFormatProvider dateFormat="MM/DD/YYYY" timeFormat="24h" timeZone="UTC">
        <Shown />
      </DateFormatProvider>,
    );
    expect(screen.getByText("12/01/2026, 09:05")).toBeInTheDocument();
  });
});

describe("a field given the form's own error", () => {
  it("shows it at once, blocks the form, and clears when the form is happy", async () => {
    const view = (error?: string) => (
      <form>
        <DateTimeField aria-label="Ended" label="Ended" defaultValue="2026-12-01T10:30" error={error} />
      </form>
    );
    const { container, rerender } = render(view("The trip cannot end before it starts"));
    expect(screen.getByText("The trip cannot end before it starts")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Ended" })).toHaveAttribute("aria-invalid", "true");
    expect((container.querySelector("form") as HTMLFormElement).checkValidity()).toBe(false);
    rerender(view(undefined));
    await act(async () => {});
    expect(screen.queryByText("The trip cannot end before it starts")).toBeNull();
    expect((container.querySelector("form") as HTMLFormElement).checkValidity()).toBe(true);
  });
});
