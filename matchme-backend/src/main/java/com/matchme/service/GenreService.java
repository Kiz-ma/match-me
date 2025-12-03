package com.matchme.service;

import com.matchme.config.TMDBConfig;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriUtils;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
public class GenreService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final TMDBConfig config;

    public GenreService(TMDBConfig config) {
        this.config = config;
    }


    // Troll :)
    public Map<String, Object> getGenreList() {
        String url = config.getApiUrl("genre/movie/list");
        return restTemplate.getForObject(url, Map.class);
    }
}