import { render, screen } from "@testing-library/react";
import { SlideOverForm } from "../src/overlay/SlideOver";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {}, back: () => {} }) }));

function form(error: string | null) {
  return (
    <SlideOverForm open onClose={() => {}} title="New thing" formId="f" onSubmit={(e) => e.preventDefault()} error={error}>
      <p>field</p>
    </SlideOverForm>
  );
}

it("shows the form's error in the footer beside Save, where a long form cannot hide it", () => {
  render(form("Your plan allows 40 projects."));
  const alert = screen.getByRole("alert");
  expect(alert.textContent).toContain("40 projects");
  expect(alert.closest("footer")).not.toBeNull();
  expect(alert.closest("form")).toBeNull();
});

it("shows nothing when there is no error", () => {
  render(form(null));
  expect(screen.queryByRole("alert")).toBeNull();
});
