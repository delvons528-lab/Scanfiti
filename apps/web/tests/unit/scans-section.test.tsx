import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ScansSection } from "@/components/marketing/ScansSection";

afterEach(() => {
  vi.unstubAllGlobals();
});

function setMobileViewport(matches: boolean): void {
  vi.stubGlobal("matchMedia", () => ({
    matches,
    media: "(max-width: 700px)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } satisfies MediaQueryList));
}

describe("ScansSection details", () => {
  it("toggles a details panel by click and hides it again when closed", async () => {
    const user = userEvent.setup();
    render(<ScansSection />);

    const toggle = screen.getByRole("button", { name: /X-ray/ });
    const panel = document.getElementById("scan-details-xray");

    expect(panel).not.toBeNull();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(panel).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("link", { name: "Start assessment" })).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Start assessment" })).toHaveAttribute("href", "/assess");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Start assessment" })).not.toBeInTheDocument();
  });

  it.each(["{Enter}", " "])("toggles by keyboard input %s", async (key) => {
    const user = userEvent.setup();
    render(<ScansSection />);

    const toggle = screen.getByRole("button", { name: /MRI/ });
    toggle.focus();
    await user.keyboard(key);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps only one scan open at a time on mobile", async () => {
    setMobileViewport(true);
    const user = userEvent.setup();
    render(<ScansSection />);

    const xrayToggle = screen.getByRole("button", { name: /X-ray/ });
    const mriToggle = screen.getByRole("button", { name: /MRI/ });
    await user.click(xrayToggle);
    await user.click(mriToggle);

    expect(xrayToggle).toHaveAttribute("aria-expanded", "false");
    expect(mriToggle).toHaveAttribute("aria-expanded", "true");
  });

  it("allows multiple scan details to stay open on desktop", async () => {
    const user = userEvent.setup();
    render(<ScansSection />);

    const xrayToggle = screen.getByRole("button", { name: /X-ray/ });
    const mriToggle = screen.getByRole("button", { name: /MRI/ });
    await user.click(xrayToggle);
    await user.click(mriToggle);

    expect(xrayToggle).toHaveAttribute("aria-expanded", "true");
    expect(mriToggle).toHaveAttribute("aria-expanded", "true");
  });
});
