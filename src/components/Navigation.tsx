import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { Wrench } from "lucide-react";

export function Navigation() {
  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Wrench className="h-6 w-6 text-primary" />
          <span className="font-heading text-xl font-bold">ChooSolv</span>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link href="/gallery" className="text-sm font-medium hover:text-primary transition-colors">
            Gallery
          </Link>
          <Link href="/pricing" className="text-sm font-medium hover:text-primary transition-colors">
            Pricing
          </Link>
          <Link href="/professionals" className="text-sm font-medium hover:text-primary transition-colors">
            Find Professionals
          </Link>
          <Link href="/business-dashboard" className="text-sm font-medium hover:text-primary transition-colors">
            Business
          </Link>
          <Link href="/maintenance-alerts" className="text-sm font-medium hover:text-primary transition-colors">
            Alerts
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">Dashboard</Button>
          </Link>
          <ThemeSwitch />
        </div>
      </div>
    </nav>
  );
}