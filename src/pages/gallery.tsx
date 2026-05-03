import { useState, useEffect } from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";
import { projectGalleryService, type ProjectGallery } from "@/services/projectGalleryService";
import { Heart, MessageCircle, Eye, Clock, DollarSign, Wrench } from "lucide-react";

export default function Gallery() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const data = await projectGalleryService.getPublicProjects(20);
      setProjects(data);
    } catch (error) {
      console.error("Failed to load projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (projectId: string) => {
    try {
      await projectGalleryService.upvoteProject(projectId);
      await loadProjects(); // Reload to get updated counts
    } catch (error) {
      console.error("Failed to upvote:", error);
      alert("Please log in to upvote projects.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <SEO 
        title="Project Gallery | ChooSolv Community"
        description="See what other DIYers have built with ChooSolv. Browse before and after photos, costs saved, and project details."
        url="https://www.choosolv.com/gallery"
      />
      
      <Navigation />

      <main className="container py-12">
        <div className="text-center mb-12 space-y-4">
          <h1 className="font-heading text-4xl font-bold">Community Project Gallery</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Get inspired by real projects completed by the ChooSolv community. See the before/after transformations and how much money was saved.
          </p>
          <div className="pt-4">
            <Link href="/portfolio">
              <Button size="lg">Share Your Project</Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground animate-pulse">Loading amazing projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <Card className="p-12 text-center max-w-2xl mx-auto">
            <Wrench className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-heading text-2xl font-semibold mb-2">No Projects Yet</h3>
            <p className="text-muted-foreground mb-6">Be the first to share your DIY success story with the community!</p>
            <Link href="/portfolio">
              <Button>Share Your First Project</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="overflow-hidden group hover:shadow-lg transition-all duration-300">
                {/* Photo Header */}
                <div className="relative h-64 bg-muted">
                  {project.after_photo_url ? (
                    <img 
                      src={project.after_photo_url} 
                      alt={project.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary/20">
                      <Wrench className="h-12 w-12 text-muted-foreground opacity-50" />
                    </div>
                  )}
                  {project.cost_saved > 0 && (
                    <Badge className="absolute top-3 right-3 bg-green-500 hover:bg-green-600">
                      Saved ${project.cost_saved}
                    </Badge>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    {project.profiles?.avatar_url ? (
                      <img src={project.profiles.avatar_url} className="h-8 w-8 rounded-full" alt="Creator" />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="font-bold text-primary text-xs">
                          {project.profiles?.full_name?.charAt(0) || 'U'}
                        </span>
                      </div>
                    )}
                    <span className="text-sm font-medium">{project.profiles?.full_name || 'Anonymous DIYer'}</span>
                  </div>

                  <h3 className="font-heading text-xl font-bold mb-2 line-clamp-1">{project.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {project.description || "No description provided."}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                    {project.time_spent_hours && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{project.time_spent_hours}h</span>
                      </div>
                    )}
                    {project.difficulty_rating && (
                      <div className="flex items-center gap-1">
                        <Wrench className="h-4 w-4" />
                        <span>Level {project.difficulty_rating}/5</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => handleUpvote(project.id)}
                        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Heart className="h-4 w-4" />
                        <span>{project.upvotes}</span>
                      </button>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MessageCircle className="h-4 w-4" />
                        <span>0</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Eye className="h-4 w-4" />
                      <span>{project.views}</span>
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