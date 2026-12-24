import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));
import { SlideOver } from "../src/overlay/SlideOver";

const swipe = (dx: number, dy: number) => {
  const panel = screen.getByRole("dialog");
  fireEvent.touchStart(panel, { touches: [{ clientX: 100, clientY: 100 }] });
  fireEvent.touchEnd(panel, { changedTouches: [{ clientX: 100 + dx, clientY: 100 + dy }] });
};

it("closes a drawer on a swipe to the right, not on a scroll or a swipe left", () => {
  const onClose = vi.fn();
  render(<SlideOver open onClose={onClose} title="Menu" width="drawer">x</SlideOver>);
  swipe(80, 90);
  swipe(-120, 0);
  swipe(30, 0);
  expect(onClose).not.toHaveBeenCalled();
  swipe(120, 10);
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("never closes an ordinary panel on a swipe: typed data would be lost", () => {
  const onClose = vi.fn();
  render(<SlideOver open onClose={onClose} title="Edit">x</SlideOver>);
  swipe(200, 0);
  expect(onClose).not.toHaveBeenCalled();
});
