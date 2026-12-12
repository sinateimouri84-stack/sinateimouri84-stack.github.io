// Set the footer year on every page.
var yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Open and close the mobile navigation menu.
var navToggle = document.querySelector(".nav-toggle");
var navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", function () {
    var isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.addEventListener("click", function (event) {
    if (event.target.matches("a")) {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Show a clean placeholder if images/profile.jpg has not been added yet.
var profilePhoto = document.getElementById("profile-photo");
var photoPlaceholder = document.getElementById("photo-placeholder");

if (profilePhoto && photoPlaceholder) {
  profilePhoto.addEventListener("error", function () {
    profilePhoto.hidden = true;
    photoPlaceholder.hidden = false;
  });

  if (profilePhoto.complete && profilePhoto.naturalWidth === 0) {
    profilePhoto.hidden = true;
    photoPlaceholder.hidden = false;
  }
}
