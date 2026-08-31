package com.matchme.controller;

import com.matchme.dto.ChatMessageDto;
import com.matchme.entity.User;
import com.matchme.entity.UserProfile;
import com.matchme.entity.UserPreferences;
import com.matchme.security.UserDetailsImpl;
import com.matchme.service.ConnectionService;
import com.matchme.service.MatchService;
import com.matchme.service.MessagePublisher;
import com.matchme.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.graphql.data.method.annotation.SchemaMapping;
import org.springframework.graphql.data.method.annotation.SubscriptionMapping;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import reactor.core.publisher.Flux;

import java.util.List;

@Controller
@RequiredArgsConstructor
public class UserGraphQLController {

    private final UserService userService;
    private final MatchService matchService;
    private final ConnectionService connectionService;
    private final MessagePublisher messagePublisher;

    @QueryMapping
    public User user(@Argument Long id) {
        return userService.findById(id).orElse(null);
    }

    @QueryMapping
    public UserProfile profile(@Argument Long id) {
        return userService.findById(id).map(User::getUserProfile).orElse(null);
    }

    @QueryMapping
    public UserPreferences bio(@Argument Long id) {
        return userService.findById(id).map(User::getUserPreferences).orElse(null);
    }

    @QueryMapping
    public User me() {
        return getCurrentUser();
    }

    @QueryMapping
    public UserProfile myProfile() {
        User user = getCurrentUser();
        return user != null ? user.getUserProfile() : null;
    }

    @QueryMapping
    public UserPreferences myBio() {
        User user = getCurrentUser();
        return user != null ? user.getUserPreferences() : null;
    }

    @QueryMapping
    public List<User> recommendations() {
        User user = getCurrentUser();
        if (user == null)
            return List.of();

        List<User> candidates = userService.findMatchCandidates(user.getId());
        var currentUserDto = userService.findUserForMatching(user.getId());

        List<MatchService.ScoredMatch> scoredMatches = matchService.findMatches(currentUserDto, candidates, 20, 0,
                null);
        return scoredMatches.stream().map(MatchService.ScoredMatch::getUser).toList();
    }

    @QueryMapping
    public List<User> connections() {
        User user = getCurrentUser();
        if (user == null)
            return List.of();
        return connectionService.getConnectedUsers(user.getId());
    }

    @SchemaMapping(typeName = "User", field = "bio")
    public UserPreferences getBio(User user) {
        return user.getUserPreferences();
    }

    @SchemaMapping(typeName = "User", field = "profile")
    public UserProfile getProfile(User user) {
        return user.getUserProfile();
    }

    @SchemaMapping(typeName = "User", field = "name")
    public String getName(User user) {
        UserProfile p = user.getUserProfile();
        if (p == null)
            return user.getUsername();
        String name = "";
        if (p.getFirstName() != null)
            name += p.getFirstName();
        if (p.getLastName() != null)
            name += (name.isEmpty() ? "" : " ") + p.getLastName();
        return name.isEmpty() ? user.getUsername() : name;
    }

    @SchemaMapping(typeName = "User", field = "profilePicture")
    public String getProfilePicture(User user) {
        return user.getUserProfile() != null ? user.getUserProfile().getProfilePictureUrl() : null;
    }

    @SchemaMapping(typeName = "Bio", field = "user")
    public User getBioUser(UserPreferences bio) {
        return bio.getUser();
    }

    @SchemaMapping(typeName = "Profile", field = "user")
    public User getProfileUser(UserProfile profile) {
        return profile.getUser();
    }

    @SubscriptionMapping
    public Flux<ChatMessageDto> newMessage(@Argument Long userId) {
        return messagePublisher.getMessages(userId);
    }

    private User getCurrentUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetailsImpl userDetails) {
            return userService.findById(userDetails.getUserId()).orElse(null);
        }
        return null;
    }
}
