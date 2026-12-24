import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Combobox } from "../src/combobox/Combobox";
import { MultiCombobox } from "../src/combobox/MultiCombobox";

const options = [
  { value: "in", label: "India" },
  { value: "uk", label: "United Kingdom", search: "britain" },
  { value: "us", label: "United States" },
];

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

it("filters by label and hidden search words, and Enter picks the match, not the clear row", async () => {
  const onChange = vi.fn();
  render(<Combobox aria-label="Country" options={options} value="" onChange={onChange} emptyLabel="Any country" />);
  const box = screen.getByRole("combobox");
  await userEvent.click(box);
  await userEvent.type(box, "brit");
  expect(screen.getAllByRole("option")).toHaveLength(1);
  await userEvent.keyboard("{Enter}");
  expect(onChange).toHaveBeenCalledWith("uk");
});

it("posts through a hidden input when uncontrolled", async () => {
  const { container } = render(<Combobox name="country" options={options} defaultValue="in" aria-label="Country" />);
  expect((container.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe("in");
  expect(screen.getByRole("combobox")).toHaveValue("India");
});

it("has no clear row when required", async () => {
  render(<Combobox required options={options} value="" onChange={() => {}} aria-label="Country" />);
  await userEvent.click(screen.getByRole("combobox"));
  expect(screen.getAllByRole("option")).toHaveLength(3);
});

it("Escape closes the list and does not reach a panel around it", async () => {
  const outer = vi.fn();
  render(
    <div onKeyDown={(e) => e.key === "Escape" && outer()}>
      <Combobox options={options} value="" onChange={() => {}} aria-label="Country" />
    </div>,
  );
  await userEvent.click(screen.getByRole("combobox"));
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("listbox")).toBeNull();
  // Stopped at the field, so a SlideOver listening on window does not close too.
  expect(outer).not.toHaveBeenCalled();
});

it("MultiCombobox toggles values and stays open", async () => {
  const onChange = vi.fn();
  render(<MultiCombobox options={options} value={["in"]} onChange={onChange} aria-label="Countries" />);
  await userEvent.click(screen.getByRole("combobox"));
  await userEvent.click(screen.getByText("United States"));
  expect(onChange).toHaveBeenCalledWith(["in", "us"]);
  expect(screen.getByRole("listbox")).toBeInTheDocument();
});

describe("on a phone the list is a bottom sheet, like the date picker", () => {
  const was = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = ((q: string) => ({ matches: q.includes("max-width") })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    window.matchMedia = was;
  });

  it("opens a dialog with its own search box, and the closed field does not raise the keyboard", async () => {
    render(<Combobox label="Country" options={options} value="" onChange={() => {}} />);
    const box = screen.getByRole("combobox", { name: "Country" });
    expect(box).toHaveAttribute("readonly");
    await userEvent.click(box);
    const sheet = screen.getByRole("dialog", { name: "Country" });
    expect(sheet).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(4);
    await userEvent.type(screen.getByRole("searchbox", { name: "Search" }), "brit");
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("a box labelled from outside (a form field's own label) titles the sheet with that label, without the star", async () => {
    render(
      <div>
        <label htmlFor="f-type">
          Type<span> *</span>
        </label>
        <Combobox id="f-type" options={options} value="in" onChange={() => {}} required />
        <label htmlFor="f-land">Countries</label>
        <MultiCombobox id="f-land" options={options} value={[]} onChange={() => {}} />
      </div>,
    );
    await userEvent.click(document.getElementById("f-type")!);
    expect(screen.getByRole("dialog", { name: "Type" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await userEvent.click(document.getElementById("f-land")!);
    expect(screen.getByRole("dialog", { name: "Countries" })).toBeInTheDocument();
  });

  it("picking a row closes the sheet and reports the value", async () => {
    const onChange = vi.fn();
    render(<Combobox label="Country" options={options} value="" onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "India" }));
    expect(onChange).toHaveBeenCalledWith("in");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("the Close button and Escape close it without a pick", async () => {
    const onChange = vi.fn();
    render(<Combobox label="Country" options={options} value="" onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("the many-choice list is a sheet too, stays open while ticking, and Done closes it", async () => {
    const onChange = vi.fn();
    render(<MultiCombobox label="Countries" options={options} value={[]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("dialog", { name: "Countries" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("option", { name: "India" }));
    expect(onChange).toHaveBeenCalledWith(["in"]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

it("on a wide screen the list stays a popover, not a dialog", async () => {
  render(<Combobox label="Country" options={options} value="" onChange={() => {}} />);
  await userEvent.click(screen.getByRole("combobox"));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("listbox")).toBeInTheDocument();
});
