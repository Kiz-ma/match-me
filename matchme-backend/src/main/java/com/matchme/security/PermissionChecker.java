package com.matchme.security;

import com.matchme.entity.User;
import org.springframework.stereotype.Service;

@Service
public class PermissionChecker {

    public boolean canAccessUser(User currentUser, Long targetUserId) {
        if (currentUser.isAdmin()) return true;
        return currentUser.getId() == targetUserId;
    }
}
