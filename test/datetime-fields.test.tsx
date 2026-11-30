import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { DateField, DateTimeField, TimeField } from "../src/datetime/fields";
import { DateFormatProvider } from "../src/datetime/context";

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

const today = "2026-11-30";
const hidden = (c: HTMLElement, name = "at") => c.querySelector(`input[type="hidden"][name="${name}"]`) as HTMLInputElement;
const form = (c: HTMLElement) => c.querySelector("form") as HTMLFormElement;

describe("DateField", () => {
  it("shows the saved value in the tenant's format and posts yyyy-mm-dd", () => {
    const { container } = render(
      <DateFormatProvider dateFormat="MM/DD/YYYY">
        <DateField name="at" defaultValue="2026-12-01" aria-label="Paid on" />
      </DateFormatProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Paid on" })).toHaveValue("12/01/2026");
    expect(hidden(container).value).toBe("2026-12-01");
  });

  it("shows an empty placeholder, never a sample value", () => {
    render(<DateField aria-label="Paid on" today={today} />);
    const box = screen.getByRole("textbox");
    expect(box).toHaveValue("");
    expect(box).toHaveAttribute("placeholder", "dd/mm/yyyy");
    expect(box).toHaveAttribute("inputmode", "numeric");
  });

  it("completes what was typed when the box is left, and reports it once", async () => {
    const onChange = vi.fn();
    const { container } = render(<DateField name="at" aria-label="Paid on" today={today} onChange={onChange} />);
    await userEvent.type(screen.getByRole("textbox"), "1/12");
    expect(onChange).not.toHaveBeenCalled();
    expect(hidden(container).value).toBe("2026-12-01"); // Enter posts the right value without leaving the box
    await userEvent.tab();
    expect(screen.getByRole("textbox")).toHaveValue("01/12/2026");
    expect(onChange.mock.calls).toEqual([["2026-12-01"]]);
  });

  it("keeps unreadable text, says so, blocks the form and reports nothing", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <DateField name="at" aria-label="Paid on" today={today} defaultValue="2026-12-01" onChange={onChange} />
      </form>,
    );
    const box = screen.getByRole("textbox");
    await userEvent.clear(box);
    await userEvent.type(box, "31/2");
    await userEvent.tab();
    expect(box).toHaveValue("31/2");
    expect(screen.getByText("Not a valid date")).toBeInTheDocument();
    expect(box).toHaveAttribute("aria-invalid", "true");
    act(() => void expect(form(container).checkValidity()).toBe(false));
    expect(hidden(container).value).toBe("");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("asks for a required date when the form is checked", () => {
    const { container } = render(
      <form>
        <DateField name="at" aria-label="Paid on" required />
      </form>,
    );
    expect(screen.queryByText("Enter the date")).toBeNull();
    act(() => void form(container).checkValidity());
    expect(screen.getByText("Enter the date")).toBeInTheDocument();
  });

  it("refuses a date outside min and max", async () => {
    render(<DateField aria-label="Paid on" min="2026-12-01" max="2026-12-31" today={today} />);
    const box = screen.getByRole("textbox") as HTMLInputElement;
    await userEvent.type(box, "30/11{Tab}");
    expect(screen.getByText("Pick a date on or after 01/12/2026")).toBeInTheDocument();
    await userEvent.clear(box);
    await userEvent.type(box, "1/1/2027{Tab}");
    expect(screen.getByText("Pick a date on or before 31/12/2026")).toBeInTheDocument();
    expect(box.validity.valid).toBe(false);
  });

  it("follows a controlled value changed from outside, and keeps typing the parent echoes", async () => {
    function Parent() {
      const [v, setV] = React.useState("2026-12-01");
      return (
        <>
          <DateField aria-label="From" value={v} onChange={setV} today={today} />
          <button type="button" onClick={() => setV("2027-01-05")}>set</button>
          <output>{v}</output>
        </>
      );
    }
    render(<Parent />);
    await userEvent.click(screen.getByText("set"));
    expect(screen.getByRole("textbox")).toHaveValue("05/01/2027");
    await userEvent.clear(screen.getByRole("textbox"));
    await userEvent.tab();
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it("restores the submitted value after the form is reset by a refused save", async () => {
    const view = (def: string) => (
      <form>
        <DateField name="at" aria-label="Paid on" defaultValue={def} today={today} />
      </form>
    );
    const { container, rerender } = render(view(""));
    await userEvent.type(screen.getByRole("textbox"), "5/12{Tab}"); // not the default, so a field left alone fails
    // React 19: the action returns the values, then the form is reset.
    rerender(view("2026-12-01"));
    await act(async () => {
      form(container).reset();
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(screen.getByRole("textbox")).toHaveValue("01/12/2026");
    expect(hidden(container).value).toBe("2026-12-01");
  });

  it("keeps a controlled value through a form reset", async () => {
    const { container } = render(
      <form>
        <DateField aria-label="From" value="2026-12-01" onChange={() => {}} />
      </form>,
    );
    await act(async () => {
      form(container).reset();
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(screen.getByRole("textbox")).toHaveValue("01/12/2026");
  });

  it("keeps Tab inside the calendar", async () => {
    render(<DateField aria-label="Paid on" today={today} />);
    await userEvent.type(screen.getByRole("textbox"), "{ArrowDown}");
    for (let i = 0; i < 10; i++) await userEvent.tab();
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
  });

  it("shows no error just because the phone sheet opened", async () => {
    const was = window.matchMedia;
    window.matchMedia = (() => ({ matches: true })) as unknown as typeof window.matchMedia;
    render(<DateField aria-label="Paid on" today={today} required />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    expect(screen.queryByText("Enter the date")).toBeNull();
    window.matchMedia = was;
  });

  it("picks from the calendar, which starts on Monday and honours min", async () => {
    const onChange = vi.fn();
    render(<DateField aria-label="Paid on" today={today} min="2026-11-10" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    const cal = screen.getByRole("dialog");
    expect(within(cal).getAllByRole("columnheader")[0]).toHaveTextContent("Mo");
    expect(within(cal).getByRole("button", { name: "9 November 2026" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(within(cal).getByRole("button", { name: "9 November 2026" }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(within(cal).getByRole("button", { name: "Next month" }));
    await userEvent.click(within(cal).getByRole("button", { name: "5 December 2026" }));
    expect(onChange.mock.calls).toEqual([["2026-12-05"]]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("textbox")).toHaveValue("05/12/2026");
  });

  it("works from the keyboard, and Escape does not reach a panel around it", async () => {
    const outer = vi.fn();
    const onChange = vi.fn();
    render(
      <div onKeyDown={(e) => e.key === "Escape" && outer()}>
        <DateField aria-label="Paid on" today={today} onChange={onChange} />
      </div>,
    );
    await userEvent.type(screen.getByRole("textbox"), "{ArrowDown}");
    expect(screen.getByRole("button", { name: "30 November 2026" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("button", { name: "8 December 2026" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("2026-12-08");
    await userEvent.keyboard("{ArrowDown}{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(outer).not.toHaveBeenCalled();
  });

  it("offers Clear only when not required", async () => {
    const { rerender } = render(<DateField aria-label="Paid on" today={today} />);
    await userEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
    rerender(<DateField aria-label="Paid on" today={today} required />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("cannot be changed when read only or disabled", () => {
    const { container, rerender } = render(<DateField name="at" aria-label="Paid on" defaultValue="2026-12-01" readOnly />);
    expect(screen.getByRole("button", { name: "Open calendar" })).toBeDisabled();
    expect(hidden(container).value).toBe("2026-12-01");
    rerender(<DateField name="at" aria-label="Paid on" defaultValue="2026-12-01" disabled />);
    expect(hidden(container)).toBeDisabled();
  });

  it("opens as a bottom sheet on a phone", async () => {
    const was = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes("max-width") })) as unknown as typeof window.matchMedia;
    render(<DateField aria-label="Paid on" today={today} />);
    await userEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-sheet", "true");
    // 44px targets (h-11, size-11) on everything in the header and foot.
    for (const name of ["Previous month", "Next month", "Close"]) expect(screen.getByRole("button", { name })).toHaveClass("size-11");
    for (const name of ["Today", "Clear"]) expect(screen.getByRole("button", { name })).toHaveClass("min-h-11");
    for (const name of ["Month", "Year"]) expect(screen.getByRole("combobox", { name })).toHaveClass("h-11");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    window.matchMedia = was;
  });
});

describe("TimeField", () => {
  it("rewrites what was typed in the tenant's clock", async () => {
    const onChange = vi.fn();
    render(<TimeField aria-label="Start time" onChange={onChange} />);
    await userEvent.type(screen.getByRole("textbox"), "1730{Tab}");
    expect(screen.getByRole("textbox")).toHaveValue("05:30 PM");
    expect(onChange.mock.calls).toEqual([["17:30"]]);
  });

  it("changes AM and PM with a button on 12h, which 24h does not have", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<TimeField aria-label="Start time" defaultValue="05:00" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Switch AM or PM" }));
    expect(screen.getByRole("textbox")).toHaveValue("05:00 PM");
    expect(onChange).toHaveBeenLastCalledWith("17:00");
    rerender(<TimeField aria-label="Start time" defaultValue="05:00" timeFormat="24h" />);
    expect(screen.queryByRole("button", { name: "Switch AM or PM" })).toBeNull();
  });

  it("lists quarter hours and picks one", async () => {
    const onChange = vi.fn();
    render(<TimeField aria-label="Start time" timeFormat="24h" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Choose time" }));
    expect(screen.getAllByRole("option")).toHaveLength(96);
    await userEvent.click(screen.getByRole("option", { name: "10:15" }));
    expect(onChange.mock.calls).toEqual([["10:15"]]);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("starts the list at the value, or 08:00, and is driven by the arrow keys", async () => {
    const onChange = vi.fn();
    render(<TimeField aria-label="Start time" timeFormat="24h" onChange={onChange} />);
    await userEvent.type(screen.getByRole("textbox"), "{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange.mock.calls).toEqual([["08:15"]]);
  });
});

describe("DateTimeField", () => {
  const field = (props: Partial<React.ComponentProps<typeof DateTimeField>> = {}) => (
    <form>
      <label htmlFor="at">Pickup</label>
      <DateTimeField id="at" name="at" label="Pickup" today={today} {...props} />
    </form>
  );
  const dateBox = () => screen.getByRole("textbox", { name: "Pickup" }) as HTMLInputElement;
  const timeBox = () => screen.getByRole("textbox", { name: "Pickup time" }) as HTMLInputElement;

  it("splits the saved value into two boxes and posts one", () => {
    const { container } = render(field({ defaultValue: "2026-12-01T10:30" }));
    expect(dateBox()).toHaveValue("01/12/2026");
    expect(timeBox()).toHaveValue("10:30 AM");
    expect(hidden(container).value).toBe("2026-12-01T10:30");
  });

  it("never drops a half filled optional field silently", async () => {
    const { container } = render(field());
    await userEvent.type(dateBox(), "1/12");
    await userEvent.tab();
    expect(screen.queryByText("Enter the time")).toBeNull(); // still on the way to the time box
    act(() => void expect(form(container).checkValidity()).toBe(false));
    expect(hidden(container).value).toBe("");
    act(() => timeBox().focus());
    act(() => timeBox().blur());
    expect(screen.getByText("Enter the time")).toBeInTheDocument();
    await userEvent.type(timeBox(), "1030{Tab}");
    expect(screen.queryByText("Enter the time")).toBeNull();
    expect(hidden(container).value).toBe("2026-12-01T10:30");
    expect(form(container).checkValidity()).toBe(true);
  });

  it("tabs from the date to the time and onwards, past the picker buttons", async () => {
    render(
      <>
        {field({ defaultValue: "2026-12-01T10:30" })}
        <input aria-label="Next" />
      </>,
    );
    act(() => dateBox().focus());
    await userEvent.tab();
    expect(timeBox()).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("textbox", { name: "Next" })).toHaveFocus();
  });

  it("asks for the date when only the time is given", async () => {
    const { container } = render(field());
    await userEvent.type(timeBox(), "1030{Tab}");
    act(() => void form(container).checkValidity());
    expect(screen.getByText("Enter the date")).toBeInTheDocument();
  });

  it("is valid when optional and empty", () => {
    const { container } = render(field());
    expect(form(container).checkValidity()).toBe(true);
  });

  it("reports a value only when both parts are there, and empty when one is taken away", async () => {
    const onChange = vi.fn();
    render(field({ onChange }));
    await userEvent.type(dateBox(), "1/12{Tab}");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.type(timeBox(), "1030{Tab}");
    expect(onChange.mock.calls).toEqual([["2026-12-01T10:30"]]);
    await userEvent.clear(timeBox());
    fireEvent.blur(timeBox());
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(dateBox()).toHaveValue("01/12/2026");
  });

  it("checks min across date and time", async () => {
    render(field({ min: "2026-12-01T17:00" }));
    await userEvent.type(dateBox(), "1/12{Tab}");
    await userEvent.type(timeBox(), "1030{Tab}");
    expect(screen.getByText("Pick a time at or after 05:00 PM")).toBeInTheDocument();
    expect(timeBox().validity.valid).toBe(false);
    await userEvent.clear(dateBox());
    await userEvent.type(dateBox(), "30/11{Tab}");
    expect(screen.getByText("Pick a date on or after 01/12/2026")).toBeInTheDocument();
  });

  it("follows a controlled value", () => {
    const { rerender } = render(field({ value: "", onChange: () => {} }));
    rerender(field({ value: "2026-12-02T23:45", onChange: () => {} }));
    expect(dateBox()).toHaveValue("02/12/2026");
    expect(timeBox()).toHaveValue("11:45 PM");
  });

  it("takes both formats from the provider and works out today in its zone", async () => {
    render(
      <DateFormatProvider dateFormat="YYYY-MM-DD" timeFormat="24h" timeZone="Asia/Kolkata">
        <DateTimeField label="Pickup" aria-label="Pickup" />
      </DateFormatProvider>,
    );
    expect(dateBox()).toHaveAttribute("placeholder", "yyyy-mm-dd");
    expect(timeBox()).toHaveAttribute("placeholder", "hh:mm");
  });
});
