import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { tier, userId } = req.body;

  if (!tier || !userId) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Price mapping (in cents)
  const priceMap: Record<string, number> = {
    diy_pro_onetime: 999,      // $9.99 one-time
    diy_pro: 299,              // $2.99/week
    business_owner: 999,       // $9.99/week
    professional_marketplace: 2499  // $24.99/week
  };

  const price = priceMap[tier];
  if (!price) {
    return res.status(400).json({ error: "Invalid tier" });
  }

  const isOneTime = tier === "diy_pro_onetime";
  const mode = isOneTime ? "payment" : "subscription";

  // For demo purposes - in production, you'd use actual Stripe API
  // This returns a mock checkout URL that simulates Stripe
  const mockCheckoutUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://www.choosolv.com"}/payment-success?tier=${tier}&user_id=${userId}`;

  res.status(200).json({ 
    url: mockCheckoutUrl,
    message: "Stripe integration requires API keys. Add STRIPE_SECRET_KEY to environment variables to enable real payments."
  });
}