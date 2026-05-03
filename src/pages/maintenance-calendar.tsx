import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { authService } from "@/services/authService";
import { tierService } from "@/services/tierService";
import { maintenanceService } from "@/services/maintenanceService";
import type { MaintenanceIssue } from "@/services/maintenanceService";
import { ArrowLeft, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import Head from "next/head";

export default function MaintenanceCalendar() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [issues, setIssues] = useState<MaintenanceIssue[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    const session = await authService.getCurrentSession();
    if (!session) {
      router.push("/login");
      return;
    }

    const tier = await tierService.getUserTier(session.user.id);
    if (!tier || !['business_owner', 'professional_marketplace'].includes(tier.tier_level)) {
      router.push("/pricing");
      return;
    }

    await loadIssues();
    setLoading(false);
  };

  const loadIssues = async () => {
    try {
      const allIssues = await maintenanceService.getMaintenanceIssues();
      setIssues(allIssues.filter(issue => issue.due_date));
    } catch (error) {
      console.error("Error loading issues:", error);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const getIssuesForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return issues.filter(issue => issue.due_date?.startsWith(dateStr));
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Head>
        <title>Maintenance Calendar | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navigation />

      <div className="container py-12">
        <Link href="/business-dashboard">
          <Button variant="ghost" className="gap-2 mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="font-heading text-4xl font-bold mb-2">
            Maintenance Calendar
          </h1>
          <p className="text-muted-foreground">
            Schedule and track your maintenance tasks
          </p>
        </div>

        <Card className="p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-2xl font-bold">{monthName}</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={previousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day Headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center font-semibold text-sm py-2">
                {day}
              </div>
            ))}

            {/* Empty cells for days before month starts */}
            {Array.from({ length: startingDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}

            {/* Calendar days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
              const dayIssues = getIssuesForDate(date);
              const isToday = new Date().toDateString() === date.toDateString();

              return (
                <Card
                  key={day}
                  className={`aspect-square p-2 ${isToday ? 'border-primary border-2' : ''}`}
                >
                  <div className="text-sm font-semibold mb-1">{day}</div>
                  <div className="space-y-1">
                    {dayIssues.slice(0, 2).map(issue => (
                      <Badge
                        key={issue.id}
                        variant={
                          issue.priority === 'urgent' ? 'destructive' :
                          issue.priority === 'high' ? 'default' : 'outline'
                        }
                        className="text-xs truncate w-full block"
                      >
                        {issue.title}
                      </Badge>
                    ))}
                    {dayIssues.length > 2 && (
                      <p className="text-xs text-muted-foreground">
                        +{dayIssues.length - 2} more
                      </p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </Card>

        {/* Upcoming Issues */}
        <div className="mt-8">
          <h2 className="font-heading text-2xl font-bold mb-4">Upcoming Issues</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {issues
              .filter(issue => new Date(issue.due_date!) >= new Date())
              .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
              .slice(0, 6)
              .map(issue => (
                <Card key={issue.id} className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold">{issue.title}</h3>
                    <Badge variant={
                      issue.priority === 'urgent' ? 'destructive' :
                      issue.priority === 'high' ? 'default' : 'outline'
                    }>
                      {issue.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{issue.property_name}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarIcon className="h-4 w-4" />
                    {new Date(issue.due_date!).toLocaleDateString()}
                  </div>
                </Card>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}