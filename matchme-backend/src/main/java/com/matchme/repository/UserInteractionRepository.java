package com.matchme.repository;

import com.matchme.entity.UserInteraction;
import com.matchme.enums.InteractionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserInteractionRepository extends JpaRepository<UserInteraction, Long> {

        @Query("SELECT ui.targetUser.id FROM UserInteraction ui WHERE ui.sourceUser.id = :sourceId")
        List<Long> findTargetIdsBySourceId(@Param("sourceId") Long sourceId);

        boolean existsBySourceUserIdAndTargetUserIdAndType(
                        Long sourceUserId,
                        Long targetUserId,
                        InteractionType type);

        @Query("SELECT ui.sourceUser.id FROM UserInteraction ui WHERE ui.targetUser.id = :targetId AND ui.type = :type")
        List<Long> findSourceIdsByTargetIdAndType(@Param("targetId") Long targetId,
                        @Param("type") InteractionType type);


        Optional<UserInteraction> findBySourceUserIdAndTargetUserId(
                        Long sourceUserId,
                        Long targetUserId);
}
