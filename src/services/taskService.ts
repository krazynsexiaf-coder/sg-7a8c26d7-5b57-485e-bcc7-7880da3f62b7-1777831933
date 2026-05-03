import { supabase } from "@/integrations/supabase/client";
import type { Task, TaskGuide } from "@/types";

export const taskService = {
  async createTask(
    userId: string,
    title: string,
    description?: string,
    photoUrl?: string,
    audioUrl?: string
  ): Promise<Task | null> {
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: userId,
        title,
        description,
        photo_url: photoUrl,
        audio_url: audioUrl,
        status: 'pending'
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating task:", error);
      return null;
    }

    return data as unknown as Task;
  },

  async getUserTasks(userId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching tasks:", error);
      return [];
    }

    return (data || []) as unknown as Task[];
  },

  async getTaskWithGuide(taskId: string): Promise<{ task: Task; guide: TaskGuide | null } | null> {
    const { data: task, error: taskError } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", taskId)
      .single();

    if (taskError || !task) {
      console.error("Error fetching task:", taskError);
      return null;
    }

    const { data: guide, error: guideError } = await supabase
      .from("task_guides")
      .select("*")
      .eq("task_id", taskId)
      .single();

    if (guideError && guideError.code !== 'PGRST116') {
      console.error("Error fetching guide:", guideError);
    }

    return { 
      task: task as unknown as Task, 
      guide: guide ? (guide as unknown as TaskGuide) : null 
    };
  },

  async updateTaskStatus(taskId: string, status: Task['status']): Promise<boolean> {
    const { error } = await supabase
      .from("tasks")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", taskId);

    if (error) {
      console.error("Error updating task status:", error);
      return false;
    }

    return true;
  },

  async uploadTaskImage(file: File, userId: string): Promise<string | null> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('task-images')
      .upload(fileName, file);

    if (uploadError) {
      console.error("Error uploading image:", uploadError);
      return null;
    }

    const { data } = supabase.storage
      .from('task-images')
      .getPublicUrl(fileName);

    return data.publicUrl;
  },

  async uploadTaskAudio(file: File, userId: string): Promise<string | null> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('task-audio')
      .upload(fileName, file);

    if (uploadError) {
      console.error("Error uploading audio:", uploadError);
      return null;
    }

    const { data } = supabase.storage
      .from('task-audio')
      .getPublicUrl(fileName);

    return data.publicUrl;
  }
};