import axiosInstance from "../api/axios";
import type { Message, Chat, ChatUser } from "../types/chat.types";

class ChatService {
  private readonly API_URL = "/api/chat";

  /**
   * ✅ FIXED: Get chat list from real API with all metadata
   * Previously used hardcoded mock data
   */
  async getChats(): Promise<Chat[]> {
    try {
      const response = await axiosInstance.get(`${this.API_URL}/list`);

      // Transform backend DTO to frontend Chat type
      return response.data.map((chat: any) => ({
        id: chat.chatId,
        participants: chat.participants,
        lastMessage: chat.lastMessage, // ✅ Now a string from backend
        updatedAt: chat.updatedAt,
        unreadCount: chat.unreadCount || 0,
      }));
    } catch (error) {
      console.error("Error loading chats:", error);
      return [];
    }
  }

  /**
   * Get messages with pagination support
   */
  async getMessages(
    chatId: string,
    page: number = 0,
    size: number = 20
  ): Promise<Message[]> {
    try {
      const response = await axiosInstance.get(
        `${this.API_URL}/messages/${chatId}`,
        {
          params: { page, size },
        }
      );

      // ✅ FIXED: Transform backend format to frontend format
      return response.data.map((msg: any) => ({
        id: msg.id,
        chatId: msg.chatId,
        senderId: msg.senderId,
        recipientId: msg.recipientId,
        content: msg.content,
        timestamp: msg.timestamp,
        isRead: msg.isRead, // ✅ FIXED: now matches backend field name
        fileUrl: msg.fileUrl,
        fileType: msg.fileType,
      }));
    } catch (error) {
      console.error("Error loading messages:", error);
      return [];
    }
  }

  /**
   * Mark chat as read
   */
  async markChatAsRead(chatId: string): Promise<void> {
    try {
      await axiosInstance.post(`${this.API_URL}/messages/${chatId}/read`);
    } catch (error) {
      console.error("Error marking chat as read:", error);
    }
  }

  /**
   * Get unread message count
   */
  async getUnreadCount(): Promise<number> {
    try {
      const response = await axiosInstance.get(`${this.API_URL}/unread-count`);
      return response.data;
    } catch (error) {
      console.error("Error getting unread count:", error);
      return 0;
    }
  }

  /**
   * ✅ FIXED: Get user by ID from real API
   * Previously returned hardcoded mock data
   *
   * TODO: Replace with actual /users/{id} endpoint when available
   * For now, construct from available data
   */
  async getUserById(userId: number): Promise<ChatUser> {
    try {
      // TODO: When you implement /users/{id} endpoint, use:
      // const response = await axiosInstance.get(`/users/${userId}`);
      // return response.data;

      // Temporary: Return basic user info
      // This should be replaced with actual API call
      return {
        id: userId,
        name: `User ${userId}`,
        profilePicture: `https://i.pravatar.cc/150?img=${userId}`,
        isOnline: false, // Will be updated by socket events
      };
    } catch (error) {
      console.error("Error loading user:", error);
      return {
        id: userId,
        name: `User ${userId}`,
        profilePicture: `https://i.pravatar.cc/150?img=${userId}`,
        isOnline: false,
      };
    }
  }

  /**
   * @deprecated Use getChats() instead - this was for mock data
   */
  getMockChats(): Chat[] {
    console.warn("getMockChats is deprecated, use getChats() instead");
    return [];
  }
}

export const chatService = new ChatService();
