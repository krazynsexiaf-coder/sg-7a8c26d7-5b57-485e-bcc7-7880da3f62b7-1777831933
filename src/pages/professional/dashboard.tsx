import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { authService } from "@/services/authService";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, Star, DollarSign, Users, TrendingUp, Settings } from "lucide-react";
import Head from "next/head";

interface ProfessionalProfile {
  id: string;
  business_name: string;
  description: string;
  service_types: string[];
  location: string;
  hourly_rate: number;
  rating: number;
  total_reviews: number;
  verified: boolean;
  featured: boolean;
}

export default function ProfessionalDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const session = await authService.getCurrentSession();

    if (!session) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("professionals")
      .select("*")
      .eq("user_id", session.user.id)
      .single();

    if (error) {
      console.error("Error loading profile:", error);
      if (error.code === 'PGRST116') {
        // No profile exists, redirect to signup
        router.push("/professional/signup");
      }
    } else {
      setProfile(data as unknown as ProfessionalProfile);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-muted">
        <Navigation />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Head>
        <title>Professional Dashboard | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navigation />

      <div className="container py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">
              Professional Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage your profile and track your leads
            </p>
          </div>
          <Link href={`/professional/${profile.id}`}>
            <Button variant="outline">View Public Profile</Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Star className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Rating</p>
                <p className="text-2xl font-bold">{profile.rating.toFixed(1)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reviews</p>
                <p className="text-2xl font-bold">{profile.total_reviews}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Hourly Rate</p>
                <p className="text-2xl font-bold">${profile.hourly_rate}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Leads (30d)</p>
                <p className="text-2xl font-bold">0</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Profile Card */}
        <Card className="p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="font-heading text-2xl font-bold">{profile.business_name}</h2>
                {profile.verified && (
                  <Badge variant="secondary">Verified</Badge>
                )}
                {profile.featured && (
                  <Badge>Featured</Badge>
                )}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {profile.location}
              </div>
            </div>
            <Button variant="outline" className="gap-2">
              <Settings className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>

          <p className="text-muted-foreground mb-6">
            {profile.description || "No description provided"}
          </p>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Services Offered</h3>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(profile.service_types) && profile.service_types.map((service) => (
                  <Badge key={service} variant="outline">
                    {service}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Upgrade CTA */}
        <Card className="p-8 bg-gradient-to-r from-primary/10 to-secondary/10">
          <div className="text-center space-y-4">
            <h3 className="font-heading text-2xl font-bold">
              Get More Leads with Featured Placement
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Upgrade to the Professional Marketplace tier ($24.99/week) to get featured placement, verified badge, and priority in search results.
            </p>
            <Link href="/pricing">
              <Button size="lg">Upgrade to Professional</Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}