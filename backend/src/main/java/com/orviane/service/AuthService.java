package com.orviane.service;

import com.orviane.domain.User;
import com.orviane.dto.AuthResponse;
import com.orviane.dto.LoginRequest;
import com.orviane.dto.RegisterRequest;
import com.orviane.dto.UserResponse;
import com.orviane.error.ApiException;
import com.orviane.repo.UserRepository;
import com.orviane.security.AuthUser;
import com.orviane.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;

@Service
public class AuthService {

  private final UserRepository users;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
    this.users = users;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  @Transactional
  public AuthResponse register(RegisterRequest request) {
    String name = request.name().trim();
    String email = normalizeEmail(request.email());
    if (name.isEmpty()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Name is required");
    }
    if (request.password().length() < 6) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters");
    }
    if (users.existsByEmail(email)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "Email is already registered");
    }
    User user = new User();
    user.setName(name);
    user.setEmail(email);
    user.setPasswordHash(passwordEncoder.encode(request.password()));
    user.setCreatedAt(Instant.now());
    users.save(user);
    return new AuthResponse(jwtService.generate(user), toUser(user));
  }

  @Transactional(readOnly = true)
  public AuthResponse login(LoginRequest request) {
    String email = normalizeEmail(request.email());
    User user = users.findByEmail(email)
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
    if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }
    return new AuthResponse(jwtService.generate(user), toUser(user));
  }

  @Transactional(readOnly = true)
  public UserResponse me(AuthUser authUser) {
    User user = users.findById(authUser.id())
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized"));
    return toUser(user);
  }

  private UserResponse toUser(User user) {
    return new UserResponse(user.getId(), user.getName(), user.getEmail());
  }

  private String normalizeEmail(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }
}
