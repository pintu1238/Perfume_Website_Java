package com.orviane.config;

import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import org.springframework.validation.annotation.Validated;

@Component
@Validated
@ConfigurationProperties(prefix = "orviane.jwt")
public class JwtProperties {

  @NotBlank
  private String secret;

  private long expirationDays = 30;

  public String getSecret() {
    return secret;
  }

  public void setSecret(String secret) {
    this.secret = secret;
  }

  public long getExpirationDays() {
    return expirationDays;
  }

  public void setExpirationDays(long expirationDays) {
    this.expirationDays = expirationDays;
  }
}
