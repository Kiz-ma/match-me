package com.matchme.controller;


import com.matchme.dto.UserProfileDto;
import com.matchme.dto.UserProfileUpdateDto;
import com.matchme.dto.UserRegistrationDto;
import com.matchme.entity.User;
import com.matchme.repository.UserRepository;
import com.matchme.security.PermissionChecker;
import com.matchme.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;



@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    @Autowired
    private PermissionChecker permissionChecker;

    public UserController(UserService userService, UserRepository userRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody UserRegistrationDto dto) {
        User user = userService.registerUser(dto);
        return ResponseEntity.ok(new UserProfileDto(user.getUserProfile()));
    }



    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id, Principal principal) {
        // check if user is logged in
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Current user does not exist.");
        }

        // load the full User entity from email
        String email = principal.getName();
        User currentUser = userService.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Current user does not exist."));

        // permission check
        if (!permissionChecker.canAccessUser(currentUser, id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Permission denied.");
        }

        // get the target user
        User target = userService.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found."));

        // return profile DTO
        return ResponseEntity.ok(new UserProfileDto(target.getUserProfile()));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @RequestBody UserProfileUpdateDto dto,
            Principal principal) {

        String email = principal.getName();

        User currentUser = userService.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if(!permissionChecker.canAccessUser(currentUser, id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Permission denied.");
        }

    User updated = userService.updateUserProfile(id, dto);
    return ResponseEntity.ok(new UserProfileDto(updated.getUserProfile()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            Principal principal) {

        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not logged in.");
        }

        String email = principal.getName();
        User currentUser = userService.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!permissionChecker.canAccessUser(currentUser, id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Permission denied.");
        }
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

}
