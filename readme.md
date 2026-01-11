# 🎬 CineVerse - Ultimate Cinema Edition

**CineVerse** is a premium, theater-style movie browsing application designed to replicate the immersive experience of a high-end streaming service. It features a dynamic background slideshow, robust movie search, a personal watchlist, and a local review system.

![Project Status](https://img.shields.io/badge/Status-Active-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

### 🎨 Visuals & UI
* **"Live Cinema" Aesthetic:** Deep velvet black theme with Cinema Red and Oscar Gold accents.
* **Dynamic Backgrounds:** A rotating slideshow of high-quality cinema wallpapers with smooth fade transitions.
* **Immersive Hero Section:** A massive featured movie banner (Oppenheimer) with action buttons.
* **Glassmorphism:** Frosted glass effects on cards and navigation for a modern feel.

### 🚀 Functionality
* **Movie Search Engine:** Powered by the **OMDb API**, allowing users to search for millions of movies and TV shows.
* **Smart Genre Filtering:** One-click filtering for Action, Drama, Sci-Fi, and more.
* **User Authentication (Mock):** A fully functional Login/Signup system using **LocalStorage** (no backend required).
* **Watchlist System:** Users can add or remove movies from their private library.
* **Review & Rating System:** Users can leave star ratings and written reviews, which are saved permanently in the browser.
* **Smart Navbar:** Auto-hides when scrolling down to maximize viewing area and reappears when scrolling up.

---

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3 (Flexbox/Grid), JavaScript (ES6+).
* **Fonts:** [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue) (Headings) & [Montserrat](https://fonts.google.com/specimen/Montserrat) (Body).
* **Icons:** FontAwesome v6.
* **Data Source:** [OMDb API](http://www.omdbapi.com/).
* **Storage:** Browser LocalStorage (for User Data, Watchlists, and Reviews).

---

## 📂 Folder Structure

```text
CineVerse/
│
├── index.html      # Main structure (Hero, Grid, Modals)
├── style.css       # All styling, animations, and responsive design
├── script.js       # Logic for API, Auth, Reviews, and UI interaction
└── README.md       # Project documentation