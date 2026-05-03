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
import { verificationService } from "@/services/verificationService";
import { generateGuidePDF } from "@/lib/pdfGenerator";
import type { Task, TaskGuide, UserTier } from "@/types";
import { Clock, DollarSign, Wrench, Lock, ArrowLeft, Sparkles, Download, Share2, Copy, Check, MessageCircle, Camera, CheckCircle, AlertCircle } from "lucide-react";

export default function TaskDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [task, setTask] = useState<Task | null>(null);
  const [guide, setGuide] = useState<TaskGuide | null>(null);
  const [userTier, setUserTier] = useState<UserTier | null>(null);
  const [loading, setLoading] = useState(true);
  const [linkCopied, setLinkCopied] = useState(false);
  const [verifications, setVerifications] = useState<any[]>([]);
  const [verifyingStep, setVerifyingStep] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      loadTask();
      loadVerifications();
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

  const loadVerifications = async () => {
    if (!id) return;
    try {
      const data = await verificationService.getTaskVerifications(id as string);
      setVerifications(data);
    } catch (error) {
      console.error("Failed to load verifications:", error);
    }
  };

  const handleVerifyStep = async (stepNumber: number) => {
    if (!canSeeFullContent) {
      alert("Upgrade to DIY Pro to use step verification!");
      return;
    }

    setVerifyingStep(stepNumber);
    
    // Create file input programmatically
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (!file) {
        setVerifyingStep(null);
        return;
      }

      try {
        // For demo: use a placeholder URL
        // In production, upload to Supabase Storage
        const photoUrl = URL.createObjectURL(file);
        
        const verification = await verificationService.verifyStep(
          id as string,
          stepNumber,
          photoUrl
        );

        // Simulate AI verification
        await verificationService.performAIVerification(verification.id, photoUrl);
        
        await loadVerifications();
        alert("Step verified! Check the AI feedback.");
      } catch (error) {
        console.error("Verification failed:", error);
        alert("Failed to verify step. Please try again.");
      } finally {
        setVerifyingStep(null);
      }
    };
    
    input.click();
  };

  const getStepVerification = (stepNumber: number) => {
    return verifications.find(v => v.step_number === stepNumber);
  };

  const isFreeTier = userTier?.tier_level === 'free';
  const canSeeFullContent = userTier && ['diy_pro', 'business_owner', 'professional_marketplace'].includes(userTier.tier_level);

  const handleCopyLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleShare = (platform: string) => {
    if (!task) return;
    
    const url = window.location.href;
    const text = `Check out my ${task.title} guide on ChooSolv! AI-generated step-by-step instructions with materials and costs.`;
    
    let shareUrl = '';
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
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
              
              <div className="flex gap-2 flex-shrink-0">
                {guide && (
                  <Link href={`/chat/${task.id}`}>
                    <Button variant="outline" className="gap-2">
                      <MessageCircle className="h-4 w-4" />
                      Chat with a Pro
                    </Button>
                  </Link>
                )}
                {guide && canSeeFullContent && (
                  <Button
                    onClick={() => generateGuidePDF(task, guide)}
                    variant="outline"
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    PDF
                  </Button>
                )}
              </div>
            </div>
            
            {task.description && (
              <p className="text-lg text-muted-foreground">{task.description}</p>
            )}
            
            {/* Social Sharing Buttons */}
            {guide && (
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center gap-3">
                  <Share2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Share this guide:</span>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleShare('twitter')}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                      Twitter
                    </Button>
                    
                    <Button
                      onClick={() => handleShare('facebook')}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                      Facebook
                    </Button>
                    
                    <Button
                      onClick={() => handleShare('linkedin')}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                      LinkedIn
                    </Button>
                    
                    <Button
                      onClick={() => handleShare('whatsapp')}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                      WhatsApp
                    </Button>
                    
                    <Button
                      onClick={handleCopyLink}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      {linkCopied ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Link
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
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
                  <div key={idx} className="border-b border-border pb-4 last:border-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold">{material.name}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {material.quantity}</p>
                        {canSeeFullContent && material.where_to_buy && (
                          <p className="text-sm text-primary mt-1">{material.where_to_buy}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <p className={`font-semibold ${!canSeeFullContent ? 'blur-sm' : ''}`}>
                          ${material.estimated_cost}
                        </p>
                        {canSeeFullContent && (
                          <div className="flex gap-2">
                            <a 
                              href={`https://www.amazon.com/s?k=${encodeURIComponent(material.name)}&tag=YOUR_AMAZON_TAG`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button size="sm" variant="outline" className="text-xs">
                                Amazon
                              </Button>
                            </a>
                            <a 
                              href={`https://www.homedepot.com/s/${encodeURIComponent(material.name)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button size="sm" variant="outline" className="text-xs">
                                Home Depot
                              </Button>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Material Alternatives */}
                    {canSeeFullContent && material.alternatives && material.alternatives.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-sm font-semibold text-muted-foreground">Alternative Options:</p>
                        <div className="grid md:grid-cols-3 gap-3">
                          {material.alternatives.map((alt, altIdx) => (
                            <Card key={altIdx} className={`p-3 ${
                              alt.type === 'budget' ? 'border-green-200 bg-green-50/50' :
                              alt.type === 'premium' ? 'border-purple-200 bg-purple-50/50' :
                              'border-blue-200 bg-blue-50/50'
                            }`}>
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <Badge variant="outline" className={`text-xs ${
                                    alt.type === 'budget' ? 'border-green-600 text-green-700' :
                                    alt.type === 'premium' ? 'border-purple-600 text-purple-700' :
                                    'border-blue-600 text-blue-700'
                                  }`}>
                                    {alt.type === 'budget' ? '💰 Budget' : 
                                     alt.type === 'premium' ? '⭐ Premium' : '🌿 Eco-Friendly'}
                                  </Badge>
                                  <span className="text-sm font-semibold">${alt.estimated_cost}</span>
                                </div>
                                <p className="text-sm font-medium">{alt.name}</p>
                                <div className="space-y-1">
                                  <p className="text-xs font-semibold text-green-700">Pros:</p>
                                  {alt.pros.map((pro, proIdx) => (
                                    <p key={proIdx} className="text-xs text-muted-foreground">✓ {pro}</p>
                                  ))}
                                </div>
                                <div className="space-y-1">
                                  <p className="text-xs font-semibold text-red-700">Cons:</p>
                                  {alt.cons.map((con, conIdx) => (
                                    <p key={conIdx} className="text-xs text-muted-foreground">✗ {con}</p>
                                  ))}
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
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
                {guide.steps.slice(0, isFreeTier ? 3 : undefined).map((step, idx) => {
                  const verification = getStepVerification(step.step_number);
                  
                  return (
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
                        
                        {/* Step Verification */}
                        {canSeeFullContent && (
                          <div className="pt-3">
                            {!verification ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-2"
                                onClick={() => handleVerifyStep(step.step_number)}
                                disabled={verifyingStep === step.step_number}
                              >
                                <Camera className="h-4 w-4" />
                                {verifyingStep === step.step_number ? "Uploading..." : "Verify This Step"}
                              </Button>
                            ) : (
                              <div className={`rounded-lg p-3 border ${
                                verification.ai_verification_result === 'approved' 
                                  ? 'bg-green-50 border-green-200' 
                                  : 'bg-yellow-50 border-yellow-200'
                              }`}>
                                <div className="flex items-start gap-2">
                                  {verification.ai_verification_result === 'approved' ? (
                                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                  ) : (
                                    <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                                  )}
                                  <div className="flex-1">
                                    <p className={`text-sm font-semibold ${
                                      verification.ai_verification_result === 'approved' 
                                        ? 'text-green-900' 
                                        : 'text-yellow-900'
                                    }`}>
                                      {verification.ai_verification_result === 'approved' ? 'Step Verified ✓' : 'Review Needed'}
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {verification.ai_feedback || "AI is analyzing your photo..."}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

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