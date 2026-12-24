import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

// jsdom has no router: the stand-in only shows which links go through it.
vi.mock("next/link", () => ({
  default: ({ prefetch: _prefetch, ...rest }: React.ComponentProps<"a"> & { prefetch?: boolean }) => <a data-router {...rest} />,
}));

import { Combobox, DateField, Field, Input, MenuItem, TimeField, useFocusInvalid } from "../src";

it("marks the control invalid and ties the error's words to it", () => {
  render(
    <Field label="Name" htmlFor="n" error="Enter your name">
      <Input id="n" aria-describedby="more" />
    </Field>,
  );
  const box = screen.getByLabelText("Name");
  expect(box).toHaveAttribute("aria-invalid", "true");
  expect(box.getAttribute("aria-describedby")).toMatch(/^more /);
  expect(box).toHaveAccessibleDescription("Enter your name");
});

it("adds nothing without an error, and leaves a control that is not one element alone", () => {
  const { rerender } = render(<Field label="Name" htmlFor="n"><Input id="n" /></Field>);
  expect(screen.getByLabelText("Name")).not.toHaveAttribute("aria-invalid");
  const warn = vi.spyOn(console, "error").mockImplementation(() => {});
  rerender(<Field label="Name" htmlFor="n" error="No"><><Input id="n" /></></Field>);
  expect(screen.getByText("No")).toBeInTheDocument();
  expect(warn).not.toHaveBeenCalled();
  warn.mockRestore();
});

it("reaches the box inside a dropdown and a date", () => {
  render(
    <>
      <Field label="Kind" htmlFor="k" error="Choose one"><Combobox id="k" options={[]} /></Field>
      <Field label="Day" htmlFor="d" error="Pick the day"><DateField id="d" /></Field>
    </>,
  );
  for (const [name, words] of [["Kind", "Choose one"], ["Day", "Pick the day"]]) {
    expect(screen.getByLabelText(name!)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(name!)).toHaveAccessibleDescription(words!);
  }
});

function Form() {
  const [errors, setErrors] = React.useState<{ first?: string; second?: string }>({});
  const { ref, focusInvalid } = useFocusInvalid();
  return (
    <form
      ref={ref}
      onSubmit={(e) => {
        e.preventDefault();
        setErrors({ second: "Second is wrong", first: "First is wrong" });
        focusInvalid();
      }}
    >
      <Field label="First" htmlFor="a" error={errors.first}><Input id="a" /></Field>
      <Field label="Second" htmlFor="b" error={errors.second}><Input id="b" /></Field>
      <button>Send</button>
    </form>
  );
}

it("takes the person to the first wrong field on the page, every time they send", () => {
  render(<Form />);
  fireEvent.submit(screen.getByText("Send").closest("form")!);
  expect(screen.getByLabelText("First")).toHaveFocus();
  screen.getByLabelText("Second").focus();
  fireEvent.submit(screen.getByText("Send").closest("form")!);
  expect(screen.getByLabelText("First")).toHaveFocus();
});

it("shows on the button which half of the day is on", () => {
  render(<TimeField aria-label="Start" defaultValue="22:30" />);
  expect(screen.getByText("PM")).toHaveAttribute("data-on");
  expect(screen.getByText("AM")).not.toHaveAttribute("data-on");
});

it("opens the app's own pages through the router and leaves other links plain", () => {
  render(
    <>
      <MenuItem href="/routes">page</MenuItem>
      <MenuItem href="/list.csv" download>file</MenuItem>
      <MenuItem href="https://example.com">site</MenuItem>
      <MenuItem href="//example.com">other host</MenuItem>
      <MenuItem href="/book?x=1">query</MenuItem>
    </>,
  );
  const routed = screen.getAllByRole("menuitem").filter((a) => a.hasAttribute("data-router"));
  expect(routed.map((a) => a.textContent)).toEqual(["page"]);
  expect(routed[0]).toHaveAttribute("href", "/routes");
});
