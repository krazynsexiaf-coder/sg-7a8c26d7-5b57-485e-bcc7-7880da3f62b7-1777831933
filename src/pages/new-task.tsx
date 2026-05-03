import { useState, useRef } from "react";
import { useRouter } from "next/router";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { authService } from "@/services/authService";
import { taskService } from "@/services/taskService";
import { tierService } from "@/services/tierService";
import { aiService } from "@/services/aiService";
import { Camera, Mic, Upload, Sparkles } from "lucide-react";

export default function NewTask() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const photoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const session = await authService.getCurrentSession();
    if (!session) {
      router.push("/login");
      return;
    }

    // Check tier limits
    const userTier = await tierService.getUserTier(session.user.id);
    if (userTier && !tierService.canCreateTask(userTier)) {
      setError("You've reached your monthly task limit. Upgrade to create more tasks.");
      setLoading(false);
      return;
    }

    try {
      // Upload photo if provided
      let photoUrl: string | undefined;
      if (photoFile) {
        photoUrl = await taskService.uploadTaskImage(photoFile, session.user.id) || undefined;
      }

      // Upload audio if provided
      let audioUrl: string | undefined;
      if (audioFile) {
        audioUrl = await taskService.uploadTaskAudio(audioFile, session.user.id) || undefined;
      }

      // Create task
      const task = await taskService.createTask(
        session.user.id,
        title,
        description,
        photoUrl,
        audioUrl
      );

      if (task) {
        // Increment task count
        await tierService.incrementTaskCount(session.user.id);
        
        // Start AI guide generation in background
        aiService.generateTaskGuide(task);
        
        // Redirect to task detail page
        router.push(`/tasks/${task.id}`);
      } else {
        setError("Failed to create task. Please try again.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-muted">
      <Navigation />
      
      <div className="container py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center space-y-2 mb-8">
            <h1 className="font-heading text-4xl font-bold">Create New Task</h1>
            <p className="text-muted-foreground">
              Describe what you need done and let AI create a guide
            </p>
          </div>

          <Card className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Task Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Fix leaky kitchen faucet"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide more details about the task..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Photo Upload */}
              <div className="space-y-2">
                <Label>Task Photo (Optional)</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  {photoPreview ? (
                    <div className="space-y-4">
                      <img 
                        src={photoPreview} 
                        alt="Preview" 
                        className="max-h-64 mx-auto rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setPhotoFile(null);
                          setPhotoPreview(null);
                        }}
                      >
                        Remove Photo
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Camera className="h-12 w-12 text-muted-foreground mx-auto" />
                      <div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => photoInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Photo
                        </Button>
                        <input
                          ref={photoInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePhotoChange}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        A photo helps AI provide better guidance
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Audio Upload */}
              <div className="space-y-2">
                <Label>Voice Notes (Optional)</Label>
                <div className="border border-border rounded-lg p-4">
                  {audioFile ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Mic className="h-5 w-5 text-primary" />
                        <span className="text-sm">{audioFile.name}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setAudioFile(null)}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => audioInputRef.current?.click()}
                      >
                        <Mic className="h-4 w-4 mr-2" />
                        Record Audio
                      </Button>
                      <input
                        ref={audioInputRef}
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={handleAudioChange}
                      />
                      <p className="text-xs text-muted-foreground">
                        Describe the task verbally
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md">
                  {error}
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                disabled={loading || !title}
              >
                {loading ? (
                  "Creating Task..."
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Generate AI Guide
                  </>
                )}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}