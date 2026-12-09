import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST as postContact } from "@/app/api/v1/contact/route";
import { validateContactInput } from "@/lib/contact";
import { getDb } from "@/lib/db";

describe("validateContactInput", () => {
  const base = {
    name: "Zara Test",
    email: "Zara@Example.com",
    subject: "PDF merge question",
    message: "Hello, I had a question about merging two PDF files.",
    website: "",
    formStartedAt: 1000,
  };

  it("accepts and normalizes valid submissions", () => {
    const res = validateContactInput(base, 5000);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.name).toBe("Zara Test");
      expect(res.data.email).toBe("zara@example.com");
      expect(res.data.subject).toBe("PDF merge question");
    }
  });

  it("rejects honeypot spam", () => {
    const res = validateContactInput({ ...base, website: "https://spam.example" }, 5000);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("spam_detected");
  });

  it("rejects instant bot submissions", () => {
    const res = validateContactInput({ ...base, formStartedAt: 4500 }, 5000);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("spam_detected");
  });

  it("rejects invalid emails and short messages", () => {
    const badEmail = validateContactInput({ ...base, email: "not-an-email" }, 5000);
    expect(badEmail.ok).toBe(false);
    if (!badEmail.ok) expect(badEmail.field).toBe("email");

    const shortMsg = validateContactInput({ ...base, message: "hi" }, 5000);
    expect(shortMsg.ok).toBe(false);
    if (!shortMsg.ok) expect(shortMsg.field).toBe("message");
  });

  it("rejects messages with excessive links", () => {
    const res = validateContactInput(
      {
        ...base,
        message: "Check https://a.com https://b.com https://c.com https://d.com https://e.com https://f.com",
      },
      5000,
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("spam_detected");
  });
});

describe("POST /api/v1/contact route", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bestconvert-contact-test-"));
  const dbPath = path.join(tmpDir, "test.db");
  const prevDbUrl = process.env.DATABASE_URL;
  const smtpKeys = [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_SECURE",
    "SMTP_USER",
    "SMTP_PASS",
    "CONTACT_FROM_EMAIL",
    "CONTACT_TO_EMAIL",
  ] as const;
  const savedSmtp: Partial<Record<(typeof smtpKeys)[number], string>> = {};

  beforeAll(async () => {
    process.env.DATABASE_URL = `file:${dbPath}`;
    for (const k of smtpKeys) {
      if (process.env[k] !== undefined) savedSmtp[k] = process.env[k];
      delete process.env[k];
    }
    (globalThis as { convarterDb?: unknown }).convarterDb = undefined;
    const db = await getDb();
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "ContactMessage" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "subject" TEXT NOT NULL,
        "message" TEXT NOT NULL,
        "ipHash" TEXT,
        "status" TEXT NOT NULL DEFAULT 'new',
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });

  afterAll(async () => {
    const db = await getDb().catch(() => null);
    await db?.$disconnect().catch(() => undefined);
    (globalThis as { convarterDb?: unknown }).convarterDb = undefined;
    if (prevDbUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = prevDbUrl;
    for (const k of smtpKeys) {
      if (savedSmtp[k] !== undefined) process.env[k] = savedSmtp[k];
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function makeReq(payload: unknown, ip = "203.0.113.42"): Request {
    return new Request("https://bestconvert.site/api/v1/contact", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": ip,
      },
      body: JSON.stringify(payload),
    });
  }

  it("stores valid submissions in SQLite with a SHA-256 ipHash, returns Reference ID, and handles unconfigured SMTP gracefully", async () => {
    const res = await postContact(
      makeReq(
        {
          name: "Md Visitor",
          email: "visitor@example.com",
          subject: "Split PDF question",
          message: "Does Split PDF enforce a 150 extracted page limit?",
          website: "",
          formStartedAt: Date.now() - 5000,
        },
        "198.51.100.10",
      ),
    );
    expect(res.status).toBe(201);
    const json = (await res.json()) as { ok: boolean; id: string; emailed: boolean };
    expect(json.ok).toBe(true);
    expect(json.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(json.emailed).toBe(false);

    const db = await getDb();
    const stored = await db.contactMessage.findUnique({ where: { id: json.id } });
    expect(stored).not.toBeNull();
    expect(stored?.email).toBe("visitor@example.com");
    expect(stored?.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(stored?.ipHash).not.toContain("198.51.100.10");
  });

  it("enforces rate limiting after 5 submissions within 15 minutes per IP hash", async () => {
    const ip = "198.51.100.99";
    for (let i = 0; i < 5; i++) {
      const r = await postContact(
        makeReq(
          {
            name: "Rate Tester",
            email: "rate@example.com",
            subject: `Test message ${i}`,
            message: "Checking the 5 per 15 minutes contact form rate limit.",
          },
          ip,
        ),
      );
      expect(r.status).toBe(201);
    }
    const blocked = await postContact(
      makeReq(
        {
          name: "Rate Tester",
          email: "rate@example.com",
          subject: "Sixth message",
          message: "This sixth request within 15 minutes must be rate-limited.",
        },
        ip,
      ),
    );
    expect(blocked.status).toBe(429);

    // Spoofing random leftmost X-Forwarded-For headers behind Cloudflare + Nginx cannot bypass the 429 limit
    const spoofAttempt = new Request("https://bestconvert.site/api/v1/contact", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "cf-connecting-ip": ip,
        "x-forwarded-for": `45.33.22.${Math.floor(Math.random() * 200) + 1}, ${ip}, 172.64.100.12`,
        "x-real-ip": "172.64.100.12",
      },
      body: JSON.stringify({
        name: "Rate Tester",
        email: "rate@example.com",
        subject: "Spoofed XFF bypass attempt",
        message: "Attempting to bypass contact rate limit via leftmost X-Forwarded-For spoofing.",
      }),
    });
    const spoofBlocked = await postContact(spoofAttempt);
    expect(spoofBlocked.status).toBe(429);
  });
});
