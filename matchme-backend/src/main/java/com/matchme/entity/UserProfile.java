package com.matchme.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Date;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false)
    @Temporal(TemporalType.DATE)
    private Date dateOfBirth;


    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // genres
    @ElementCollection
    @CollectionTable(name = "user_genres", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "genre")
    private List<String> favoriteGenres;

    @ElementCollection
    @CollectionTable(name = "user_disliked_genres", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "genre")
    private List<String> dislikedGenres;

    // movies
    @ElementCollection
    @CollectionTable(name = "user_favorite_movies", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "movie_id")
    private List<Long> favoriteMovies; // tmdb movie ids

    @ElementCollection
    @CollectionTable(name = "user_disliked_movies", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "movie_id")
    private List<Long> dislikedMovies;

    // actors
    @ElementCollection
    @CollectionTable(name = "user_favorite_actors", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "actor_id")
    private List<Long> favoriteActors;

    @ElementCollection
    @CollectionTable(name = "user_disliked_actors", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "actor_id")
    private List<Long> dislikedActors;

    // directors
    @ElementCollection
    @CollectionTable(name = "user_favorite_directors", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "director_id")
    private List<Long> favoriteDirectors;

    @ElementCollection
    @CollectionTable(name = "user_disliked_directors", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "director_id")
    private List<Long> dislikedDirectors;

    // decades / eras
    @ElementCollection
    @CollectionTable(name = "user_favorite_decades", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "decade")
    private List<String> favoriteDecades;

    @ElementCollection
    @CollectionTable(name = "user_disliked_decades", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "decade")
    private List<String> dislikedDecades;

    // watchlist
    @ElementCollection
    @CollectionTable(name = "user_watchlist", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "movie_id")
    private List<Long> watchlist;
}

