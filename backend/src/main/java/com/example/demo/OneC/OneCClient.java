package com.example.demo.OneC;

import tools.jackson.databind.JavaType;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.core.JacksonException;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Server-side client for the published 1C DataAPI. Credentials never reach the browser. */
@Component
public class OneCClient {
    private final String baseUrl;
    private final String authorization;
    private final HttpClient http;
    private final ObjectMapper mapper;
    private final Duration requestTimeout;

    public OneCClient(
            @Value("${onec.api-url:}") String baseUrl,
            @Value("${onec.username:}") String username,
            @Value("${onec.password:}") String password,
            @Value("${onec.connect-timeout:5s}") Duration connectTimeout,
            @Value("${onec.request-timeout:60s}") Duration requestTimeout,
            ObjectMapper mapper) {
        this.baseUrl = baseUrl == null ? "" : baseUrl.replaceAll("/+$", "");
        this.authorization = username.isBlank() ? null : "Basic " + Base64.getEncoder().encodeToString(
                (username + ":" + password).getBytes(StandardCharsets.UTF_8));
        this.http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(connectTimeout).build();
        this.mapper = mapper;
        this.requestTimeout = requestTimeout;
    }

    public <T> List<T> getList(String resource, Class<T> rowType) {
        if (baseUrl.isBlank()) {
            throw new IllegalStateException("ONEC_API_URL is empty. Set the published 1C DataAPI URL.");
        }
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(baseUrl + "/" + resource))
                    .timeout(requestTimeout)
                    .header("Accept", "application/json")
                    .GET();
            if (authorization != null) builder.header("Authorization", authorization);
            HttpRequest request = builder.build();
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("1C DataAPI GET /" + resource + " returned HTTP "
                        + response.statusCode() + ": " + safeBody(response.body()));
            }
            JavaType listType = mapper.getTypeFactory().constructCollectionType(List.class, rowType);
            return mapper.readerFor(listType)
                    .without(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                    .readValue(response.body());
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while calling 1C DataAPI /" + resource, exception);
        } catch (IOException | JacksonException | IllegalArgumentException exception) {
            throw new IllegalStateException("Could not read 1C DataAPI /" + resource + ": " + exception.getMessage(), exception);
        }
    }

    private String safeBody(String body) {
        if (body == null) return "";
        String compact = body.replaceAll("[\\r\\n\\t]", " ").trim();
        return compact.length() > 300 ? compact.substring(0, 300) + "…" : compact;
    }
}
