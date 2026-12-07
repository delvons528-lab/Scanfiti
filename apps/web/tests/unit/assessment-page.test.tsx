import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import AssessmentPage from "@/app/(marketing)/assess/page";

afterEach(() => vi.unstubAllEnvs());

describe("/assess feature gate", () => {
  it("shows the waitlist page when the public flag is unset", async () => {
    vi.stubEnv("ASSESSMENT_PUBLIC", undefined);
    render(await AssessmentPage());

    expect(screen.getByRole("heading", { name: "The assessment pathways are ready for clinical review." })).toBeInTheDocument();
    const waitlistLinks = screen.getAllByRole("link", { name: "Join the waitlist" });
    expect(waitlistLinks).toHaveLength(2);
    expect(waitlistLinks.every((link) => link.getAttribute("href") === "/#waitlist")).toBe(true);
  });
});
