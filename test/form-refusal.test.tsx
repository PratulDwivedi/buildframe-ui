import * as React from "react";
import { render, screen } from "@testing-library/react";
import { FormRefusal } from "../src";

const scroll = vi.fn();
let top = 0;
beforeEach(() => {
  scroll.mockClear();
  top = -400;
  Element.prototype.scrollIntoView = scroll;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ top, bottom: top + 40 }) as DOMRect);
});
afterEach(() => vi.restoreAllMocks());

const none = { error: null };

test("comes into view on a refusal, and again when the same one is repeated", () => {
  const { rerender } = render(<FormRefusal states={[none]} />);
  expect(screen.queryByRole("alert")).toBeNull();
  rerender(<FormRefusal states={[{ error: "Name is taken" }]} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Name is taken");
  expect(scroll).toHaveBeenCalledTimes(1);
  rerender(<FormRefusal states={[{ error: "Name is taken" }]} />);
  expect(scroll).toHaveBeenCalledTimes(2);
});

test("a message already on screen does not move the page", () => {
  top = 200;
  const { rerender } = render(<FormRefusal states={[none]} />);
  rerender(<FormRefusal states={[{ error: "No" }]} />);
  expect(scroll).not.toHaveBeenCalled();
});

test("typing does not scroll: only a new answer does", () => {
  const said = { error: "No" };
  const { rerender } = render(<FormRefusal states={[none]} />);
  rerender(<FormRefusal states={[said]} />);
  rerender(<FormRefusal states={[said]} />);
  expect(scroll).toHaveBeenCalledTimes(1);
});

test("shows the newest of several, and goes when that one is a good answer", () => {
  const first = { error: "First" };
  const { rerender } = render(<FormRefusal states={[none, null]} />);
  rerender(<FormRefusal states={[first, null]} />);
  rerender(<FormRefusal states={[first, { error: "Second" }]} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Second");
  rerender(<FormRefusal states={[first, { error: null }]} />);
  expect(screen.queryByRole("alert")).toBeNull();
});
