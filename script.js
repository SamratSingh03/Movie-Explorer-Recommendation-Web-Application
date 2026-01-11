const API_KEY = '48f1eecb'; // Use your key
const API_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;

// --- DOM Elements ---
const searchInput = document.getElementById('movie-input');
const searchBtn = document.getElementById('search-btn');
const langSelect = document.getElementById('lang-select');
const movieContainer = document.getElementById('movie-container');
const loader = document.getElementById('loader');
const scrollTopBtn = document.getElementById('scroll-top-btn');
const genreTags = document.querySelectorAll('.genre-tag');
const navbar = document.querySelector('.navbar');
const reviewFormContainer = document.getElementById('review-form-container');
const loginWarning = document.getElementById('login-warning');
const submitReviewBtn = document.getElementById('submit-review-btn');
const reviewText = document.getElementById('review-text');
const reviewsList = document.getElementById('reviews-list');
const modalLoginLink = document.getElementById('modal-login-link');

// --- State ---
let currentUser = null;
let usersDB = JSON.parse(localStorage.getItem('cineverse_users')) || [];
let movieReviewsDB = JSON.parse(localStorage.getItem('cineverse_reviews')) || {};
let currentModalMovieId = null;

// --- Background Slideshow ---
const backgroundImages = [
    'url(https://images.unsplash.com/photo-1574267432553-4b4628081c31?q=80&w=2000&auto=format&fit=crop)',
    'url(https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=2070&auto=format&fit=crop)',
    'url(https://images.unsplash.com/photo-1604931668626-ab49cb2c597c?q=80&w=2070&auto=format&fit=crop)'
];
let currentBgIndex = 0;

window.onload = () => {
    checkSession();
    startBackgroundCycle();
    fetchMovies('Action'); // Initial load
    
    searchInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') handleSearch(); });
    searchBtn.addEventListener('click', handleSearch);
    
    modalLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('movie-modal').classList.add('hidden');
        authModal.classList.remove('hidden');
    });

    submitReviewBtn.addEventListener('click', submitReview);
};

function startBackgroundCycle() {
    const bgElement = document.querySelector('.bg-image');
    bgElement.style.backgroundImage = backgroundImages[0];
    setInterval(() => {
        currentBgIndex = (currentBgIndex + 1) % backgroundImages.length;
        bgElement.style.backgroundImage = backgroundImages[currentBgIndex];
    }, 10000);
}

// --- Smart Navbar Scroll ---
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    let scrollTop = window.scrollY || document.documentElement.scrollTop;
    
    // Solid BG when scrolled
    if (scrollTop > 100) {
        navbar.classList.add('scrolled');
        scrollTopBtn.classList.remove('hidden');
    } else {
        navbar.classList.remove('scrolled');
        scrollTopBtn.classList.add('hidden');
    }

    // Hide on Down, Show on Up
    if(scrollTop <= 0) {
        navbar.classList.remove('nav-hidden');
        return;
    }
    if (scrollTop > lastScrollTop && scrollTop > 100) {
        navbar.classList.add('nav-hidden');
    } else {
        navbar.classList.remove('nav-hidden');
    }
    lastScrollTop = scrollTop;
});
scrollTopBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

// --- Search Logic ---
function handleSearch() {
    const query = searchInput.value;
    if (!query) return showToast('Please enter a movie name!', 'error');
    fetchMovies(query);
    document.querySelector('.controls').scrollIntoView({ behavior: 'smooth' });
}

async function fetchMovies(query) {
    loader.classList.remove('hidden');
    const selectedLang = langSelect.value;
    let finalQuery = query;
    if(selectedLang && !query.toLowerCase().includes(selectedLang.toLowerCase())) finalQuery += ` ${selectedLang}`;

    try {
        const res = await fetch(`${API_URL}&s=${finalQuery}`);
        const data = await res.json();
        
        if (data.Response === "True") {
            displayMovies(data.Search, movieContainer);
        } else {
            movieContainer.innerHTML = `<div style="text-align:center; grid-column:1/-1; padding:4rem; color:#888;"><h3>No Results Found</h3></div>`;
        }
    } catch (err) {
        showToast('Connection Error', 'error');
    } finally {
        loader.classList.add('hidden');
    }
}

window.searchByGenre = (genre) => {
    genreTags.forEach(tag => tag.classList.remove('active'));
    event.target.classList.add('active');
    const query = genre === 'All' ? 'Avengers' : genre === 'Action' ? 'John Wick' : genre + ' movie'; 
    searchInput.value = genre === 'All' ? '' : genre; 
    fetchMovies(query);
    document.querySelector('.controls').scrollIntoView({ behavior: 'smooth' });
}

