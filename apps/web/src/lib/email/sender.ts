export interface EmailSender {
  sendWaitlistConfirmation(recipient: string): Promise<void>;
}

export class ConsoleEmailSender implements EmailSender {
  async sendWaitlistConfirmation(): Promise<void> {
    console.info("Development email adapter accepted a waitlist confirmation.");
  }
}

export class ResendEmailSender implements EmailSender {
  constructor(private readonly apiKey: string, private readonly sender: string) {}

  async sendWaitlistConfirmation(recipient: string): Promise<void> {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: this.sender,
        to: [recipient],
        subject: "You’re on the Scanfiti waitlist",
        text: "Thanks for your interest in Scanfiti. We’ll share an update when we have more to tell you.",
      }),
    });
    if (!response.ok) throw new Error("Confirmation email provider returned an error.");
  }
}

export function getEmailSender(): EmailSender {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.RESEND_FROM;
  return apiKey && sender ? new ResendEmailSender(apiKey, sender) : new ConsoleEmailSender();
}
