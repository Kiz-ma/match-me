package com.matchme.dto;

import com.matchme.entity.UserProfile;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class UserProfileDto {

    private Long id; // profile id
    private Long userId; // linked user's id

    // genres
    private List<String> favoriteGenres;
    private List<String> dislikedGenres;

    // movies
    private List<Long> favoriteMovies;
    private List<Long> dislikedMovies;

    // actors
    private List<Long> favoriteActors;
    private List<Long> dislikedActors;

    // directors
    private List<Long> favoriteDirectors;
    private List<Long> dislikedDirectors;

    // decades / eras
    private List<String> favoriteDecades;
    private List<String> dislikedDecades;  // decades the user dislikes

    // watchlist
    private List<Long> watchlist;

    // constructor builds the DTO from the entity
    public UserProfileDto(UserProfile profile) {
        this.id = profile.getId();
        this.userId = profile.getUser().getId();

        this.favoriteGenres = profile.getFavoriteGenres();
        this.dislikedGenres = profile.getDislikedGenres();

        this.favoriteMovies = profile.getFavoriteMovies();
        this.dislikedMovies = profile.getDislikedMovies();

        this.favoriteActors = profile.getFavoriteActors();
        this.dislikedActors = profile.getDislikedActors();

        this.favoriteDirectors = profile.getFavoriteDirectors();
        this.dislikedDirectors = profile.getDislikedDirectors();

        this.favoriteDecades = profile.getFavoriteDecades();
        this.dislikedDecades = profile.getDislikedDecades();

        this.watchlist = profile.getWatchlist();
    }
}
