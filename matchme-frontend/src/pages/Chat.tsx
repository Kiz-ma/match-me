import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { chatService } from "../services/chatService";
import { useSocket } from "../contexts/SocketContext";
import { SocketEvents } from "../types/chat.types";
import type { Chat, Message, ChatUser } from "../types/chat.types";

function ChatPage() {
  const { chatId } = useParams<{ chatId?: string }>();
  const navigate = useNavigate();
  const { socket, isConnected } = useSocket();

  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());

  const [currentPage, setCurrentPage] = useState(0);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const currentUserId = parseInt(localStorage.getItem("user") || "1");


  const isLoadingRef = useRef(false);


  useEffect(() => {
    loadChats();
  }, []);


  useEffect(() => {
    if (chatId) {
      loadChatById(chatId);
    } else {
      // Clear selection when no chatId
      setSelectedChat(null);
      setMessages([]);
      setSelectedUser(null);
    }
  }, [chatId]); 

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  //Load older messages when scrolling to top
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      // Check if scrolled to top (within 50px)
      if (container.scrollTop < 50 && hasMoreMessages && !loadingOlder) {
        loadOlderMessages();
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [hasMoreMessages, loadingOlder, selectedChat]);

  //Socket event listeners with proper dependencies
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
      console.log("📨 Received new message:", message);

      //If message is for current chat, add it
      if (message.chatId === chatId) {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.find((m) => m.id === message.id)) {
            return prev;
          }
          return [...prev, message];
        });
      }

      // Update chat list with new last message
      setChats((prevChats): Chat[] => {
        return prevChats
          .map((chat): Chat => {
            if (chat.id === message.chatId) {
              return {
                ...chat,
                lastMessage: message.content,
                updatedAt: message.timestamp,
                unreadCount:
                  message.senderId !== currentUserId &&
                  message.chatId !== chatId
                    ? chat.unreadCount + 1
                    : chat.unreadCount,
              };
            }
            return chat;
          })
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
      });
    };

    // Handle user coming online
    const handleUserOnline = (data: { userId: number }) => {
      console.log("🟢 User came online:", data.userId);
      console.log("📊 Current onlineUsers before:", Array.from(onlineUsers));

      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.add(data.userId);
        console.log("📊 Updated onlineUsers:", Array.from(updated));
        return updated;
      });

      // Update selected user if it's them
      setSelectedUser((prev) => {
        if (prev && prev.id === data.userId) {
          console.log("✅ Updating selected user to ONLINE:", prev.name);
          return { ...prev, isOnline: true };
        }
        return prev;
      });
    };

    // Handle user going offline
    const handleUserOffline = (data: { userId: number }) => {
      console.log("⚫ User went offline:", data.userId);
      console.log("📊 Current onlineUsers before:", Array.from(onlineUsers));

      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        updated.delete(data.userId);
        console.log("📊 Updated onlineUsers:", Array.from(updated));
        return updated;
      });

      // Update selected user if it's them
      setSelectedUser((prev) => {
        if (prev && prev.id === data.userId) {
          console.log("⚫ Updating selected user to OFFLINE:", prev.name);
          return { ...prev, isOnline: false };
        }
        return prev;
      });
    };

    // Handle typing indicator
    const handleUserTyping = (data: { chatId: string; userId: number }) => {
      if (data.chatId === chatId && data.userId !== currentUserId) {
        setIsTyping(true);
      }
    };

    // Handle stopped typing
    const handleUserStoppedTyping = (data: {
      chatId: string;
      userId: number;
    }) => {
      if (data.chatId === chatId && data.userId !== currentUserId) {
        setIsTyping(false);
      }
    };

    // Register all event listeners
    socket.on(SocketEvents.NEW_MESSAGE, handleNewMessage);
    socket.on("user_online", handleUserOnline);
    socket.on("user_offline", handleUserOffline);
    socket.on("user_typing", handleUserTyping);
    socket.on("user_stopped_typing", handleUserStoppedTyping);

    // Cleanup when component unmounts
    return () => {
      socket.off(SocketEvents.NEW_MESSAGE, handleNewMessage);
      socket.off("user_online", handleUserOnline);
      socket.off("user_offline", handleUserOffline);
      socket.off("user_typing", handleUserTyping);
      socket.off("user_stopped_typing", handleUserStoppedTyping);
    };
  }, [socket, chatId, currentUserId]); 


  const loadChats = async () => {
    try {
      setLoading(true);
      const chatsData = await chatService.getChats(); 
      setChats(chatsData);
    } catch (error) {
      console.error("Error loading chats:", error);
    } finally {
      setLoading(false);
    }
  };


  const loadChatById = async (chatId: string) => {

    if (isLoadingRef.current) {
      console.log("Already loading, skipping...");
      return;
    }

    isLoadingRef.current = true;
    setIsLoadingMessages(true);

    try {

      let chatList = chats;
      if (chatList.length === 0) {
        chatList = await chatService.getChats();
        setChats(chatList);
      }

      // Find chat from list
      const chat = chatList.find((c) => c.id === chatId);

      if (!chat) {
        console.error("Chat not found:", chatId);
        return;
      }

      setSelectedChat(chat);

      // Load user info with online status
      const otherUserId = chat.participants.find((p) => p !== currentUserId);
      if (otherUserId) {
        const userData = await chatService.getUserById(otherUserId);
        //Set online status from global state
        userData.isOnline = onlineUsers.has(otherUserId);
        setSelectedUser(userData);
      }

      // Load messages from database (page 0 - newest 20)
      const dbMessages = await chatService.getMessages(chatId, 0, 20);
      setMessages(dbMessages);

      // Reset pagination state
      setCurrentPage(0);
      setHasMoreMessages(dbMessages.length === 20); 

      // Mark chat as read
      await chatService.markChatAsRead(chatId);

      // Clear unread count in UI
      setChats((prevChats) =>
        prevChats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
      );
    } catch (error) {
      console.error("Error loading messages:", error);
      setMessages([]);
    } finally {
      setIsLoadingMessages(false);
      isLoadingRef.current = false;
    }
  };


  const loadOlderMessages = async () => {
    if (!selectedChat || loadingOlder || !hasMoreMessages) return;

    setLoadingOlder(true);
    const container = messagesContainerRef.current;
    const previousScrollHeight = container?.scrollHeight || 0;

    try {
      const nextPage = currentPage + 1;
      console.log(`📜 Loading page ${nextPage} of older messages...`);

      const olderMessages = await chatService.getMessages(
        selectedChat.id,
        nextPage,
        20
      );

      if (olderMessages.length === 0) {
        // No more messages
        setHasMoreMessages(false);
        console.log("✅ No more messages to load");
      } else {
        // Prepend older messages to the beginning
        setMessages((prev) => [...olderMessages, ...prev]);
        setCurrentPage(nextPage);

        // Check if there might be more
        if (olderMessages.length < 20) {
          setHasMoreMessages(false);
        }

        console.log(`✅ Loaded ${olderMessages.length} older messages`);

        // Maintain scroll position after adding messages
        setTimeout(() => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            container.scrollTop = newScrollHeight - previousScrollHeight;
          }
        }, 0);
      }
    } catch (error) {
      console.error("Error loading older messages:", error);
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleChatClick = (chat: Chat) => {
    navigate(`/chat/${chat.id}`);
  };

  // Handle input change and emit typing events
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);

    if (socket && selectedChat && selectedUser) {
      // Emit typing event
      socket.emit("start_typing", {
        chatId: selectedChat.id,
        recipientId: selectedUser.id,
      });

      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to emit stopped typing after 1 second
      typingTimeoutRef.current = window.setTimeout(() => {
        socket.emit("stop_typing", {
          chatId: selectedChat.id,
          recipientId: selectedUser.id,
        });
      }, 1000);
    }
  };

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !socket || !selectedChat || !selectedUser) {
      return;
    }

    try {
      setSending(true);

      // Emit message through Socket.io
      socket.emit("send_message", {
        chatId: selectedChat.id,
        recipientId: selectedUser.id,
        content: messageInput.trim(),
      });

      // Clear input
      setMessageInput("");

      // Stop typing indicator
      socket.emit("stop_typing", {
        chatId: selectedChat.id,
        recipientId: selectedUser.id,
      });
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex h-screen">
          {/* Chat List Sidebar */}
          <div className="w-1/3 border-r-4 border-black flex flex-col">
            <div className="p-4 border-b-4 border-black bg-white">
              <h2
                className="text-3xl font-bold"
                style={{ fontFamily: "impact" }}
              >
                CHATS
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div
                  className="p-4 text-center"
                  style={{ fontFamily: "impact" }}
                >
                  Loading chats...
                </div>
              ) : chats.length === 0 ? (
                <div
                  className="p-4 text-center"
                  style={{ fontFamily: "impact" }}
                >
                  No chats yet
                </div>
              ) : (
                chats.map((chat) => {
                  const otherUserId = chat.participants.find(
                    (p) => p !== currentUserId
                  );
                  return (
                    <ChatListItem
                      key={chat.id}
                      chat={chat}
                      currentUserId={currentUserId}
                      isSelected={selectedChat?.id === chat.id}
                      onClick={() => handleChatClick(chat)}
                      isUserOnline={
                        otherUserId ? onlineUsers.has(otherUserId) : false
                      }
                    />
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Window */}
          {selectedChat && selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="flex-1 flex flex-col">
                <div className="p-4 border-b-4 border-black bg-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full border-2 border-black overflow-hidden">
                      <img
                        src={selectedUser.profilePicture}
                        alt={selectedUser.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3
                        className="text-2xl font-bold"
                        style={{ fontFamily: "impact" }}
                      >
                        {selectedUser.name}
                      </h3>
                      {selectedUser.isOnline ? (
                        <p
                          className="text-sm text-green-600"
                          style={{ fontFamily: "impact" }}
                        >
                          🟢 ONLINE
                        </p>
                      ) : (
                        <p
                          className="text-sm text-gray-500"
                          style={{ fontFamily: "impact" }}
                        >
                          ⚫ OFFLINE
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Messages Area */}
                <div
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
                >
                  {isLoadingMessages ? (
                    <div className="flex items-center justify-center h-full">
                      <p style={{ fontFamily: "impact" }} className="text-xl">
                        Loading messages...
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Loading older messages indicator */}
                      {loadingOlder && (
                        <div className="flex justify-center p-2">
                          <p
                            style={{ fontFamily: "impact" }}
                            className="text-sm text-gray-500"
                          >
                            Loading older messages...
                          </p>
                        </div>
                      )}

                      {/* Show message if no more messages */}
                      {!hasMoreMessages && messages.length > 20 && (
                        <div className="flex justify-center p-2">
                          <p
                            style={{ fontFamily: "impact" }}
                            className="text-xs text-gray-400"
                          >
                            • Beginning of conversation •
                          </p>
                        </div>
                      )}

                      {messages.map((message) => (
                        <MessageBubble
                          key={message.id}
                          message={message}
                          isOwn={message.senderId === currentUserId}
                        />
                      ))}

                      {/* Typing indicator */}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="bg-white p-3 border-4 border-black">
                            <p
                              style={{ fontFamily: "impact" }}
                              className="text-sm text-gray-600"
                            >
                              typing...
                            </p>
                          </div>
                        </div>
                      )}

                      <div ref={messagesEndRef} />
                    </>
                  )}
                </div>

                {/* Input Area */}
                <div className="border-t-4 border-black p-4 bg-white">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={handleInputChange}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      disabled={sending || !isConnected}
                      className="flex-1 border-4 border-black p-3 text-lg disabled:bg-gray-100"
                      style={{ fontFamily: "impact" }}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || sending || !isConnected}
                      className="bg-black text-white px-8 py-3 hover:bg-gray-800 border-4 border-black disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                      style={{ fontFamily: "impact" }}
                    >
                      {sending ? "SENDING..." : "SEND"}
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <p
                  className="text-3xl text-gray-400 mb-2"
                  style={{ fontFamily: "impact" }}
                >
                  Select a chat to start messaging
                </p>
                <p
                  className="text-lg text-gray-500"
                  style={{ fontFamily: "impact" }}
                >
                  Choose a conversation from the left
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Chat List Item Component
interface ChatListItemProps {
  chat: Chat;
  currentUserId: number;
  isSelected: boolean;
  onClick: () => void;
  isUserOnline: boolean;
}

function ChatListItem({
  chat,
  currentUserId,
  isSelected,
  onClick,
  isUserOnline,
}: ChatListItemProps) {
  const [user, setUser] = useState<ChatUser | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const otherUserId = chat.participants.find((p) => p !== currentUserId);
      if (otherUserId) {
        const userData = await chatService.getUserById(otherUserId);
        setUser(userData);
      }
    };
    loadUser();
  }, [chat, currentUserId]);

  if (!user) return null;

  return (
    <div
      onClick={onClick}
      className={`p-4 cursor-pointer hover:bg-gray-100 transition ${
        isSelected ? "bg-gray-200" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-14 h-14 rounded-full border-2 border-black overflow-hidden flex-shrink-0">
            <img
              src={user.profilePicture}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Online indicator */}
          {isUserOnline && (
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <p
              className="font-bold text-lg truncate"
              style={{ fontFamily: "impact" }}
            >
              {user.name}
            </p>
            {chat.unreadCount > 0 && (
              <span className="bg-black text-white text-xs px-2 py-1 rounded-full ml-2">
                {chat.unreadCount}
              </span>
            )}
          </div>


          {chat.lastMessage && (
            <p
              className="text-sm text-gray-600 truncate"
              style={{ fontFamily: "impact" }}
            >
              {chat.lastMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// Message Bubble Component
interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24 && date.getDate() === now.getDate()) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
    }

    if (diffInHours < 168) {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      });
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[70%] p-3 border-4 border-black ${
          isOwn ? "bg-lime-400" : "bg-white"
        }`}
      >
        <p style={{ fontFamily: "impact" }} className="text-lg break-words">
          {message.content}
        </p>
        <p
          style={{ fontFamily: "impact" }}
          className="text-xs text-gray-600 mt-1"
        >
          {formatTimestamp(message.timestamp)}
        </p>
      </div>
    </div>
  );
}

export default ChatPage;
