import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { authService } from "@/services/authService";
import { tierService } from "@/services/tierService";
import { Wrench } from "lucide-react";

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await authService.signUp(email, password);
    
    if (result.error) {
      setError(result.error.message);
      setLoading(false);
      return;
    }

    if (result.user) {
      // Create free tier for new user
      await tierService.createUserTier(result.user.id, 'free');
      router.push("/dashboard");
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted flex items-center justify-center p-4">
      <SEO 
        title="Sign Up - Start Using ChooSolv Free"
        description="Create your free ChooSolv account and start getting AI-powered DIY guides for any home repair or improvement project."
        url="https://www.choosolv.com/signup"
      />
      <Navigation />
      
      <div className="container py-20">
        <Card className="max-w-md mx-auto p-8">
          <div className="text-center space-y-2 mb-8">
            <div className="flex justify-center">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Wrench className="h-6 w-6 text-primary" />
              </div>
            </div>
            <h1 className="font-heading text-2xl font-bold">Create Your Account</h1>
            <p className="text-muted-foreground">Start solving tasks with AI guidance</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating Account..." : "Sign Up"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Log in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}