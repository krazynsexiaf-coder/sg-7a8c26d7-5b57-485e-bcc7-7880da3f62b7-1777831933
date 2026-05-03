import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { tierService } from "@/services/tierService";
import { CheckCircle, Sparkles } from "lucide-react";
import Head from "next/head";

export default function PaymentSuccess() {
  const router = useRouter();
  const { tier, user_id } = router.query;
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    if (tier && user_id) {
      upgradeTier();
    }
  }, [tier, user_id]);

  const upgradeTier = async () => {
    try {
      // Map tier to actual tier_level
      const tierMap: Record<string, string> = {
        diy_pro: "diy_pro",
        diy_pro_onetime: "diy_pro",
        business_owner: "business_owner",
        professional_marketplace: "professional_marketplace"
      };

      const tierLevel = tierMap[tier as string];
      if (tierLevel) {
        await tierService.updateUserTier(user_id as string, tierLevel);
      }
    } catch (error) {
      console.error("Error upgrading tier:", error);
    } finally {
      setProcessing(false);
    }
  };

  const getTierName = () => {
    const names: Record<string, string> = {
      diy_pro: "DIY Pro",
      diy_pro_onetime: "DIY Pro",
      business_owner: "Business Owner",
      professional_marketplace: "Professional Marketplace"
    };
    return names[tier as string] || "Premium";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Head>
        <title>Payment Success | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navigation />

      <div className="container py-20">
        <Card className="max-w-2xl mx-auto p-12 text-center space-y-6">
          {processing ? (
            <>
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto animate-pulse">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h1 className="font-heading text-3xl font-bold">
                Processing Your Upgrade...
              </h1>
              <p className="text-muted-foreground">
                Please wait while we activate your subscription
              </p>
            </>
          ) : (
            <>
              <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="space-y-2">
                <h1 className="font-heading text-3xl font-bold">
                  Welcome to {getTierName()}!
                </h1>
                <p className="text-lg text-muted-foreground">
                  Your payment was successful and your account has been upgraded.
                </p>
              </div>

              <div className="bg-muted p-6 rounded-lg space-y-3">
                <h2 className="font-semibold">What's Next?</h2>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>✅ Full materials lists with costs and sourcing</li>
                  <li>✅ Professional service quotes</li>
                  <li>✅ Unlimited AI-generated task guides</li>
                  {(tier === 'business_owner' || tier === 'professional_marketplace') && (
                    <>
                      <li>✅ Business maintenance workflow center</li>
                      <li>✅ Team management features</li>
                    </>
                  )}
                  {tier === 'professional_marketplace' && (
                    <li>✅ Professional marketplace listing</li>
                  )}
                </ul>
              </div>

              <div className="flex gap-3 justify-center pt-4">
                <Link href="/dashboard">
                  <Button size="lg">
                    Go to Dashboard
                  </Button>
                </Link>
                <Link href="/new-task">
                  <Button size="lg" variant="outline">
                    Create Your First Task
                  </Button>
                </Link>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}