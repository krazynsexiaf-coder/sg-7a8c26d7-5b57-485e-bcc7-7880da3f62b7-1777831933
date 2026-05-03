import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";
import { authService } from "@/services/authService";
import { taskService } from "@/services/taskService";
import { tierService } from "@/services/tierService";
import type { Task, UserTier } from "@/types";
import { Plus, Camera, Clock, CheckCircle, AlertCircle } from "lucide-react";
import Head from "next/head";

export default function Dashboard() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [userTier, setUserTier] = useState<UserTier | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const session = await authService.getCurrentSession();
    
    if (!session) {
      router.push("/login");
      return;
    }

    const [userTasks, tier] = await Promise.all([
      taskService.getUserTasks(session.user.id),
      tierService.getUserTier(session.user.id)
    ]);

    setTasks(userTasks);
    setUserTier(tier);
    setLoading(false);
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-secondary" />;
      case 'processing':
        return <Clock className="h-5 w-5 text-accent animate-pulse" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-destructive" />;
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: Task['status']) => {
    const variants = {
      pending: 'secondary',
      processing: 'default',
      completed: 'outline',
      failed: 'destructive'
    } as const;
    
    return (
      <Badge variant={variants[status] || 'secondary'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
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
        <title>My Dashboard | ChooSolv</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      
      <div className="container py-12 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold">My Tasks</h1>
            <p className="text-muted-foreground mt-2">
              {userTier && (
                <>
                  <span className="font-semibold capitalize">{userTier.tier_level.replace('_', ' ')}</span> Plan
                  {userTier.tier_level === 'diy_pro' && !userTier.is_one_time && (
                    <> • {userTier.tasks_this_month}/10 tasks this month</>
                  )}
                </>
              )}
            </p>
          </div>
          
          <Link href="/new-task">
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              New Task
            </Button>
          </Link>
        </div>

        {/* Tier Upgrade Banner */}
        {userTier?.tier_level === 'free' && (
          <Card className="p-6 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading text-xl font-semibold">Unlock Full Features</h3>
                <p className="text-muted-foreground mt-1">
                  Get complete materials lists, costs, and professional quotes
                </p>
              </div>
              <Link href="/pricing">
                <Button>Upgrade Now</Button>
              </Link>
            </div>
          </Card>
        )}

        {/* Tasks Grid */}
        {tasks.length === 0 ? (
          <Card className="p-12 text-center">
            <Camera className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-heading text-2xl font-semibold mb-2">No tasks yet</h3>
            <p className="text-muted-foreground mb-6">
              Snap a photo of something you need done and let AI create a step-by-step guide
            </p>
            <Link href="/new-task">
              <Button size="lg">Create Your First Task</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  {task.photo_url && (
                    <div className="aspect-video bg-muted rounded-lg mb-4 overflow-hidden">
                      <img 
                        src={task.photo_url} 
                        alt={task.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-heading text-lg font-semibold line-clamp-2">
                        {task.title}
                      </h3>
                      {getStatusIcon(task.status)}
                    </div>
                    
                    {task.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {task.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      {getStatusBadge(task.status)}
                      <span className="text-xs text-muted-foreground">
                        {new Date(task.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}