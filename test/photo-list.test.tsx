import * as React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PhotoList, type PhotoItem } from "../src/files/PhotoList";

afterEach(cleanup);

const two = [
  { url: "https://cdn.example/a.webp", caption: "Front" },
  { url: "https://cdn.example/b.webp", caption: "" },
];

function Harness({ onChange = () => {}, ...rest }: Partial<React.ComponentProps<typeof PhotoList>>) {
  const [items, setItems] = React.useState<PhotoItem[]>(two);
  return (
    <PhotoList
      upload={async () => "https://cdn.example/new.webp"}
      canWrite
      {...rest}
      items={items}
      onChange={(next) => {
        setItems(next);
        onChange(next);
      }}
    />
  );
}
const file = (name: string) => new File(["x"], name, { type: "image/png" });
const picker = () => screen.getByLabelText("Add photos", { selector: "input" });

describe("PhotoList", () => {
  it("moves and removes", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await userEvent.click(screen.getAllByRole("button", { name: "Move down" })[0]!);
    expect(onChange.mock.lastCall![0].map((p: PhotoItem) => p.url)).toEqual([two[1]!.url, two[0]!.url]);
    await userEvent.click(screen.getAllByRole("button", { name: "Remove photo" })[0]!);
    expect(onChange.mock.lastCall![0]).toEqual([two[0]]);
  });

  it("adds what the product's upload answers, up to the limit", async () => {
    const upload = vi.fn(async (f: File) => `https://cdn.example/${f.name}`);
    const onChange = vi.fn();
    render(<Harness upload={upload} max={3} onChange={onChange} />);
    await userEvent.upload(picker(), [file("c.png"), file("d.png")]);
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange.mock.lastCall![0]).toHaveLength(3);
    expect(upload).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Only 1 more photo fits (the most is 3).")).toBeTruthy();
  });

  it("shows why an upload failed and keeps the list", async () => {
    const onChange = vi.fn();
    render(<Harness upload={async () => { throw new Error("Too large"); }} onChange={onChange} />);
    await userEvent.upload(picker(), file("c.png"));
    expect(await screen.findByText("Too large")).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("offers nothing to a reader", () => {
    render(<Harness canWrite={false} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
