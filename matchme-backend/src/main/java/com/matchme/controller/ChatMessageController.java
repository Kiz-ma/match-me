package com.matchme.controller;

import com.matchme.dto.ChatMessageDto;
import com.matchme.dto.ChatSummaryDto;
import com.matchme.dto.SendMessageRequest;
import com.matchme.entity.ChatMessage;
import com.matchme.security.UserDetailsImpl;
import com.matchme.service.ChatMessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:3000")
public class ChatMessageController {

    private final ChatMessageService chatMessageService;

    @Autowired
    public ChatMessageController(ChatMessageService chatMessageService) {
        this.chatMessageService = chatMessageService;
    }

    //Get chat list with metadata (last message, unread count, etc.)
    @GetMapping("/list")
    public ResponseEntity<List<ChatSummaryDto>> getChatList(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        //ADD DEBUG LOGGING
        System.out.println("🔍 /api/chat/list called");
        System.out.println("🔍 User: " + (userDetails != null ? userDetails.getUserId() : "NULL"));

        if (userDetails == null) {
            System.out.println("❌ UserDetails is NULL - authentication failed!");
            return ResponseEntity.status(403).build();
        }

        List<ChatSummaryDto> chats = chatMessageService.getUserChatList(userDetails.getUserId());
        return ResponseEntity.ok(chats);
    }

    //Get messages with pagination + security check
    @GetMapping("/messages/{chatId}")
    public ResponseEntity<List<ChatMessageDto>> getMessages(
            @PathVariable String chatId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        // Security check: verify user is part of this chat
        if (!chatMessageService.isUserInChat(chatId, userDetails.getUserId())) {
            return ResponseEntity.notFound().build();
        }

        List<ChatMessageDto> messages = chatMessageService.getMessagesPaginated(chatId, page, size);
        return ResponseEntity.ok(messages);
    }

    // Save a message (called by Socket.io backend)
    @PostMapping("/messages")
    public ResponseEntity<ChatMessageDto> saveMessage(
            @RequestBody SendMessageRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        // Sender ID comes from authenticated user, not request
        ChatMessageDto saved = chatMessageService.saveMessage(request, userDetails.getUserId());
        return ResponseEntity.ok(saved);
    }

    //Mark chat as read with security check
    @PostMapping("/messages/{chatId}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable String chatId,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        // Security check: verify user is part of this chat
        if (!chatMessageService.isUserInChat(chatId, userDetails.getUserId())) {
            return ResponseEntity.notFound().build();
        }

        chatMessageService.markChatAsRead(chatId, userDetails.getUserId());
        return ResponseEntity.ok().build();
    }

    // Get unread message count
    @GetMapping("/unread-count")
    public ResponseEntity<Long> getUnreadCount(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        Long count = chatMessageService.getUnreadCount(userDetails.getUserId());
        return ResponseEntity.ok(count);
    }

    // Use /list instead (keeping for backwards compatibility)
    @GetMapping("/my-chats")
    public ResponseEntity<List<String>> getMyChats(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {

        List<String> chats = chatMessageService.getUserChatIds(userDetails.getUserId());
        return ResponseEntity.ok(chats);
    }
}