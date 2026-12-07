package com.orviane.config;

import com.orviane.service.CatalogSeedService;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class CatalogSeedRunner implements ApplicationRunner {

  private final CatalogSeedService catalogSeedService;

  public CatalogSeedRunner(CatalogSeedService catalogSeedService) {
    this.catalogSeedService = catalogSeedService;
  }

  @Override
  public void run(ApplicationArguments args) {
    catalogSeedService.seed();
  }
}
