import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { supabase } from "@/integrations/supabase/client";
import { Bell, Calendar, CheckCircle, Clock, Settings } from "lucide-react";
import Head from "next/head";

interface MaintenanceAlert {
  id: string;
  title: string;
  description: string;
  category: string;
  frequency: string;
  next_due: string;
  is_active: boolean;
}

export default function MaintenanceAlerts() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<MaintenanceAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    const session = await authService.getCurrentSession();
    if (!session) {
      router.push("/login");
      return;
    }

    await loadAlerts();
    setLoading(false);
  };

  const loadAlerts = async () => {
    try {
      const { data, error } = await supabase
        .from("seasonal_alerts")
        .select("*")
        .order("next_due", { ascending: true });

      if (error) throw error;
      setAlerts((data as any[]) || []);
    } catch (error) {
      console.error("Error loading alerts:", error);
    }
  };

  const toggleAlert = async (alertId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from("seasonal_alerts")
        .update({ is_active: !isActive })
        .eq("id", alertId);

      if (error) throw error;
      await loadAlerts();
    } catch (error) {
      console.error("Error toggling alert:", error);
    }
  };

  const markComplete = async (alertId: string, frequency: string) => {
    try {
      // Calculate next due date based on frequency
      const nextDue = new Date();
      switch (frequency) {
        case 'monthly':
          nextDue.setMonth(nextDue.getMonth() + 1);
          break;
        case 'quarterly':
          nextDue.setMonth(nextDue.getMonth() + 3);
          break;
        case 'semi-annual':
          nextDue.setMonth(nextDue.getMonth() + 6);
          break;
        case 'annual':
          nextDue.setFullYear(nextDue.getFullYear() + 1);
          break;
        case 'seasonal':
          nextDue.setMonth(nextDue.getMonth() + 3);
          break;
      }

      const { error } = await supabase
        .from("seasonal_alerts")
        .update({ 
          next_due: nextDue.toISOString(),
          last_completed: new Date().toISOString()
        })
        .eq("id", alertId);

      if (error) throw error;
      await loadAlerts();
    } catch (error) {
      console.error("Error marking alert complete:", error);
    }
  };

  const upcomingAlerts = alerts.filter(a => {
    const dueDate = new Date(a.next_due);
    const today = new Date();
    const daysDiff = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff <= 30 && daysDiff >= 0 && a.is_active;
  });

  const overdueAlerts = alerts.filter(a => {
    const dueDate = new Date(a.next_due);
    const today = new Date();
    return dueDate < today && a.is_active;
  });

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
        <title>Maintenance Alerts | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navigation />

      <div className="container py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">
              Maintenance Alerts
            </h1>
            <p className="text-muted-foreground">
              Stay on top of seasonal and recurring maintenance tasks
            </p>
          </div>
          <Link href="/business-dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <Bell className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold">{overdueAlerts.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Due Soon (30d)</p>
                <p className="text-2xl font-bold">{upcomingAlerts.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Settings className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold">{alerts.filter(a => a.is_active).length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Overdue Alerts */}
        {overdueAlerts.length > 0 && (
          <div className="mb-8">
            <h2 className="font-heading text-2xl font-bold mb-4 flex items-center gap-2">
              <Bell className="h-6 w-6 text-red-600" />
              Overdue Tasks
            </h2>
            <div className="space-y-3">
              {overdueAlerts.map((alert) => (
                <Card key={alert.id} className="p-4 border-l-4 border-l-red-500">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{alert.title}</h3>
                        <Badge variant="destructive" className="text-xs">
                          {alert.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Due: {new Date(alert.next_due).toLocaleDateString()}</span>
                        <span>Frequency: {alert.frequency}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => markComplete(alert.id, alert.frequency)}
                        className="gap-2"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Complete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Alerts */}
        {upcomingAlerts.length > 0 && (
          <div className="mb-8">
            <h2 className="font-heading text-2xl font-bold mb-4 flex items-center gap-2">
              <Calendar className="h-6 w-6 text-yellow-600" />
              Due Soon (Next 30 Days)
            </h2>
            <div className="space-y-3">
              {upcomingAlerts.map((alert) => (
                <Card key={alert.id} className="p-4 border-l-4 border-l-yellow-500">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{alert.title}</h3>
                        <Badge variant="outline" className="text-xs">
                          {alert.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Due: {new Date(alert.next_due).toLocaleDateString()}</span>
                        <span>Frequency: {alert.frequency}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markComplete(alert.id, alert.frequency)}
                        className="gap-2"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Complete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* All Alerts */}
        <div>
          <h2 className="font-heading text-2xl font-bold mb-4">All Maintenance Alerts</h2>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <Card key={alert.id} className={`p-4 ${!alert.is_active ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{alert.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        {alert.category}
                      </Badge>
                      {!alert.is_active && (
                        <Badge variant="secondary" className="text-xs">
                          Inactive
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Next due: {new Date(alert.next_due).toLocaleDateString()}</span>
                      <span>Frequency: {alert.frequency}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleAlert(alert.id, alert.is_active)}
                    >
                      {alert.is_active ? 'Disable' : 'Enable'}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}