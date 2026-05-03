import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { authService } from "@/services/authService";
import { useState } from "react";

export default function Pricing() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpgrade = async (tier: string) => {
    setLoading(tier);

    try {
      const session = await authService.getCurrentSession();
      if (!session) {
        window.location.href = "/login?redirect=/pricing";
        return;
      }

      // Call API to create Stripe checkout session
      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier,
          userId: session.user.id
        })
      });

      const data = await response.json();
      
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.message || "Payment processing not configured");
      }
    } catch (error) {
      console.error("Error creating checkout:", error);
      alert("Failed to start checkout. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  const pricingData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "ChooSolv DIY Pro",
    "description": "AI-powered DIY task guides with complete materials lists and professional quotes",
    "offers": [
      {
        "@type": "Offer",
        "name": "Free Plan",
        "price": "0",
        "priceCurrency": "USD",
        "priceValidUntil": "2027-12-31",
        "availability": "https://schema.org/InStock"
      },
      {
        "@type": "Offer",
        "name": "DIY Pro",
        "price": "2.99",
        "priceCurrency": "USD",
        "billingIncrement": "week",
        "priceValidUntil": "2027-12-31",
        "availability": "https://schema.org/InStock"
      },
      {
        "@type": "Offer",
        "name": "Business Owner",
        "price": "9.99",
        "priceCurrency": "USD",
        "billingIncrement": "week",
        "priceValidUntil": "2027-12-31",
        "availability": "https://schema.org/InStock"
      },
      {
        "@type": "Offer",
        "name": "Professional Marketplace",
        "price": "24.99",
        "priceCurrency": "USD",
        "billingIncrement": "week",
        "priceValidUntil": "2027-12-31",
        "availability": "https://schema.org/InStock"
      }
    ]
  };

  const tiers = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "Perfect for trying out ChooSolv",
      features: [
        "Photo & audio task capture",
        "AI-generated guides (first 3 steps)",
        "Basic materials list (first 3-4 items)",
        "Limited to 3 tasks/month"
      ],
      cta: "Get Started",
      href: "/signup",
      popular: false,
      tier: "free"
    },
    {
      name: "DIY Pro",
      price: "$2.99",
      period: "per week",
      description: "For serious DIY enthusiasts",
      features: [
        "Everything in Free",
        "Complete step-by-step guides",
        "Full materials lists with costs & sourcing",
        "Time estimates",
        "Professional service quotes",
        "Up to 10 tasks/month",
        "PDF export"
      ],
      cta: "Upgrade to Pro",
      popular: true,
      tier: "diy_pro",
      oneTimePrice: "$9.99 one-time"
    },
    {
      name: "Business Owner",
      price: "$9.99",
      period: "per week",
      description: "For landlords & businesses",
      features: [
        "Everything in DIY Pro",
        "Maintenance workflow center",
        "Calendar scheduling",
        "Team management (up to 3 members)",
        "Unlimited tasks",
        "Priority support"
      ],
      cta: "Upgrade to Business",
      popular: false,
      tier: "business_owner"
    },
    {
      name: "Professional Marketplace",
      price: "$24.99",
      period: "per week",
      description: "For contractors & service providers",
      features: [
        "Everything in Business Owner",
        "Professional listing on marketplace",
        "Featured placement",
        "Lead generation & analytics",
        "Verified badge",
        "Unlimited team members",
        "Priority placement in search"
      ],
      cta: "Upgrade to Professional",
      popular: false,
      tier: "professional_marketplace"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <SEO 
        title="Pricing - Choose Your ChooSolv Plan"
        description="Flexible pricing for DIY enthusiasts, homeowners, landlords, and professional contractors. Start free or upgrade to unlock complete materials lists, professional quotes, and business features."
        url="https://www.choosolv.com/pricing"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingData) }}
      />
      
      <Navigation />

      <section className="container py-20">
        <div className="text-center mb-16 space-y-4">
          <h1 className="font-heading text-5xl font-bold">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Start free and upgrade anytime. All plans include AI-powered task guides.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {tiers.map((tier) => (
            <Card 
              key={tier.name}
              className={`p-8 relative ${tier.popular ? 'border-primary border-2 shadow-lg' : ''}`}
            >
              {tier.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gap-1">
                  <Sparkles className="h-3 w-3" />
                  Most Popular
                </Badge>
              )}
              
              <div className="space-y-4 mb-6">
                <h3 className="font-heading text-2xl font-bold">{tier.name}</h3>
                <div>
                  <span className="text-4xl font-bold">{tier.price}</span>
                  <span className="text-muted-foreground ml-2">{tier.period}</span>
                  {tier.oneTimePrice && (
                    <p className="text-sm text-muted-foreground mt-1">
                      or {tier.oneTimePrice}
                    </p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{tier.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {tier.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {tier.tier === "free" ? (
                <Link href={tier.href!}>
                  <Button 
                    className="w-full" 
                    variant={tier.popular ? "default" : "outline"}
                  >
                    {tier.cta}
                  </Button>
                </Link>
              ) : (
                <Button 
                  className="w-full"
                  variant={tier.popular ? "default" : "outline"}
                  onClick={() => handleUpgrade(tier.tier)}
                  disabled={loading === tier.tier}
                >
                  {loading === tier.tier ? "Processing..." : tier.cta}
                </Button>
              )}
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="font-heading text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
              <p className="text-sm text-muted-foreground">
                Yes! All subscriptions are billed weekly and you can cancel at any time. You'll keep access until the end of your current billing period.
              </p>
            </Card>
            
            <Card className="p-6">
              <h3 className="font-semibold mb-2">What's the difference between weekly and one-time pricing?</h3>
              <p className="text-sm text-muted-foreground">
                DIY Pro offers both options: $2.99/week recurring, or $9.99 one-time payment for lifetime access. Choose what works best for you!
              </p>
            </Card>
            
            <Card className="p-6">
              <h3 className="font-semibold mb-2">Do you offer refunds?</h3>
              <p className="text-sm text-muted-foreground">
                We offer a 7-day money-back guarantee. If you're not satisfied with your upgrade, contact us within 7 days for a full refund.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}