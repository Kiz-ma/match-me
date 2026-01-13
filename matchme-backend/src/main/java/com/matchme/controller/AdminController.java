package com.matchme.controller;

import com.matchme.dto.UserProfileDto;
import com.matchme.dto.UserProfileUpdateDto;
import com.matchme.entity.User;
import com.matchme.security.PermissionChecker;
import com.matchme.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@RestController
@RequestMapping("/api/admin/users")
public class AdminController {

    private final UserService userService;
    private final PermissionChecker permissionChecker;

    @Autowired
    public AdminController(UserService userService, PermissionChecker permissionChecker) {
        this.userService = userService;
        this.permissionChecker = permissionChecker;
    }

    private User requireAdmin(Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not logged in");
        }

        User admin = userService.findByEmail(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No such user"));

        if (!admin.isAdmin()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Permission denied");
        }

        return admin;
    }

    // ADMIN - GET ANY USER PROFILE
    @CrossOrigin(origins = "http://localhost:3000")
    @GetMapping("/{id}")
    public ResponseEntity<?> getUserAsAdmin(@PathVariable Long id, Principal principal) {
        requireAdmin(principal);

        User target = userService.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "user not found"));

        return ResponseEntity.ok(new UserProfileDto(target.getUserProfile()));
    }

    // ADMIN - UPDATE ANY USER
    @CrossOrigin(origins = "http://localhost:3000")
    @PatchMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateUserAsAdmin(
            @PathVariable Long id,
            @RequestPart("data") UserProfileUpdateDto dto, // Changed to RequestPart
            @RequestPart(value = "image", required = false) MultipartFile image, // Added file support
            Principal principal) {

        requireAdmin(principal);

        // Now both methods call the same service signature:
        User updated = userService.updateUserProfile(id, dto, image);

        return ResponseEntity.ok(new UserProfileDto(updated.getUserProfile()));
    }

    // ADMIN - DELETE ANY USER
    @CrossOrigin(origins = "http://localhost:3000")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUserAsAdmin(
            @PathVariable Long id,
            Principal principal) {
        requireAdmin(principal);

        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
