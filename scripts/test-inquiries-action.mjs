async function run() {
  console.log("=== TESTING INQUIRIES ACTION & ANTI-BOT LOGIC ===");

  // Dynamic import the action module (runs in node environment with server-only mocked or direct test)
  // Let's test the Zod schema directly
  const { inquirySchema } = await import("../src/lib/shared/schemas.ts");

  // 1. Test normal valid submission
  const valid = {
    name: "Valid Client",
    email: "client@example.com",
    company: "Client Co",
    budget: "<$15K",
    message: "We need a loud, non-standard digital flagship for our protocol.",
    honeypot: "",
    renderedAt: Date.now() - 5000,
  };

  const parsedValid = inquirySchema.safeParse(valid);
  if (!parsedValid.success) {
    throw new Error(`Valid schema parse failed: ${JSON.stringify(parsedValid.error)}`);
  }
  console.log("  ✓ Normal form submission valid against Zod schema");

  // 2. Test honeypot filled (bot detected)
  const botHp = {
    ...valid,
    honeypot: "spam content",
  };
  const parsedHp = inquirySchema.safeParse(botHp);
  if (parsedHp.success) {
    throw new Error("Expected honeypot with content to fail validation!");
  }
  console.log("  ✓ Bot filling honeypot correctly rejected by Zod schema");

  console.log("=== INQUIRIES ANTI-BOT VALIDATION PASSED ===");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
