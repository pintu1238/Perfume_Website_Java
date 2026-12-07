package com.orviane.domain;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import org.hibernate.annotations.BatchSize;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "product")
public class Product {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 120)
  private String slug;

  @Column(nullable = false, length = 300)
  private String title;

  @Column(nullable = false, length = 160)
  private String shortName;

  @Column(nullable = false)
  private int priceCents;

  @Column(nullable = false)
  private int compareCents;

  @Column(nullable = false, length = 200)
  private String image;

  @Column(nullable = false)
  private double rating;

  @Column(nullable = false)
  private int reviewCount;

  @Column(nullable = false, length = 40)
  private String gender;

  @Column(nullable = false)
  private int volumeMl;

  @Column(nullable = false)
  private boolean bestseller;

  @Column(nullable = false)
  private boolean newArrival;

  @Column(nullable = false)
  private boolean gifting;

  @Column(nullable = false, length = 4000)
  private String description;

  @Column(nullable = false, length = 300)
  private String noteTop;

  @Column(nullable = false, length = 300)
  private String noteHeart;

  @Column(nullable = false, length = 300)
  private String noteBase;

  @Column(nullable = false)
  private int sortIndex;

  @ElementCollection
  @CollectionTable(name = "product_tag", joinColumns = @JoinColumn(name = "product_id"))
  @OrderColumn(name = "position")
  @Column(name = "tag", nullable = false, length = 80)
  @BatchSize(size = 32)
  private List<String> tags = new ArrayList<>();

  @ManyToMany
  @JoinTable(
      name = "product_collection",
      joinColumns = @JoinColumn(name = "product_id"),
      inverseJoinColumns = @JoinColumn(name = "collection_id")
  )
  @OrderColumn(name = "position")
  @BatchSize(size = 32)
  private List<FragranceCollection> collections = new ArrayList<>();

  @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
  @OrderBy("position ASC")
  @BatchSize(size = 32)
  private List<Accord> accords = new ArrayList<>();

  public Long getId() {
    return id;
  }

  public String getSlug() {
    return slug;
  }

  public void setSlug(String slug) {
    this.slug = slug;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public String getShortName() {
    return shortName;
  }

  public void setShortName(String shortName) {
    this.shortName = shortName;
  }

  public int getPriceCents() {
    return priceCents;
  }

  public void setPriceCents(int priceCents) {
    this.priceCents = priceCents;
  }

  public int getCompareCents() {
    return compareCents;
  }

  public void setCompareCents(int compareCents) {
    this.compareCents = compareCents;
  }

  public String getImage() {
    return image;
  }

  public void setImage(String image) {
    this.image = image;
  }

  public double getRating() {
    return rating;
  }

  public void setRating(double rating) {
    this.rating = rating;
  }

  public int getReviewCount() {
    return reviewCount;
  }

  public void setReviewCount(int reviewCount) {
    this.reviewCount = reviewCount;
  }

  public String getGender() {
    return gender;
  }

  public void setGender(String gender) {
    this.gender = gender;
  }

  public int getVolumeMl() {
    return volumeMl;
  }

  public void setVolumeMl(int volumeMl) {
    this.volumeMl = volumeMl;
  }

  public boolean isBestseller() {
    return bestseller;
  }

  public void setBestseller(boolean bestseller) {
    this.bestseller = bestseller;
  }

  public boolean isNewArrival() {
    return newArrival;
  }

  public void setNewArrival(boolean newArrival) {
    this.newArrival = newArrival;
  }

  public boolean isGifting() {
    return gifting;
  }

  public void setGifting(boolean gifting) {
    this.gifting = gifting;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public String getNoteTop() {
    return noteTop;
  }

  public void setNoteTop(String noteTop) {
    this.noteTop = noteTop;
  }

  public String getNoteHeart() {
    return noteHeart;
  }

  public void setNoteHeart(String noteHeart) {
    this.noteHeart = noteHeart;
  }

  public String getNoteBase() {
    return noteBase;
  }

  public void setNoteBase(String noteBase) {
    this.noteBase = noteBase;
  }

  public int getSortIndex() {
    return sortIndex;
  }

  public void setSortIndex(int sortIndex) {
    this.sortIndex = sortIndex;
  }

  public List<String> getTags() {
    return tags;
  }

  public List<FragranceCollection> getCollections() {
    return collections;
  }

  public List<Accord> getAccords() {
    return accords;
  }
}
