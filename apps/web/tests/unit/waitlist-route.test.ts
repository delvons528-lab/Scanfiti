import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/waitlist/route";

describe("POST /api/waitlist", () => {
  it("silently accepts honeypot submissions without validating other fields", async () => {
    const request = new NextRequest("http://localhost/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": "honeypot-test-client" },
      body: JSON.stringify({ website: "spam", email: "invalid" }),
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
  });

  it("normalizes contact details and accepts a valid request", async () => {
    const request = new NextRequest("http://localhost/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": "valid-route-test-client" },
      body: JSON.stringify({
        name: "Amina Mwangi",
        email: " AMINA@example.com ",
        phone: "0712 345 678",
        role: "PATIENT",
        city: "Nairobi",
        consent: true,
        website: "",
        utmSource: "newsletter",
      }),
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ message: "Thanks — you're on the list." });
  });

  it("rejects malformed requests with a generic response", async () => {
    const request = new NextRequest("http://localhost/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": "invalid-route-test-client" },
      body: JSON.stringify({ email: "invalid" }),
    });
    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ message: "Please check the form and try again." });
  });
});
