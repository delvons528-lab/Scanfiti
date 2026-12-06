import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WaitlistForm } from "@/components/waitlist/WaitlistForm";

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^Your name/), "Amina Mwangi");
  await user.type(screen.getByLabelText(/^Email address/), "amina@example.com");
  await user.click(screen.getByLabelText(/I agree to be contacted/));
}

afterEach(() => vi.unstubAllGlobals());

describe("WaitlistForm", () => {
  it("shows field validation errors", async () => {
    const user = userEvent.setup();
    render(<WaitlistForm />);
    await user.click(screen.getByRole("button", { name: /join the waitlist/i }));
    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Please agree before joining the waitlist.")).toBeInTheDocument();
  });

  it("submits valid details and shows success feedback", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    render(<WaitlistForm />);
    await fillRequiredFields(user);
    await user.click(screen.getByRole("button", { name: /join the waitlist/i }));
    expect(await screen.findByText("Thanks — you’re on the list. Look out for an update from Scanfiti.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("shows the error state when the API fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    render(<WaitlistForm />);
    await fillRequiredFields(user);
    await user.click(screen.getByRole("button", { name: /join the waitlist/i }));
    expect(await screen.findByText("We couldn’t submit your details just now. Please try again in a moment.")).toBeInTheDocument();
  });

  it("includes the hidden honeypot field in the submitted payload", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    render(<WaitlistForm />);
    await fillRequiredFields(user);
    fireEvent.change(screen.getByLabelText("Leave this field empty"), { target: { value: "bot-filled-this" } });
    await user.click(screen.getByRole("button", { name: /join the waitlist/i }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(request?.body).toContain('"website":"bot-filled-this"');
  });
});
