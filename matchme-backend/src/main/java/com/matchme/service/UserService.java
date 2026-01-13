package com.matchme.service;

import com.matchme.dto.MatchUserDto;
import com.matchme.enums.Role;
import com.matchme.dto.UserProfileUpdateDto;
import com.matchme.dto.UserRegistrationDto;
import com.matchme.entity.User;
import com.matchme.entity.UserPreferences;
import com.matchme.entity.UserProfile;
import com.matchme.exception.NotFoundException;
import com.matchme.repository.ConnectionStatusRepository;
import com.matchme.repository.UserInteractionRepository;
import com.matchme.repository.UserPreferencesRepository;
import com.matchme.repository.UserRepository;
import com.matchme.security.UserDetailsImpl;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.http.MediaType;


import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.*;

@Service
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ConnectionStatusRepository connectionStatusRepository;
    private final UserInteractionRepository userInteractionRepository;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            ConnectionStatusRepository connectionStatusRepository
            , UserInteractionRepository userInteractionRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.connectionStatusRepository = connectionStatusRepository;
        this.userInteractionRepository = userInteractionRepository;
    }

    public List<User> findMatchCandidates(Long currentUserId) {

        List<Long> excludedFromStatus = connectionStatusRepository.findExcludedUserIds(currentUserId);

        List<Long> excludedFromInteraction = userInteractionRepository.findTargetIdsBySourceId(currentUserId);

        Set<Long> excludedIdsSet = new HashSet<>(excludedFromStatus);
        excludedIdsSet.addAll(excludedFromInteraction);

        excludedIdsSet.add(currentUserId);
        List<Long> finalExcludedIds = excludedIdsSet.stream().toList();

        return userRepository.findCandidatesForMatching(currentUserId, finalExcludedIds);
    }

    @Transactional
    public MatchUserDto findUserForMatching(Long currentUserId) {
        User user = userRepository.findByIdEagerly(currentUserId)
                .orElseThrow(() -> new NotFoundException("User not found for matching."));

        UserPreferences prefs = user.getUserPreferences();

        if (prefs == null) {
            return new MatchUserDto(user.getId(), null, null, null, null, null,
                    null, null, null, null, null, null);
        }

        return new MatchUserDto(
                user.getId(),

                // --- Favorite Lists ---
                prefs.getFavoriteMovies(),
                prefs.getFavoriteGenres(),
                prefs.getFavoriteDecades(),
                prefs.getFavoriteActors(),
                prefs.getFavoriteDirectors(),

                // --- Disliked Lists ---
                prefs.getDislikedMovies(),
                prefs.getDislikedGenres(),
                prefs.getDislikedDecades(),
                prefs.getDislikedActors(),
                prefs.getDislikedDirectors(),

                // --- Location ---
                prefs.getLocation()
        );
    }

    public User saveUser(User user) {
        String rawPassword = user.getPassword();
        String hashedPassword = passwordEncoder.encode(rawPassword);
        user.setPassword(hashedPassword);

        return userRepository.save(user);
    }

    @Transactional
    public User registerUser(UserRegistrationDto dto) {
        if (existsByEmail(dto.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        }

        User user = User.builder()
                .email(dto.getEmail())
                .username(dto.getUsername())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role(Role.USER)
                .build();

        UserProfile profile = UserProfile.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .dateOfBirth(dto.getDateOfBirth())
                .user(user)
                .build();

        user.setUserProfile(profile);

        return userRepository.save(user);
    }


    public UserProfile getOrCreateUserProfile(User user) {
        if(user.getUserProfile() == null) {
            UserProfile userProfile = UserProfile.builder()
                    .user(user)
                    .build();

            user.setUserProfile(userProfile);
        }
        return user.getUserProfile();
    }

    @Transactional
    public List<User> findAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Override
    public UserDetails loadUserByUsername(String username){
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("Username not found"));

        return new UserDetailsImpl(user);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    @Transactional
    public User updateUserProfile(Long id, UserProfileUpdateDto dto, MultipartFile imageFile) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        UserProfile profile = getOrCreateUserProfile(user);

        // --- 1. Handle the physical file ---
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                // Folder where images will live
                String uploadDir = "user-photos/";
                Path uploadPath = Paths.get(uploadDir);
                if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);

                // Generate randomized filename: UUID + extension
                String originalName = imageFile.getOriginalFilename();
                String extension = originalName != null ? originalName.substring(originalName.lastIndexOf(".")) : ".jpg";
                String randomFilename = UUID.randomUUID().toString() + extension;

                // Save the file to the 'user-photos' directory
                Path filePath = uploadPath.resolve(randomFilename);
                Files.copy(imageFile.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

                // Save ONLY the filename string to the database
                profile.setProfilePictureUrl(randomFilename);

            } catch (IOException e) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save profile picture.");
            }
        }

        if (dto.getDateOfBirth() != null && dto.getDateOfBirth().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date of birth cannot be in the future");
        }
        if (dto.getUsername() != null && dto.getUsername().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username cannot be empty");
        }

        // --- personal info ---
        if (dto.getFirstName() != null) profile.setFirstName(dto.getFirstName());
        if (dto.getLastName() != null) profile.setLastName(dto.getLastName());
        if (dto.getDateOfBirth() != null) profile.setDateOfBirth(dto.getDateOfBirth());
        if(dto.getBio() != null) profile.setBio(dto.getBio());
        if (dto.getProfilePictureUrl() != null) profile.setProfilePictureUrl(dto.getProfilePictureUrl());


        // --- account info ---
        if (dto.getUsername() != null) user.setUsername(dto.getUsername());
        if (dto.getPassword() != null) user.setPassword(passwordEncoder.encode(dto.getPassword()));

        if (dto.getEmail() != null && !dto.getEmail().equals(user.getEmail())) {
            if (existsByEmail(dto.getEmail())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is already in use");
            }
            user.setEmail(dto.getEmail());
        }


        return userRepository.save(user);
    }


    @Transactional
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found");
        }
        userRepository.deleteById(id);
    }

}
