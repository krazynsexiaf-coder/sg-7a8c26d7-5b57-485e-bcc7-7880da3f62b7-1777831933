import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { tierService } from "@/services/tierService";
import { maintenanceService } from "@/services/maintenanceService";
import type { UserTier } from "@/types";
import type { MaintenanceIssue } from "@/services/maintenanceService";
import { Plus, Calendar, Users, BarChart, AlertCircle, Clock, CheckCircle } from "lucide-react";
import Head from "next/head";

export default function BusinessDashboard() {
  const router = useRouter();
  const [userTier, setUserTier] = useState<UserTier | null>(null);
  const [issues, setIssues] = useState<MaintenanceIssue[]>([]);
  const [todoIssues, setTodoIssues] = useState<MaintenanceIssue[]>([]);
  const [inProgressIssues, setInProgressIssues] = useState<MaintenanceIssue[]>([]);
  const [completedIssues, setCompletedIssues] = useState<MaintenanceIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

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
    setUserTier(tier);

    // Check if user has access to business features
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
      setIssues(allIssues);
      
      setTodoIssues(allIssues.filter(i => i.status === 'todo'));
      setInProgressIssues(allIssues.filter(i => i.status === 'in_progress'));
      setCompletedIssues(allIssues.filter(i => i.status === 'completed'));
    } catch (error) {
      console.error("Error loading maintenance issues:", error);
    }
  };

  const handleStatusChange = async (issueId: string, newStatus: string) => {
    try {
      await maintenanceService.updateIssueStatus(issueId, newStatus);
      await loadIssues();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const filteredIssues = (statusIssues: MaintenanceIssue[]) => {
    if (!searchQuery) return statusIssues;
    return statusIssues.filter(issue => 
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.property_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Head>
        <title>Business Dashboard | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Navigation />

      <div className="container py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading text-4xl font-bold mb-2">Business Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your properties and maintenance workflow
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">To Do</p>
                <p className="text-2xl font-bold">{todoIssues.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{inProgressIssues.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{completedIssues.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <BarChart className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Issues</p>
                <p className="text-2xl font-bold">{issues.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Input
            placeholder="Search issues..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <div className="flex gap-2">
            <Link href="/new-maintenance-issue">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Issue
              </Button>
            </Link>
            <Link href="/maintenance-calendar">
              <Button variant="outline" className="gap-2">
                <Calendar className="h-4 w-4" />
                Calendar
              </Button>
            </Link>
            <Link href="/team-management">
              <Button variant="outline" className="gap-2">
                <Users className="h-4 w-4" />
                Team
              </Button>
            </Link>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* To Do Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <h2 className="font-heading text-xl font-bold">To Do</h2>
              <Badge variant="secondary">{filteredIssues(todoIssues).length}</Badge>
            </div>
            <div className="space-y-3">
              {filteredIssues(todoIssues).map((issue) => (
                <Card key={issue.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                  <h3 className="font-semibold mb-2">{issue.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{issue.property_name}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant={
                      issue.priority === 'urgent' ? 'destructive' :
                      issue.priority === 'high' ? 'default' : 'outline'
                    }>
                      {issue.priority}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleStatusChange(issue.id, 'in_progress')}
                    >
                      Start
                    </Button>
                  </div>
                </Card>
              ))}
              {filteredIssues(todoIssues).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No issues in this column
                </p>
              )}
            </div>
          </div>

          {/* In Progress Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-5 w-5 text-blue-600" />
              <h2 className="font-heading text-xl font-bold">In Progress</h2>
              <Badge variant="secondary">{filteredIssues(inProgressIssues).length}</Badge>
            </div>
            <div className="space-y-3">
              {filteredIssues(inProgressIssues).map((issue) => (
                <Card key={issue.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-blue-500">
                  <h3 className="font-semibold mb-2">{issue.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{issue.property_name}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant={
                      issue.priority === 'urgent' ? 'destructive' :
                      issue.priority === 'high' ? 'default' : 'outline'
                    }>
                      {issue.priority}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleStatusChange(issue.id, 'completed')}
                    >
                      Complete
                    </Button>
                  </div>
                </Card>
              ))}
              {filteredIssues(inProgressIssues).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No issues in this column
                </p>
              )}
            </div>
          </div>

          {/* Completed Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h2 className="font-heading text-xl font-bold">Completed</h2>
              <Badge variant="secondary">{filteredIssues(completedIssues).length}</Badge>
            </div>
            <div className="space-y-3">
              {filteredIssues(completedIssues).map((issue) => (
                <Card key={issue.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer opacity-75">
                  <h3 className="font-semibold mb-2">{issue.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{issue.property_name}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{issue.priority}</Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => maintenanceService.deleteIssue(issue.id).then(loadIssues)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
              {filteredIssues(completedIssues).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No issues in this column
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}