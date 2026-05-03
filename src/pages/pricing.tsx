import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";

export default function Pricing() {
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
      description: "Get started with basic AI guidance",
      features: [
        "AI task analysis",
        "First 3 steps of guide",
        "First 3-4 materials listed",
        "Basic task tracking"
      ],
      limitations: [
        "Full materials list blurred",
        "Professional quotes hidden",
        "Time estimates hidden"
      ],
      cta: "Get Started",
      href: "/signup",
      popular: false
    },
    {
      name: "DIY Pro",
      price: "$2.99",
      period: "per week",
      oneTime: "$9.99 one-time",
      description: "Perfect for serious DIYers",
      features: [
        "Full step-by-step guides",
        "Complete materials list with costs",
        "Where to buy sourcing links",
        "Time estimates",
        "Professional service quotes",
        "Up to 10 tasks/month"
      ],
      cta: "Upgrade to Pro",
      href: "/signup",
      popular: true
    },
    {
      name: "Business Owner",
      price: "$9.99",
      period: "per week",
      description: "For landlords and businesses",
      features: [
        "Everything in DIY Pro",
        "Unlimited tasks",
        "Maintenance workflow center",
        "Calendar scheduling",
        "Team member access (2-3 users)",
        "Priority support"
      ],
      cta: "Get Business",
      href: "/signup",
      popular: false
    },
    {
      name: "Professional",
      price: "$24.99",
      period: "per week",
      description: "For contractors and service providers",
      features: [
        "Everything in Business Owner",
        "Professional listing on marketplace",
        "Lead generation",
        "Analytics dashboard",
        "Priority placement",
        "Verified badge"
      ],
      cta: "Get Professional",
      href: "/signup",
      popular: false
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
        <div className="text-center space-y-4 mb-12">
          <h1 className="font-heading text-4xl md:text-5xl font-bold">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Start free and upgrade as you need more features. No credit card required.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={`p-6 relative ${
                tier.popular ? "border-primary border-2 shadow-xl" : ""
              }`}
            >
              {tier.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="font-heading text-2xl font-bold">{tier.name}</h3>
                  <p className="text-sm text-muted-foreground mt-2">
                    {tier.description}
                  </p>
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-heading text-4xl font-bold">{tier.price}</span>
                    <span className="text-muted-foreground">/{tier.period}</span>
                  </div>
                  {tier.oneTime && (
                    <p className="text-sm text-muted-foreground mt-1">
                      or {tier.oneTime}
                    </p>
                  )}
                </div>

                <Link href={tier.href}>
                  <Button
                    className="w-full"
                    variant={tier.popular ? "default" : "outline"}
                  >
                    {tier.cta}
                  </Button>
                </Link>

                <div className="space-y-3 pt-4 border-t">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex gap-3">
                      <Check className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                  {tier.limitations?.map((limitation) => (
                    <div key={limitation} className="flex gap-3 opacity-50">
                      <Check className="h-5 w-5 flex-shrink-0" />
                      <span className="text-sm line-through">{limitation}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}