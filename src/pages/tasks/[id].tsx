import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { authService } from "@/services/authService";
import { taskService } from "@/services/taskService";
import { tierService } from "@/services/tierService";
import { generateGuidePDF } from "@/lib/pdfGenerator";
import type { Task, TaskGuide, UserTier } from "@/types";
import { Clock, DollarSign, Wrench, Lock, ArrowLeft, Sparkles, Download } from "lucide-react";

export default function TaskDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [task, setTask] = useState<Task | null>(null);
  const [guide, setGuide] = useState<TaskGuide | null>(null);
  const [userTier, setUserTier] = useState<UserTier | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadTask();
    }
  }, [id]);

  // Auto-refresh while processing
  useEffect(() => {
    if (task?.status === 'processing' || task?.status === 'pending') {
      const interval = setInterval(() => {
        loadTask();
      }, 3000); // Check every 3 seconds

      return () => clearInterval(interval);
    }
  }, [task?.status]);

  const loadTask = async () => {
    const session = await authService.getCurrentSession();
    
    if (!session) {
      router.push("/login");
      return;
    }

    const [taskData, tier] = await Promise.all([
      taskService.getTaskWithGuide(id as string),
      tierService.getUserTier(session.user.id)
    ]);

    if (taskData) {
      setTask(taskData.task);
      setGuide(taskData.guide);
    }
    
    setUserTier(tier);
    setLoading(false);
  };

  const isFreeTier = userTier?.tier_level === 'free';
  const canSeeFullContent = !isFreeTier;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-muted">
        <Navigation />
        <div className="container py-20 text-center">
          <Sparkles className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Generating your AI guide...</p>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-muted">
        <Navigation />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground">Task not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Navigation />
      
      <div className="container py-12 space-y-8">
        {/* Back Button */}
        <Link href="/dashboard">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        {/* Task Header */}
        <div className="space-y-4">
          {task.photo_url && (
            <div className="aspect-video max-w-3xl mx-auto rounded-lg overflow-hidden">
              <img 
                src={task.photo_url} 
                alt={task.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div className="max-w-3xl mx-auto">
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="font-heading text-4xl font-bold">{task.title}</h1>
              
              {guide && canSeeFullContent && (
                <Button
                  onClick={() => generateGuidePDF(task, guide)}
                  variant="outline"
                  className="gap-2 flex-shrink-0"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </Button>
              )}
            </div>
            
            {task.description && (
              <p className="text-lg text-muted-foreground">{task.description}</p>
            )}
          </div>
        </div>

        {/* Upgrade Banner for Free Users */}
        {isFreeTier && (
          <Card className="max-w-3xl mx-auto p-6 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-primary/20">
            <div className="flex items-start gap-4">
              <Lock className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-heading text-xl font-semibold mb-2">
                  Unlock Full Guide
                </h3>
                <p className="text-muted-foreground mb-4">
                  Get complete materials list with costs, sourcing links, professional quotes, and time estimates for just $2.99/week
                </p>
                <Link href="/pricing">
                  <Button>Upgrade to DIY Pro</Button>
                </Link>
              </div>
            </div>
          </Card>
        )}

        {/* Guide Content */}
        {guide && (
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Summary Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">DIY Time</p>
                    <p className={`font-semibold ${!canSeeFullContent ? 'blur-sm' : ''}`}>
                      {canSeeFullContent ? guide.time_estimate : '4-6 hours'}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Materials</p>
                    <p className={`font-semibold ${!canSeeFullContent ? 'blur-sm' : ''}`}>
                      {canSeeFullContent ? `$${guide.total_material_cost}` : '$125-$150'}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Wrench className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Professional</p>
                    <p className={`font-semibold ${!canSeeFullContent ? 'blur-sm' : ''}`}>
                      {canSeeFullContent ? guide.professional_cost_estimate : '$200-$300'}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Difficulty Badge */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Difficulty:</span>
              <Badge variant="outline" className="capitalize">
                {guide.difficulty_level}
              </Badge>
            </div>

            {/* Materials List */}
            <Card className="p-6">
              <h2 className="font-heading text-2xl font-bold mb-4">Materials Needed</h2>
              <div className="space-y-4">
                {guide.materials.slice(0, isFreeTier ? 3 : undefined).map((material, idx) => (
                  <div key={idx} className="flex items-start justify-between border-b border-border pb-4 last:border-0">
                    <div className="flex-1">
                      <p className="font-semibold">{material.name}</p>
                      <p className="text-sm text-muted-foreground">Quantity: {material.quantity}</p>
                      {canSeeFullContent && material.where_to_buy && (
                        <p className="text-sm text-primary mt-1">{material.where_to_buy}</p>
                      )}
                    </div>
                    <p className={`font-semibold ${!canSeeFullContent ? 'blur-sm' : ''}`}>
                      ${material.estimated_cost}
                    </p>
                  </div>
                ))}
                
                {isFreeTier && guide.materials.length > 3 && (
                  <div className="relative">
                    <div className="blur-sm space-y-4">
                      {guide.materials.slice(3).map((_, idx) => (
                        <div key={idx} className="flex items-start justify-between border-b border-border pb-4">
                          <div className="flex-1">
                            <p className="font-semibold">Material {idx + 4}</p>
                            <p className="text-sm text-muted-foreground">Quantity: 1-2 units</p>
                          </div>
                          <p className="font-semibold">$XX.XX</p>
                        </div>
                      ))}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Card className="p-4 bg-white shadow-lg">
                        <div className="text-center space-y-2">
                          <Lock className="h-8 w-8 text-primary mx-auto" />
                          <p className="font-semibold">Upgrade to see all materials</p>
                          <Link href="/pricing">
                            <Button size="sm">Upgrade Now</Button>
                          </Link>
                        </div>
                      </Card>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Step-by-Step Guide */}
            <Card className="p-6">
              <h2 className="font-heading text-2xl font-bold mb-4">Step-by-Step Guide</h2>
              <div className="space-y-6">
                {guide.steps.slice(0, isFreeTier ? 3 : undefined).map((step, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="font-semibold text-primary">{step.step_number}</span>
                    </div>
                    <div className="flex-1 space-y-2">
                      <h3 className="font-heading text-lg font-semibold">{step.title}</h3>
                      <p className="text-muted-foreground">{step.description}</p>
                      {canSeeFullContent && (
                        <p className="text-sm text-primary">⏱️ {step.estimated_time}</p>
                      )}
                      {canSeeFullContent && step.tips && step.tips.length > 0 && (
                        <div className="bg-muted/50 rounded-lg p-3 space-y-1">
                          <p className="text-sm font-semibold">💡 Tips:</p>
                          {step.tips.map((tip, tipIdx) => (
                            <p key={tipIdx} className="text-sm text-muted-foreground">• {tip}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isFreeTier && guide.steps.length > 3 && (
                  <div className="relative">
                    <div className="blur-sm">
                      {guide.steps.slice(3).map((_, idx) => (
                        <div key={idx} className="flex gap-4 mb-6">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <span className="font-semibold text-primary">{idx + 4}</span>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-heading text-lg font-semibold">Step {idx + 4}</h3>
                            <p className="text-muted-foreground">Lorem ipsum dolor sit amet...</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Card className="p-6 bg-white shadow-lg max-w-sm">
                        <div className="text-center space-y-3">
                          <Lock className="h-12 w-12 text-primary mx-auto" />
                          <h3 className="font-heading text-xl font-semibold">
                            {guide.steps.length - 3} More Steps
                          </h3>
                          <p className="text-muted-foreground">
                            Upgrade to DIY Pro to see the complete guide with time estimates and expert tips
                          </p>
                          <Link href="/pricing">
                            <Button className="w-full">Upgrade for $2.99/week</Button>
                          </Link>
                        </div>
                      </Card>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}

        {!guide && task.status === 'pending' && (
          <Card className="max-w-3xl mx-auto p-12 text-center">
            <Sparkles className="h-16 w-16 text-primary mx-auto mb-4 animate-pulse" />
            <h3 className="font-heading text-2xl font-semibold mb-2">
              AI is analyzing your task...
            </h3>
            <p className="text-muted-foreground">
              This usually takes 30-60 seconds. Your guide will appear here when ready.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}