package com.orviane.security;

import com.orviane.config.JwtProperties;
import com.orviane.domain.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Optional;

@Service
public class JwtService {

  private final SecretKey key;
  private final long expirationDays;

  public JwtService(JwtProperties properties) {
    byte[] secret = properties.getSecret().getBytes(StandardCharsets.UTF_8);
    if (secret.length < 32) {
      throw new IllegalStateException("JWT secret must be at least 32 bytes");
    }
    try {
      byte[] sha256 = MessageDigest.getInstance("SHA-256").digest(secret);
      this.key = Keys.hmacShaKeyFor(sha256);
    } catch (NoSuchAlgorithmException ex) {
      throw new IllegalStateException("SHA-256 not available", ex);
    }
    this.expirationDays = properties.getExpirationDays();
  }

  public String generate(User user) {
    Instant now = Instant.now();
    return Jwts.builder()
        .subject(String.valueOf(user.getId()))
        .claim("email", user.getEmail())
        .claim("name", user.getName())
        .issuedAt(Date.from(now))
        .expiration(Date.from(now.plus(expirationDays, ChronoUnit.DAYS)))
        .signWith(key, Jwts.SIG.HS256)
        .compact();
  }

  public Optional<AuthUser> parse(String token) {
    if (token == null || token.isBlank()) {
      return Optional.empty();
    }
    try {
      Claims claims = Jwts.parser()
          .verifyWith(key)
          .build()
          .parseSignedClaims(token.trim())
          .getPayload();
      Long id = Long.valueOf(claims.getSubject());
      String email = claims.get("email", String.class);
      String name = claims.get("name", String.class);
      if (email == null || name == null) {
        return Optional.empty();
      }
      return Optional.of(new AuthUser(id, name, email));
    } catch (RuntimeException ex) {
      return Optional.empty();
    }
  }
}
