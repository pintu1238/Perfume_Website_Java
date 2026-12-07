package com.orviane.web;

import com.orviane.dto.AuthResponse;
import com.orviane.dto.LoginRequest;
import com.orviane.dto.RegisterRequest;
import com.orviane.dto.UserResponse;
import com.orviane.security.CurrentUser;
import com.orviane.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final AuthService authService;
  private final CurrentUser currentUser;

  public AuthController(AuthService authService, CurrentUser currentUser) {
    this.authService = authService;
    this.currentUser = currentUser;
  }

  @PostMapping("/register")
  public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
    return authService.register(request);
  }

  @PostMapping("/login")
  public AuthResponse login(@Valid @RequestBody LoginRequest request) {
    return authService.login(request);
  }

  @GetMapping("/me")
  public UserResponse me() {
    return authService.me(currentUser.require());
  }
}