function displayMovies(movies, container) {
    container.innerHTML = '';
    movies.forEach(movie => {
        const div = document.createElement('div');
        div.className = 'movie-card';
        const poster = movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';
        const isLiked = currentUser && currentUser.favorites.includes(movie.imdbID);
        div.innerHTML = `
            <img src="${poster}" onclick="showDetails('${movie.imdbID}')" alt="${movie.Title}">
            <button class="like-btn ${isLiked ? 'liked' : ''}" onclick="toggleFavorite('${movie.imdbID}', this)"><i class="fas fa-heart"></i></button>
            <div class="movie-info"><h3>${movie.Title}</h3><p>${movie.Year}</p></div>
        `;
        container.appendChild(div);
    });
}

// --- Details & Reviews ---
window.showDetails = async (id) => {
    currentModalMovieId = id;
    loader.classList.remove('hidden');
    const res = await fetch(`${API_URL}&i=${id}&plot=full`);
    const data = await res.json();
    loader.classList.add('hidden');

    document.getElementById('modal-details').innerHTML = `
        <img src="${data.Poster}" style="max-width:300px; border-radius:8px; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
        <div style="flex:1;">
            <h2 style="font-family:'Bebas Neue'; font-size:3.5rem; line-height:1;">${data.Title}</h2>
            <div style="margin:15px 0; color:var(--gold); font-size:1.1rem; display:flex; gap:15px;">
                <span style="border:1px solid var(--gold); padding:2px 8px; border-radius:4px;">IMDB ${data.imdbRating}</span>
                <span>${data.Year}</span><span>${data.Runtime}</span>
            </div>
            <p style="color:#ccc; line-height:1.6; font-size:1.1rem;">${data.Plot}</p>
            <div style="margin-top:20px; border-top:1px solid #333; padding-top:15px;">
                <p><strong>Director:</strong> ${data.Director}</p>
                <p><strong>Cast:</strong> ${data.Actors}</p>
            </div>
        </div>
    `;
    updateReviewUI();
    loadReviews(id);
    document.getElementById('movie-modal').classList.remove('hidden');
};

document.querySelector('.close-btn').onclick = () => document.getElementById('movie-modal').classList.add('hidden');

function updateReviewUI() {
    if (currentUser) {
        reviewFormContainer.classList.remove('hidden');
        loginWarning.classList.add('hidden');
    } else {
        reviewFormContainer.classList.add('hidden');
        loginWarning.classList.remove('hidden');
    }
}

function submitReview() {
    if (!currentUser || !currentModalMovieId) return;
    const ratingInput = document.querySelector('.star-rating input:checked');
    const text = reviewText.value.trim();
    if (!ratingInput) return showToast('Please select a rating', 'error');
    if (!text) return showToast('Please write a review', 'error');

    const newReview = { username: currentUser.username, rating: ratingInput.value, text: text, date: new Date().toLocaleDateString() };
    if (!movieReviewsDB[currentModalMovieId]) movieReviewsDB[currentModalMovieId] = [];
    
    movieReviewsDB[currentModalMovieId].unshift(newReview);
    localStorage.setItem('cineverse_reviews', JSON.stringify(movieReviewsDB));
    showToast('Review Posted!');
    reviewText.value = '';
    loadReviews(currentModalMovieId);
}

function loadReviews(movieId) {
    reviewsList.innerHTML = '';
    const reviews = movieReviewsDB[movieId] || [];
    if (reviews.length === 0) { reviewsList.innerHTML = '<p style="color:#888;">No reviews yet.</p>'; return; }

    reviews.forEach(r => {
        let stars = '';
        for(let i=0; i<5; i++) stars += `<i class="fas fa-star" style="color:${i < r.rating ? 'var(--gold)' : '#444'}"></i>`;
        const div = document.createElement('div');
        div.className = 'review-item';
        div.innerHTML = `<div class="review-header"><span class="review-user">${r.username}</span><span>${r.date}</span></div><div>${stars}</div><p class="review-text">${r.text}</p>`;
        reviewsList.appendChild(div);
    });
}

// --- Auth & Watchlist ---
window.toggleFavorite = (id, btn) => {
    if (!currentUser) { showToast('Please Sign In first', 'error'); authModal.classList.remove('hidden'); return; }
    if (currentUser.favorites.includes(id)) {
        currentUser.favorites = currentUser.favorites.filter(fav => fav !== id);
        if(btn.classList.contains('like-btn')) btn.classList.remove('liked');
        showToast('Removed from Watchlist');
    } else {
        currentUser.favorites.push(id);
        if(btn.classList.contains('like-btn')) btn.classList.add('liked');
        showToast('Added to Watchlist');
    }
    updateUserStorage();
    if(!document.getElementById('my-list-section').classList.contains('hidden')) loadFavorites();
};

