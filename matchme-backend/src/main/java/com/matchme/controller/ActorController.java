package com.matchme.controller;

import com.matchme.service.MovieService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/actors")
public class ActorController {

    private final MovieService movieService;

    public ActorController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping("/{id}")
    public Map<String, Object> getGenreList(@PathVariable long id) {
        return movieService.getActorDetails(id);
    }
}
