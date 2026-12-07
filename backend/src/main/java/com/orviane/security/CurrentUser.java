package com.orviane.security;

import com.orviane.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {

  public AuthUser optional() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null) {
      return null;
    }
    if (authentication.getPrincipal() instanceof AuthUser user) {
      return user;
    }
    return null;
  }

  public AuthUser require() {
    AuthUser user = optional();
    if (user == null) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized");
    }
    return user;
  }
}