const authModal = document.getElementById('auth-modal');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const closeAuth = document.querySelector('.close-auth');
const authForm = document.getElementById('auth-form');
const authToggle = document.getElementById('auth-toggle');
let isLoginMode = true;

loginBtn.onclick = () => authModal.classList.remove('hidden');
closeAuth.onclick = () => authModal.classList.add('hidden');
authToggle.onclick = () => {
    isLoginMode = !isLoginMode;
    document.getElementById('auth-title').innerHTML = isLoginMode ? 'MEMBER <span class="red-text">LOGIN</span>' : 'CREATE <span class="red-text">ACCOUNT</span>';
    document.querySelector('.auth-submit').textContent = isLoginMode ? 'ENTER CINEMA' : 'REGISTER';
    document.getElementById('switch-text').textContent = isLoginMode ? 'New here? ' : 'Have an account? ';
    authToggle.textContent = isLoginMode ? 'Create Account' : 'Login';
};

authForm.onsubmit = (e) => {
    e.preventDefault();
    const userIn = document.getElementById('auth-username').value;
    const passIn = document.getElementById('auth-password').value;
    if (isLoginMode) {
        const user = usersDB.find(u => u.username === userIn && u.password === passIn);
        if (user) loginUser(user); else showToast('Invalid Username or Password', 'error');
    } else {
        if (usersDB.find(u => u.username === userIn)) showToast('User already exists', 'error');
        else {
            const newUser = { username: userIn, password: passIn, favorites: [] };
            usersDB.push(newUser);
            localStorage.setItem('cineverse_users', JSON.stringify(usersDB));
            loginUser(newUser);
        }
    }
};

function loginUser(user) {
    currentUser = user;
    localStorage.setItem('cineverse_current_user', JSON.stringify(user));
    authModal.classList.add('hidden');
    updateUI();
    showToast(`Welcome, ${user.username}`);
}

function updateUI() {
    if (currentUser) {
        loginBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
        document.getElementById('user-greeting').classList.remove('hidden');
        document.getElementById('username-display').textContent = currentUser.username;
        document.getElementById('my-list-btn').classList.remove('hidden');
    }
    if(!document.getElementById('movie-modal').classList.contains('hidden')) updateReviewUI();
}

function checkSession() {
    const saved = localStorage.getItem('cineverse_current_user');
    if (saved) { currentUser = JSON.parse(saved); updateUI(); }
}

logoutBtn.onclick = () => { currentUser = null; localStorage.removeItem('cineverse_current_user'); location.reload(); };
document.getElementById('my-list-btn').onclick = () => {
    const s = document.getElementById('my-list-section'); s.classList.remove('hidden'); s.scrollIntoView({behavior:'smooth'}); loadFavorites();
};

function updateUserStorage() {
    localStorage.setItem('cineverse_current_user', JSON.stringify(currentUser));
    const index = usersDB.findIndex(u => u.username === currentUser.username);
    usersDB[index] = currentUser;
    localStorage.setItem('cineverse_users', JSON.stringify(usersDB));
}

async function loadFavorites() {
    const container = document.getElementById('my-list-container');
    container.innerHTML = '';
    if (currentUser.favorites.length === 0) { container.innerHTML = '<p style="padding:2rem; color:#888;">Watchlist is empty.</p>'; return; }
    for (const id of currentUser.favorites) {
        const res = await fetch(`${API_URL}&i=${id}`);
        const data = await res.json();
        const div = document.createElement('div');
        div.className = 'movie-card';
        div.innerHTML = `<img src="${data.Poster}" onclick="showDetails('${data.imdbID}')"><button class="like-btn liked" onclick="toggleFavorite('${data.imdbID}', this)"><i class="fas fa-heart"></i></button><div class="movie-info"><h3>${data.Title}</h3></div>`;
        container.appendChild(div);
    }
}

function showToast(msg, type='info') {
    const container = document.getElementById('toast-container');
    const t = document.createElement('div'); t.className = 'toast';
    t.style.borderLeftColor = type === 'error' ? '#d32f2f' : '#2e7d32';
    t.innerHTML = `<i class="fas ${type==='error'?'fa-circle-exclamation':'fa-check-circle'}" style="color:${type==='error'?'#d32f2f':'#2e7d32'}"></i> <span>${msg}</span>`;
    container.appendChild(t);
    setTimeout(() => { t.style.animation='slideIn 0.3s reverse forwards'; setTimeout(()=>t.remove(),300); }, 3000);
}