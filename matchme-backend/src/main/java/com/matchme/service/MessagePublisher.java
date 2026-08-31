package com.matchme.service;

import com.matchme.dto.ChatMessageDto;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Sinks;

@Service
public class MessagePublisher {

    private final Sinks.Many<ChatMessageDto> sink = Sinks.many().multicast().onBackpressureBuffer();

    public void publish(ChatMessageDto message) {
        sink.tryEmitNext(message);
    }

    public Flux<ChatMessageDto> getMessages(Long userId) {
        return sink.asFlux()
                .filter(msg -> msg.getRecipientId().equals(userId));
    }
}
