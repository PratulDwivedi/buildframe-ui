import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Board } from "../src/board/Board";

const board = (
  <Board
    label="Work"
    columns={[{ id: "a", title: "To do" }]}
    items={[{ id: "1", columnId: "a" }]}
    renderCard={() => "One"}
    cardName={() => "One"}
    onMove={() => {}}
  />
);

describe("Board on the server", () => {
  it("draws the same html every time, so the browser's first draw matches it", () => {
    expect(renderToString(board)).toBe(renderToString(board));
  });
});
