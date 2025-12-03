package com.matchme.controller;

import com.matchme.service.GenreService;
import com.matchme.service.MovieService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/genres")
public class GenreController {

    private final GenreService genreService;

    public GenreController(GenreService genreService) {
        this.genreService = genreService;
    }

    @GetMapping()
    public Map<String, Object> getGenreList() {
        return genreService.getGenreList();
    }
}
