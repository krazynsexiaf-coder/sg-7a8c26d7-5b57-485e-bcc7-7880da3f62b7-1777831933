import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import Link from "next/link";
import { Camera, Sparkles, Clock, DollarSign, Wrench, CheckCircle, Users } from "lucide-react";

export default function Home() {
  const howItWorksData = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": "How to Use ChooSolv for DIY Tasks",
    "description": "Learn how to get AI-generated repair guides in 3 simple steps",
    "step": [
      {
        "@type": "HowToStep",
        "position": 1,
        "name": "Snap a Photo",
        "text": "Take a picture of what needs to be done - a broken faucet, unpainted wall, or any task"
      },
      {
        "@type": "HowToStep",
        "position": 2,
        "name": "Add Details",
        "text": "Describe the task in text or record a voice note for more context"
      },
      {
        "@type": "HowToStep",
        "position": 3,
        "name": "Get Your Guide",
        "text": "Receive a complete AI-generated guide with materials, costs, and step-by-step instructions"
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <SEO />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howItWorksData) }}
      />
      
      <Navigation />
      
      {/* Hero Section */}
      <section className="container py-20 text-center space-y-8">
        <h1 className="font-heading text-5xl md:text-6xl font-bold max-w-4xl mx-auto">
          AI-Powered Task Guides for Every DIY Project
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Snap a photo, get instant step-by-step instructions, materials lists with costs, and professional quotes. ChooSolv makes any home repair or improvement project simple.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              <Sparkles className="h-5 w-5" />
              Get Started Free
            </Button>
          </Link>
          <Link href="/pricing">
            <Button size="lg" variant="outline">
              View Pricing
            </Button>
          </Link>
        </div>
      </section>

      {/* Feature Cards */}
      <div className="grid md:grid-cols-3 gap-6 mt-16">
        <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Camera className="h-6 w-6 text-primary" />
          </div>
          <h3 className="font-heading text-xl font-semibold">Capture Your Task</h3>
          <p className="text-muted-foreground">
            Take a photo, add a description, or record audio notes about what needs to be done.
          </p>
        </Card>

        <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
          <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-secondary" />
          </div>
          <h3 className="font-heading text-xl font-semibold">AI Analysis</h3>
          <p className="text-muted-foreground">
            Our AI analyzes your task and generates a detailed step-by-step guide with materials and costs.
          </p>
        </Card>

        <Card className="p-6 space-y-4 hover:shadow-lg transition-shadow">
          <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
            <Clock className="h-6 w-6 text-accent" />
          </div>
          <h3 className="font-heading text-xl font-semibold">Get It Done</h3>
          <p className="text-muted-foreground">
            Follow the guide yourself or hire a professional. We show you both options with time and cost estimates.
          </p>
        </Card>
      </div>

      {/* Benefits Section */}
      <section className="container py-20">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="font-heading text-4xl font-bold">Perfect For Everyone</h2>
            <p className="text-xl text-muted-foreground">
              Whether you're a DIY enthusiast, business owner, or professional contractor
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4 text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-heading text-xl font-semibold">DIY Homeowners</h3>
              <p className="text-muted-foreground">
                Save money by doing it yourself with expert guidance and material lists
              </p>
            </div>

            <div className="space-y-4 text-center">
              <div className="h-16 w-16 rounded-full bg-secondary/10 flex items-center justify-center mx-auto">
                <Users className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="font-heading text-xl font-semibold">Business Owners</h3>
              <p className="text-muted-foreground">
                Manage maintenance workflows and schedule tasks efficiently
              </p>
            </div>

            <div className="space-y-4 text-center">
              <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                <Sparkles className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-heading text-xl font-semibold">Professionals</h3>
              <p className="text-muted-foreground">
                Get listed in our marketplace and receive qualified leads
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <Card className="p-12 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <h2 className="font-heading text-4xl font-bold">Ready to Get Started?</h2>
            <p className="text-xl text-muted-foreground">
              Join thousands of users who are saving time and money with ChooSolv
            </p>
            <Link href="/signup">
              <Button size="lg" className="text-lg">
                Create Free Account
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}