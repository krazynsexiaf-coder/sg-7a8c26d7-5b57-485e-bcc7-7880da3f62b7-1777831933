import { useState, useEffect } from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";
import { supabase } from "@/integrations/supabase/client";
import { Search, MapPin, Star, Verified, Wrench, Paintbrush, Zap, Droplet, Hammer } from "lucide-react";

interface Professional {
  id: string;
  user_id: string;
  business_name: string;
  description: string;
  service_types: string[];
  location: string;
  hourly_rate: number;
  rating: number;
  total_reviews: number;
  verified: boolean;
  featured: boolean;
  avatar_url?: string;
}

export default function Professionals() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [filteredPros, setFilteredPros] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const serviceTypes = [
    { name: "Plumbing", icon: Droplet, color: "text-blue-500" },
    { name: "Electrical", icon: Zap, color: "text-yellow-500" },
    { name: "Painting", icon: Paintbrush, color: "text-purple-500" },
    { name: "Carpentry", icon: Hammer, color: "text-orange-500" },
    { name: "General Handyman", icon: Wrench, color: "text-green-500" }
  ];

  useEffect(() => {
    loadProfessionals();
  }, []);

  useEffect(() => {
    filterProfessionals();
  }, [searchQuery, selectedService, professionals]);

  const loadProfessionals = async () => {
    const { data, error } = await supabase
      .from("professionals")
      .select("*")
      .order("featured", { ascending: false })
      .order("rating", { ascending: false });

    if (error) {
      console.error("Error loading professionals:", error);
    } else {
      setProfessionals((data || []) as unknown as Professional[]);
    }
    setLoading(false);
  };

  const filterProfessionals = () => {
    let filtered = [...professionals];

    if (searchQuery) {
      filtered = filtered.filter(pro =>
        pro.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pro.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pro.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedService) {
      filtered = filtered.filter(pro =>
        Array.isArray(pro.service_types) && pro.service_types.includes(selectedService)
      );
    }

    setFilteredPros(filtered);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <SEO
        title="Find Professional Contractors - ChooSolv Marketplace"
        description="Browse verified contractors and service providers. Get quotes from top-rated professionals for plumbing, electrical, painting, carpentry, and more."
        url="https://www.choosolv.com/professionals"
      />

      <Navigation />

      <section className="container py-12">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="font-heading text-4xl md:text-5xl font-bold">
            Find Professional Contractors
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Connect with verified professionals in your area. Get quotes and hire with confidence.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="max-w-4xl mx-auto mb-12 space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by name, location, or service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              variant={selectedService === null ? "default" : "outline"}
              onClick={() => setSelectedService(null)}
            >
              All Services
            </Button>
            {serviceTypes.map((service) => {
              const Icon = service.icon;
              return (
                <Button
                  key={service.name}
                  variant={selectedService === service.name ? "default" : "outline"}
                  onClick={() => setSelectedService(service.name)}
                  className="gap-2"
                >
                  <Icon className={`h-4 w-4 ${selectedService === service.name ? '' : service.color}`} />
                  {service.name}
                </Button>
              );
            })}
          </div>
        </div>

        {/* CTA for Professionals */}
        <Card className="max-w-4xl mx-auto mb-12 p-6 bg-gradient-to-r from-primary/10 to-secondary/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-xl font-bold mb-2">Are you a professional?</h3>
              <p className="text-muted-foreground">Join our marketplace and get qualified leads for your business.</p>
            </div>
            <Link href="/professional/signup">
              <Button size="lg" className="gap-2">
                <Wrench className="h-5 w-5" />
                List Your Business
              </Button>
            </Link>
          </div>
        </Card>

        {/* Professionals Grid */}
        {loading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">Loading professionals...</p>
          </div>
        ) : filteredPros.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">
              {searchQuery || selectedService 
                ? "No professionals found matching your criteria."
                : "No professionals listed yet. Be the first to join!"}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {filteredPros.map((pro) => (
              <Card key={pro.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-heading text-xl font-bold">{pro.business_name}</h3>
                        {pro.verified && (
                          <Verified className="h-5 w-5 text-primary fill-primary" />
                        )}
                      </div>
                      {pro.featured && (
                        <Badge variant="secondary" className="mb-2">
                          Featured
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold">{pro.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      ({pro.total_reviews} {pro.total_reviews === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {pro.description}
                  </p>

                  {/* Services */}
                  <div className="flex flex-wrap gap-2">
                    {Array.isArray(pro.service_types) && pro.service_types.slice(0, 3).map((service) => (
                      <Badge key={service} variant="outline">
                        {service}
                      </Badge>
                    ))}
                    {Array.isArray(pro.service_types) && pro.service_types.length > 3 && (
                      <Badge variant="outline">+{pro.service_types.length - 3} more</Badge>
                    )}
                  </div>

                  {/* Location & Rate */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {pro.location}
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-lg">${pro.hourly_rate}/hr</div>
                    </div>
                  </div>

                  {/* CTA */}
                  <Button className="w-full" asChild>
                    <Link href={`/professional/${pro.id}`}>
                      View Profile & Get Quote
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}