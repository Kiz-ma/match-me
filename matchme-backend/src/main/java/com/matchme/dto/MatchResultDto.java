// src/main/java/com/matchme/dto/MatchResultDto.java

package com.matchme.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class MatchResultDto {

    private boolean mutualMatch;
    private String message;

    
    private Long matchId;

    private Long targetUserId;

    private String chatId;

}