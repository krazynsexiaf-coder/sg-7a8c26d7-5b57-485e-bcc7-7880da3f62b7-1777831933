import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { SEO } from "@/components/SEO";
import { authService } from "@/services/authService";
import { supabase } from "@/integrations/supabase/client";
import { Wrench } from "lucide-react";

export default function ProfessionalSignup() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    businessName: "",
    description: "",
    location: "",
    hourlyRate: "",
    serviceTypes: [] as string[],
  });

  const serviceOptions = [
    "Plumbing",
    "Electrical",
    "Painting",
    "Carpentry",
    "HVAC",
    "Roofing",
    "Landscaping",
    "General Handyman"
  ];

  const handleServiceToggle = (service: string) => {
    setFormData(prev => ({
      ...prev,
      serviceTypes: prev.serviceTypes.includes(service)
        ? prev.serviceTypes.filter(s => s !== service)
        : [...prev.serviceTypes, service]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Check authentication
    const session = await authService.getCurrentSession();
    if (!session) {
      router.push("/login?redirect=/professional/signup");
      return;
    }

    // Validate
    if (!formData.businessName || !formData.location || !formData.hourlyRate || formData.serviceTypes.length === 0) {
      setError("Please fill in all required fields");
      setLoading(false);
      return;
    }

    try {
      // Create professional profile
      const { error: createError } = await supabase
        .from("professionals")
        .insert({
          user_id: session.user.id,
          business_name: formData.businessName,
          description: formData.description,
          location: formData.location,
          hourly_rate: parseFloat(formData.hourlyRate),
          service_types: formData.serviceTypes,
          rating: 5.0,
          total_reviews: 0,
          verified: false,
          featured: false
        });

      if (createError) throw createError;

      // Redirect to professional dashboard
      router.push("/professional/dashboard");
    } catch (err: unknown) {
      console.error("Error creating professional profile:", err);
      setError(err instanceof Error ? err.message : "Failed to create profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <SEO
        title="List Your Business - Join ChooSolv Marketplace"
        description="Join ChooSolv's professional marketplace. Get qualified leads and grow your contracting business."
        url="https://www.choosolv.com/professional/signup"
      />

      <Navigation />

      <div className="container py-12 max-w-2xl">
        <Card className="p-8">
          <div className="text-center mb-8">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Wrench className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-heading text-3xl font-bold mb-2">
              List Your Business
            </h1>
            <p className="text-muted-foreground">
              Join ChooSolv and start receiving qualified leads from customers
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-destructive/10 text-destructive rounded-lg">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="businessName">Business Name *</Label>
              <Input
                id="businessName"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                placeholder="ABC Plumbing Services"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Tell customers about your business and experience..."
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="City, State"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hourlyRate">Hourly Rate (USD) *</Label>
              <Input
                id="hourlyRate"
                type="number"
                step="0.01"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                placeholder="75.00"
                required
              />
            </div>

            <div className="space-y-3">
              <Label>Services Offered *</Label>
              <div className="grid grid-cols-2 gap-3">
                {serviceOptions.map((service) => (
                  <div key={service} className="flex items-center space-x-2">
                    <Checkbox
                      id={service}
                      checked={formData.serviceTypes.includes(service)}
                      onCheckedChange={() => handleServiceToggle(service)}
                    />
                    <label
                      htmlFor={service}
                      className="text-sm font-medium leading-none cursor-pointer"
                    >
                      {service}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating Profile..." : "Create Professional Profile"}
            </Button>

            <p className="text-sm text-center text-muted-foreground">
              Already have a profile?{" "}
              <Link href="/professional/dashboard" className="text-primary hover:underline">
                Go to dashboard
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}