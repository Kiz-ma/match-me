package com.matchme.service;

import com.matchme.dto.ChatMessageDto;
import com.matchme.dto.ChatSummaryDto;
import com.matchme.dto.SendMessageRequest;
import com.matchme.entity.ChatMessage;
import com.matchme.repository.ChatMessageRepository;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;

    @Autowired
    public ChatMessageService(ChatMessageRepository chatMessageRepository) {
        this.chatMessageRepository = chatMessageRepository;
    }


    public List<ChatSummaryDto> getUserChatList(Long userId) {
        try {
            // Get all chat IDs for the user
            List<String> chatIds = chatMessageRepository.findChatIdsByUserId(userId);

            List<ChatSummaryDto> chatSummaries = new ArrayList<>();

            for (String chatId : chatIds) {
                // Get last message for each chat
                List<ChatMessage> lastMessage = chatMessageRepository
                        .findByChatIdOrderByTimestampDesc(chatId, PageRequest.of(0, 1));

                if (!lastMessage.isEmpty()) {
                    ChatMessage last = lastMessage.get(0);

                    // Get unread count for this chat
                    Long unreadCount = chatMessageRepository
                            .countUnreadMessagesByChatIdAndRecipient(chatId, userId);

                    // Extract participants from chat ID (format: "chat_userId1_userId2")
                    List<Long> participants = extractParticipants(chatId);

                    ChatSummaryDto summary = ChatSummaryDto.builder()
                            .chatId(chatId)
                            .participants(participants)
                            .lastMessage(last.getContent()) 
                            .updatedAt(last.getTimestamp())
                            .unreadCount(unreadCount)
                            .build();

                    chatSummaries.add(summary);
                }
            }

            // Sort by most recent first
            chatSummaries.sort((a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt()));

            log.info("Retrieved {} chats for user {}", chatSummaries.size(), userId);
            return chatSummaries;

        } catch (Exception e) {
            log.error("Error getting chat list for user {}", userId, e);
            return Collections.emptyList();
        }
    }


    public boolean isUserInChat(String chatId, Long userId) {
        List<Long> participants = extractParticipants(chatId);
        return participants.contains(userId);
    }


    public List<ChatMessageDto> getMessagesPaginated(String chatId, int page, int size) {
        try {

            Pageable pageable = PageRequest.of(page, size, Sort.by("timestamp").descending());

            Page<ChatMessage> messagePage = chatMessageRepository.findByChatId(chatId, pageable);

            List<ChatMessageDto> messages = messagePage.getContent()
                    .stream()
                    .map(this::toDto)
                    .collect(Collectors.toList());


            Collections.reverse(messages);

            log.info("Retrieved {} messages for chatId: {} (page {}, size {})",
                    messages.size(), chatId, page, size);

            return messages;

        } catch (Exception e) {
            log.error("Error retrieving messages for chatId: {}", chatId, e);
            return Collections.emptyList();
        }
    }


    public ChatMessageDto saveMessage(SendMessageRequest request, Long senderId) {
        ChatMessage message = ChatMessage.builder()
                .chatId(request.getChatId())
                .senderId(senderId)
                .recipientId(request.getRecipientId())
                .content(request.getContent())
                .timestamp(LocalDateTime.now())
                .isRead(false)
                .fileUrl(request.getFileUrl())
                .fileType(request.getFileType())
                .build();

        ChatMessage saved = chatMessageRepository.save(message);
        return toDto(saved);
    }


    @Deprecated
    public List<ChatMessageDto> getMessagesByChatId(String chatId) {
        return chatMessageRepository.findByChatIdOrderByTimestampAsc(chatId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }


    @Transactional
    public void markChatAsRead(String chatId, Long userId) {
        chatMessageRepository.markChatAsRead(chatId, userId);
    }

    public Long getUnreadCount(Long userId) {
        return chatMessageRepository.countUnreadMessagesByUserId(userId);
    }


    @Deprecated
    public List<String> getUserChatIds(Long userId) {
        return chatMessageRepository.findChatIdsByUserId(userId);
    }

    private List<Long> extractParticipants(String chatId) {
        try {
            // New format: "chat_userId1_userId2"
            if (chatId.contains("_")) {
                String[] parts = chatId.split("_");
                List<Long> participants = new ArrayList<>();
                for (int i = 1; i < parts.length; i++) {
                    try {
                        participants.add(Long.parseLong(parts[i]));
                    } catch (NumberFormatException e) {
                        // Skip non-numeric parts
                    }
                }
                return participants;
            }

            List<ChatMessage> messages = chatMessageRepository
                    .findByChatIdOrderByTimestampAsc(chatId);

            if (!messages.isEmpty()) {
                Set<Long> participantSet = new HashSet<>();
                for (ChatMessage msg : messages) {
                    participantSet.add(msg.getSenderId());
                    participantSet.add(msg.getRecipientId());
                }
                return new ArrayList<>(participantSet);
            }

        } catch (Exception e) {
            log.warn("Error extracting participants from chatId: {}", chatId, e);
        }

        return Collections.emptyList();
    }


    private ChatMessageDto toDto(ChatMessage message) {
        return ChatMessageDto.builder()
                .id(message.getId())
                .chatId(message.getChatId())
                .senderId(message.getSenderId())
                .recipientId(message.getRecipientId())
                .content(message.getContent())
                .timestamp(message.getTimestamp())
                .isRead(message.getIsRead()) 
                .fileUrl(message.getFileUrl())
                .fileType(message.getFileType())
                .build();
    }
}