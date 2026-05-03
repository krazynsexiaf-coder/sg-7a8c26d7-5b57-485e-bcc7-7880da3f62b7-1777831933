import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";
import { projectGalleryService } from "@/services/projectGalleryService";
import { authService } from "@/services/authService";
import { PlusCircle, TrendingUp, DollarSign, Clock, ImageIcon } from "lucide-react";
import Link from "next/link";

export default function Portfolio() {
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalSaved: 0, totalHours: 0, projectCount: 0 });

  useEffect(() => {
    loadUserPortfolio();
  }, []);

  const loadUserPortfolio = async () => {
    try {
      const session = await authService.getCurrentSession();
      if (!session) {
        router.push("/login?redirect=/portfolio");
        return;
      }

      const data = await projectGalleryService.getUserProjects(session.user.id);
      setProjects(data);

      // Calculate stats
      const totalSaved = data.reduce((sum, p) => sum + (Number(p.cost_saved) || 0), 0);
      const totalHours = data.reduce((sum, p) => sum + (Number(p.time_spent_hours) || 0), 0);
      setStats({ totalSaved, totalHours, projectCount: data.length });
      
    } catch (error) {
      console.error("Failed to load portfolio:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <SEO title="My Project Portfolio | ChooSolv" url="https://www.choosolv.com/portfolio" />
      <Navigation />

      <main className="container py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">My DIY Portfolio</h1>
            <p className="text-muted-foreground">Track your progress and the value you've added to your home.</p>
          </div>
          <Link href="/dashboard">
            <Button className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Start New Project
            </Button>
          </Link>
        </div>

        {/* Stats Section */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Money Saved</p>
                <h3 className="text-3xl font-bold">${stats.totalSaved.toLocaleString()}</h3>
              </div>
            </div>
            <p className="text-sm text-green-600 flex items-center gap-1 mt-4">
              <TrendingUp className="h-4 w-4" /> Added to home value
            </p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <ImageIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Projects Completed</p>
                <h3 className="text-3xl font-bold">{stats.projectCount}</h3>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Time Invested</p>
                <h3 className="text-3xl font-bold">{stats.totalHours} <span className="text-xl text-muted-foreground font-normal">hrs</span></h3>
              </div>
            </div>
          </Card>
        </div>

        {/* Projects List */}
        <h2 className="text-2xl font-bold mb-6 font-heading">Project History</h2>
        
        {loading ? (
          <div className="text-center py-12"><p className="animate-pulse text-muted-foreground">Loading portfolio...</p></div>
        ) : projects.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">You haven't added any completed projects to your portfolio yet.</p>
            <Link href="/dashboard">
              <Button variant="outline">View Your Tasks</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-6">
            {projects.map((project) => (
              <Card key={project.id} className="p-6 flex flex-col md:flex-row gap-6">
                <div className="md:w-64 h-48 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                  {project.after_photo_url ? (
                    <img src={project.after_photo_url} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Photo</div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold">{project.title}</h3>
                    <Badge variant={project.is_public ? "default" : "secondary"}>
                      {project.is_public ? "Public in Gallery" : "Private"}
                    </Badge>
                  </div>
                  
                  <p className="text-muted-foreground mb-6">{project.description}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t">
                    <div>
                      <p className="text-sm text-muted-foreground">Saved</p>
                      <p className="font-semibold text-green-600">${project.cost_saved || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-semibold">{project.time_spent_hours || 0} hrs</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Difficulty</p>
                      <p className="font-semibold">{project.difficulty_rating || 'N/A'}/5</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Upvotes</p>
                      <p className="font-semibold text-primary">{project.upvotes || 0}</p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}