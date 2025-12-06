package com.matchme.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;
import java.util.List;

@Getter
@Setter
public class UserProfileUpdateDto {

    // personal info
    private String firstName;
    private String lastName;
    private Date dateOfBirth;

    // account info
    private String username;
    private String email;
    private String password;

    // movie-related preferences
    private List<String> favoriteGenres;
    private List<String> dislikedGenres;
    private List<Long> favoriteActors;
    private List<Long> dislikedActors;
    private List<Long> favoriteDirectors;
    private List<Long> dislikedDirectors;
    private List<Long> favoriteMovies;
    private List<Long> dislikedMovies;
    private List<Long> watchlist; // movie titles or IDs
}
