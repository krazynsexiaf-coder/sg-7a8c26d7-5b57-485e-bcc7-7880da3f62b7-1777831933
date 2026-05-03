import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ChatMessage = Tables<"chat_messages">;

export const chatService = {
  // Get conversation for a task
  async getTaskConversation(taskId: string) {
    const { data, error } = await supabase
      .from("chat_messages")
      .select(`
        *,
        sender:profiles!chat_messages_sender_id_fkey(full_name, avatar_url),
        receiver:profiles!chat_messages_receiver_id_fkey(full_name, avatar_url)
      `)
      .eq("task_id", taskId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching conversation:", error);
      throw error;
    }

    return data || [];
  },

  // Send message
  async sendMessage(message: {
    task_id: string;
    receiver_id: string;
    message_text: string;
    photo_url?: string;
    is_quote?: boolean;
    quote_amount?: number;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        sender_id: user.id,
        ...message
      })
      .select()
      .single();

    if (error) {
      console.error("Error sending message:", error);
      throw error;
    }

    return data;
  },

  // Mark messages as read
  async markAsRead(messageIds: string[]) {
    const { error } = await supabase
      .from("chat_messages")
      .update({ read: true })
      .in("id", messageIds);

    if (error) {
      console.error("Error marking messages as read:", error);
      throw error;
    }
  },

  // Get unread count
  async getUnreadCount() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;

    const { count, error } = await supabase
      .from("chat_messages")
      .select("id", { count: "exact", head: true })
      .eq("receiver_id", user.id)
      .eq("read", false);

    if (error) {
      console.error("Error getting unread count:", error);
      return 0;
    }

    return count || 0;
  },

  // Subscribe to new messages for a task
  subscribeToMessages(taskId: string, callback: (message: ChatMessage) => void) {
    return supabase
      .channel(`task-${taskId}-messages`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `task_id=eq.${taskId}`
        },
        (payload) => {
          callback(payload.new as ChatMessage);
        }
      )
      .subscribe();
  }
};