package com.orviane.web;

import com.orviane.dto.NewsletterRequest;
import com.orviane.dto.OkResponse;
import com.orviane.service.NewsletterService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/newsletter")
public class NewsletterController {

  private final NewsletterService newsletterService;

  public NewsletterController(NewsletterService newsletterService) {
    this.newsletterService = newsletterService;
  }

  @PostMapping
  public OkResponse subscribe(@Valid @RequestBody NewsletterRequest request) {
    newsletterService.subscribe(request.email());
    return new OkResponse(true);
  }
}
