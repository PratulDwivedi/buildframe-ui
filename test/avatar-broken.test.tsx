import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Avatar } from "../src/people/Avatar";

afterEach(() => vi.restoreAllMocks());
const imageState = (complete: boolean, width: number) => {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(complete);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(width);
};
const user = { name: "Riya Kapoor", avatar: "https://example.test/riya.png" };

it("shows initials when the picture had already failed before the page took over (server drawn)", () => {
  imageState(true, 0);
  const { container } = render(<Avatar user={user} />);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByRole("img", { name: "Riya Kapoor" })).toHaveTextContent("RK");
});

it("keeps a picture that is still loading or has loaded", () => {
  imageState(false, 0);
  expect(render(<Avatar user={user} />).container.querySelector("img")).not.toBeNull();
  imageState(true, 64);
  expect(render(<Avatar user={user} />).container.querySelector("img")).not.toBeNull();
});

it("tries again when the person's picture changes", () => {
  imageState(true, 0);
  const { container, rerender } = render(<Avatar user={user} />);
  imageState(true, 64);
  rerender(<Avatar user={{ ...user, avatar: "https://example.test/new.png" }} />);
  expect(container.querySelector("img")).toHaveAttribute("src", "https://example.test/new.png");
});

it("tries a picture again when it comes back after another one", () => {
  imageState(true, 0);
  const { container, rerender } = render(<Avatar user={user} />);
  imageState(true, 64);
  rerender(<Avatar user={{ ...user, avatar: "https://example.test/new.png" }} />);
  rerender(<Avatar user={user} />);
  expect(container.querySelector("img")).toHaveAttribute("src", user.avatar);
});
