package com.matchme.controller;

import com.matchme.service.MovieService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/genres")
public class GenreController {

    private final MovieService movieService;

    public GenreController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping()// GET request
    public Map<String, Object> getGenreList() {
        return movieService.getGenreList();
    }
}
