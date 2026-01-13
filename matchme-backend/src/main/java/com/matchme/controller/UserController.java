package com.matchme.controller;


import com.matchme.dto.UserProfileDto;
import com.matchme.dto.UserProfileUpdateDto;
import com.matchme.dto.UserRegistrationDto;
import com.matchme.entity.User;
import com.matchme.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;
import java.util.HashMap;

import java.security.Principal;



@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @CrossOrigin(origins = "http://localhost:3000")
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserRegistrationDto dto) {
        User user = userService.registerUser(dto);
        return ResponseEntity.ok().body(Map.of("message", "User registered successfully"));
    }

    @CrossOrigin(origins = "http://localhost:3000")
    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(Principal principal) {
        if (principal == null)
            return ResponseEntity.status(401).body("not logged in.");

        User user = userService.findByEmail(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found."));

        return ResponseEntity.ok(new UserProfileDto(user.getUserProfile()));
    }

    @CrossOrigin(origins = "http://localhost:3000")
    @PatchMapping(value = "/me", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateMyProfile(
            @RequestPart("data") UserProfileUpdateDto dto, // Changed from @RequestBody
            @RequestPart(value = "image", required = false) MultipartFile image, // The new file part
            Principal principal) {

        if (principal == null)
            return ResponseEntity.status(401).body("not logged in.");

        User currentUser = userService.findByEmail(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found."));

        // Pass both the DTO and the image to your service
        User updated = userService.updateUserProfile(currentUser.getId(), dto, image);

        return ResponseEntity.ok(new UserProfileDto(updated.getUserProfile()));
    }

    @CrossOrigin(origins = "http://localhost:3000")
    @DeleteMapping("/me")
    public ResponseEntity<?> deleteMyAccount(Principal principal) {
        if (principal == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "not logged in.");

        User currentUser = userService.findByEmail(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found"));

        userService.deleteUser(currentUser.getId());
        return ResponseEntity.noContent().build();
    }
}

