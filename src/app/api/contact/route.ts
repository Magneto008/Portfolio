import { NextRequest, NextResponse } from "next/server";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      message?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { ok: false, error: "Please enter your name (2–100 characters)." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_RE.test(email) || email.length > 160) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!message || message.length < 10 || message.length > 2000) {
      return NextResponse.json(
        { ok: false, error: "Please enter a message (10–2000 characters)." },
        { status: 400 }
      );
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    const mailtoUrl = `mailto:${PORTFOLIO_DATA.profile.email}?subject=${subject}&body=${mailBody}`;

    return NextResponse.json(
      {
        ok: true,
        message: "Inquiry validated! Opening your mail client or use the direct email link.",
        mailtoUrl
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }
}
