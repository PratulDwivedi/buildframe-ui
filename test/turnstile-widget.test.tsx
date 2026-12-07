import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TurnstileWidget } from "../src/site/TurnstileWidget";

afterEach(() => {
  vi.unstubAllEnvs();
  delete (window as { turnstile?: unknown }).turnstile;
});

describe("TurnstileWidget", () => {
  it("draws nothing without a site key", () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    const { container } = render(<TurnstileWidget onToken={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
  it("renders the check once the script is there, hands back the token, and clears it on expiry", () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    let opts: Record<string, (t?: string) => void> = {};
    const remove = vi.fn();
    (window as unknown as { turnstile: unknown }).turnstile = { render: (_el: HTMLElement, o: typeof opts) => { opts = o; return "w1"; }, reset: vi.fn(), remove };
    const onToken = vi.fn();
    const { container, unmount } = render(<TurnstileWidget onToken={onToken} />);
    expect(container.firstChild).not.toBeNull();
    opts.callback("tok");
    expect(onToken).toHaveBeenLastCalledWith("tok");
    opts["expired-callback"]();
    expect(onToken).toHaveBeenLastCalledWith(null);
    unmount();
    expect(remove).toHaveBeenCalledWith("w1");
  });
});
