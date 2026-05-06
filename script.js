const API_KEY = "f5d0d307177de362da06c32a0498e8b3";
const API_BASE_URL = "https://api.themoviedb.org/3";
const POSTER_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/original";
const MIN_ITEMS_PER_ROW = 10;

const endpoints = {
  homeTrending: `${API_BASE_URL}/trending/movie/week?api_key=${API_KEY}`,
  homeNew: `${API_BASE_URL}/movie/now_playing?api_key=${API_KEY}`,
  moviePopular: `${API_BASE_URL}/movie/popular?api_key=${API_KEY}`,
  movieTopRated: `${API_BASE_URL}/movie/top_rated?api_key=${API_KEY}`,
  tvPopular: `${API_BASE_URL}/tv/popular?api_key=${API_KEY}`,
  tvTopRated: `${API_BASE_URL}/tv/top_rated?api_key=${API_KEY}`,
  movieGenres: `${API_BASE_URL}/genre/movie/list?api_key=${API_KEY}`,
  tvGenres: `${API_BASE_URL}/genre/tv/list?api_key=${API_KEY}`,
};

const grids = {
  primary: document.getElementById("trending-grid"),
  secondary: document.getElementById("new-grid"),
};

const statuses = {
  primary: document.getElementById("status-trending"),
  secondary: document.getElementById("status-new"),
  types: document.getElementById("status-types"),
};

const sections = {
  primary: grids.primary.closest(".movies-section"),
  secondary: grids.secondary.closest(".movies-section"),
  types: document.getElementById("types-wrap").closest(".movies-section"),
};

const typesWrap = document.getElementById("types-wrap");
const movieModal = document.getElementById("movie-modal");
const modalPanel = document.querySelector(".modal-panel");
const modalContent = document.getElementById("modal-content");
const closeModalBtn = document.getElementById("close-modal-btn");
const authBtn = document.getElementById("auth-btn");
const authModal = document.getElementById("auth-modal");
const closeAuthBtn = document.getElementById("close-auth-btn");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const switchAuthModeBtn = document.getElementById("switch-auth-mode");
const authMessage = document.getElementById("auth-message");
const authTitle = document.getElementById("auth-title");
const authPrompt = document.getElementById("auth-prompt");
const heroTitle = document.querySelector(".hero-content h2");
const heroSubtitle = document.querySelector(".hero-content p");
const navLinks = document.querySelectorAll(".nav-links a[data-view]");

let isSignupMode = false;
let currentView = "home";
let currentUser = JSON.parse(localStorage.getItem("netflixCloneUser") || "null");
let myList = JSON.parse(localStorage.getItem("netflixCloneMyList") || "[]");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getTitle(item) {
  return item.title || item.name || "Untitled";
}

function getDate(item) {
  return item.release_date || item.first_air_date || "";
}

function getMediaType(item) {
  return item.media_type || (item.name ? "tv" : "movie");
}

function getListKey(item) {
  return `${getMediaType(item)}-${item.id}`;
}

function isSaved(item) {
  const key = getListKey(item);
  return myList.some((savedItem) => getListKey(savedItem) === key);
}

function storeMyList() {
  localStorage.setItem("netflixCloneMyList", JSON.stringify(myList));
}

function setActiveNav(view) {
  navLinks.forEach((link) => link.classList.toggle("active", link.dataset.view === view));
}

function setHero(title, subtitle) {
  heroTitle.textContent = title;
  heroSubtitle.textContent = subtitle;
}

function setSectionTitle(section, title, status) {
  section.querySelector("h3").textContent = title;
  if (section === sections.primary) statuses.primary.textContent = status;
  if (section === sections.secondary) statuses.secondary.textContent = status;
  if (section === sections.types) statuses.types.textContent = status;
}

function cardTemplate(item, isRanked = false, rank = 0) {
  const title = getTitle(item);
  const year = getDate(item) ? getDate(item).slice(0, 4) : "N/A";
  const rating = typeof item.vote_average === "number" ? item.vote_average.toFixed(1) : "N/A";
  const poster = item.poster_path ? `${POSTER_BASE}${item.poster_path}` : "https://placehold.co/500x750/111827/e5e7eb?text=No+Image";
  const mediaType = getMediaType(item);
  const saved = isSaved(item);

  if (isRanked) {
    return `
      <article class="movie-card top-trending-card" data-movie-id="${item.id}" data-media-type="${mediaType}" role="button" tabindex="0" aria-label="Open ${escapeHtml(title)} details">
        <span class="rank-badge">${String(rank + 1).padStart(2, "0")}</span>
        <img src="${poster}" alt="${escapeHtml(title)} poster" loading="lazy" />
        <div class="top-card-gradient"></div>
        <div class="top-card-content">
          <h4 class="top-card-title">${escapeHtml(title)}</h4>
          <div class="top-card-actions">
            <button type="button" class="mini-action" data-action="my-list"><span>${saved ? "✓" : "+"}</span><small>${saved ? "Saved" : "My List"}</small></button>
            <button type="button" class="mini-action" data-action="watch"><span>▶</span><small>Watch</small></button>
            <button type="button" class="mini-action" data-action="explore"><span>›</span><small>Explore</small></button>
          </div>
        </div>
      </article>
    `;
  }

  return `
    <article class="movie-card" data-movie-id="${item.id}" data-media-type="${mediaType}" role="button" tabindex="0" aria-label="Open ${escapeHtml(title)} details">
      <img src="${poster}" alt="${escapeHtml(title)} poster" loading="lazy" />
      <div class="movie-info">
        <h4 class="movie-title">${escapeHtml(title)}</h4>
        <p class="meta">${year} - Rating ${rating}</p>
        <div class="card-actions">
          <button type="button" class="mini-action" data-action="my-list"><span>${saved ? "✓" : "+"}</span><small>${saved ? "Saved" : "My List"}</small></button>
          <button type="button" class="mini-action" data-action="watch"><span>▶</span><small>Play</small></button>
                    <button type="button" class="mini-action" data-action="explore"><span>›</span><small>Explore</small></button>
        </div>
      </div>
    </article>
  `;
}

function renderGrid(grid, status, items, options = {}) {
  const visibleItems = items.slice(0, options.limit || MIN_ITEMS_PER_ROW);
  grid.classList.toggle("top-trending-grid", Boolean(options.ranked));

  if (!visibleItems.length) {
    grid.innerHTML = '<p class="empty-state">Nothing here yet.</p>';
    status.textContent = "No titles available.";
    return;
  }

  grid.innerHTML = visibleItems.map((item, index) => cardTemplate(item, options.ranked, index)).join("");
  status.textContent = `${visibleItems.length} titles loaded`;
}

function renderRows(rows) {
  const html = rows
    .filter((row) => row.items.length)
    .map((row) => {
      return `
        <article class="type-row">
          <h4>${escapeHtml(row.label)}</h4>
          <div class="movie-grid">${row.items.slice(0, MIN_ITEMS_PER_ROW).map((item) => cardTemplate(item)).join("")}</div>
        </article>
      `;
    })
    .join("");

  typesWrap.innerHTML = html || '<p class="empty-state">No categories available right now.</p>';
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  return response.json();
}

async function fetchApiJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

async function fetchItemsWithMinimum(baseUrl, minItems = MIN_ITEMS_PER_ROW) {
  let page = 1;
  const items = [];

  while (items.length < minItems && page <= 4) {
    const data = await fetchJson(`${baseUrl}&page=${page}`);
    items.push(...(data.results || []));
    page += 1;
  }

  return items;
}

async function genreRows(genreEndpoint, labels, mediaType) {
  const genreData = await fetchJson(genreEndpoint);
  const genreMap = new Map((genreData.genres || []).map((genre) => [genre.name.toLowerCase(), genre.id]));

  return Promise.all(
    labels.map(async (row) => {
      const genreId = genreMap.get(row.genre.toLowerCase());
      if (!genreId) return { label: row.label, items: [] };
      const items = await fetchItemsWithMinimum(
        `${API_BASE_URL}/discover/${mediaType}?api_key=${API_KEY}&with_genres=${genreId}&sort_by=popularity.desc`
      );
      return { label: row.label, items: items.map((item) => ({ ...item, media_type: mediaType })) };
    })
  );
}

async function loadHome() {
  currentView = "home";
  setActiveNav("home");
  setHero("Unlimited movies, TV shows and more.", "Watch anywhere. Cancel anytime.");
  setSectionTitle(sections.primary, "Top Trending", "Loading movies...");
  setSectionTitle(sections.secondary, "New Releases", "Loading movies...");
  setSectionTitle(sections.types, "Movie Types", "Loading categories...");

  const [trending, newMovies, rows] = await Promise.all([
    fetchItemsWithMinimum(endpoints.homeTrending),
    fetchItemsWithMinimum(endpoints.homeNew),
    genreRows(
      endpoints.movieGenres,
      [
        { label: "Action Blockbusters", genre: "Action" },
        { label: "Comedy Picks", genre: "Comedy" },
        { label: "Thriller Zone", genre: "Thriller" },
      ],
      "movie"
    ),
  ]);

  renderGrid(grids.primary, statuses.primary, trending.map((item) => ({ ...item, media_type: "movie" })), { ranked: true });
  renderGrid(grids.secondary, statuses.secondary, newMovies.map((item) => ({ ...item, media_type: "movie" })));
  renderRows(rows);
  statuses.types.textContent = "Movies grouped by type";
}

async function loadMoviesView() {
  currentView = "movies";
  setActiveNav("movies");
  setHero("Movies", "Browse popular films, top rated picks, and genre rows.");
  setSectionTitle(sections.primary, "Popular Movies", "Loading movies...");
  setSectionTitle(sections.secondary, "Top Rated Movies", "Loading movies...");
  setSectionTitle(sections.types, "Movie Genres", "Loading genres...");

  const [popular, topRated, rows] = await Promise.all([
    fetchItemsWithMinimum(endpoints.moviePopular),
    fetchItemsWithMinimum(endpoints.movieTopRated),
    genreRows(
      endpoints.movieGenres,
      [
        { label: "Adventure Movies", genre: "Adventure" },
        { label: "Drama Movies", genre: "Drama" },
        { label: "Horror Movies", genre: "Horror" },
      ],
      "movie"
    ),
  ]);

  renderGrid(grids.primary, statuses.primary, popular.map((item) => ({ ...item, media_type: "movie" })), { ranked: true });
  renderGrid(grids.secondary, statuses.secondary, topRated.map((item) => ({ ...item, media_type: "movie" })));
  renderRows(rows);
  statuses.types.textContent = "Movie rows loaded";
}

async function loadTvView() {
  currentView = "tv";
  setActiveNav("tv");
  setHero("TV Shows", "Series, dramas, comedies, and top rated shows from your API.");
  setSectionTitle(sections.primary, "Popular TV Shows", "Loading TV shows...");
  setSectionTitle(sections.secondary, "Top Rated TV Shows", "Loading TV shows...");
  setSectionTitle(sections.types, "TV Genres", "Loading genres...");

  const [popular, topRated, rows] = await Promise.all([
    fetchItemsWithMinimum(endpoints.tvPopular),
    fetchItemsWithMinimum(endpoints.tvTopRated),
    genreRows(
      endpoints.tvGenres,
      [
        { label: "Drama Series", genre: "Drama" },
        { label: "Comedy Series", genre: "Comedy" },
        { label: "Animation", genre: "Animation" },
      ],
      "tv"
    ),
  ]);

  renderGrid(grids.primary, statuses.primary, popular.map((item) => ({ ...item, media_type: "tv" })), { ranked: true });
  renderGrid(grids.secondary, statuses.secondary, topRated.map((item) => ({ ...item, media_type: "tv" })));
  renderRows(rows);
  statuses.types.textContent = "TV rows loaded";
}

function loadMyListView() {
  currentView = "my-list";
  setActiveNav("my-list");
  setHero("My List", "Titles you saved are kept here on this browser.");
  setSectionTitle(sections.primary, "Saved Titles", `${myList.length} saved`);
  sections.secondary.style.display = "none";
  sections.types.style.display = "none";
  renderGrid(grids.primary, statuses.primary, myList, { limit: 40 });
}

async function loadView(view) {
  sections.secondary.style.display = "";
  sections.types.style.display = "";
  grids.primary.innerHTML = '<p class="empty-state">Loading...</p>';
  grids.secondary.innerHTML = '<p class="empty-state">Loading...</p>';
  typesWrap.innerHTML = '<p class="empty-state">Loading...</p>';

  try {
    if (view === "tv") await loadTvView();
    else if (view === "movies") await loadMoviesView();
    else if (view === "my-list") loadMyListView();
    else await loadHome();
  } catch (error) {
    grids.primary.innerHTML = '<p class="empty-state">Unable to load this section. Please try again.</p>';
    grids.secondary.innerHTML = "";
    typesWrap.innerHTML = "";
    statuses.primary.textContent = "Failed to load.";
    statuses.secondary.textContent = "";
    statuses.types.textContent = "";
    console.error("View load error:", error);
  }
}

function updateVisibleListButtons(item, saved) {
  document.querySelectorAll(`[data-movie-id="${item.id}"][data-media-type="${getMediaType(item)}"] [data-action="my-list"]`).forEach((button) => {
    button.classList.toggle("active", saved);
    button.querySelector("span").textContent = saved ? "✓" : "+";
    button.querySelector("small").textContent = saved ? "Saved" : "My List";
  });
}

function toggleMyList(item) {
  const key = getListKey(item);
  const existingIndex = myList.findIndex((savedItem) => getListKey(savedItem) === key);
  const nextSaved = existingIndex === -1;

  if (nextSaved) {
    myList.unshift({
      id: item.id,
      media_type: getMediaType(item),
      title: item.title,
      name: item.name,
      poster_path: item.poster_path,
      release_date: item.release_date,
      first_air_date: item.first_air_date,
      vote_average: item.vote_average,
    });
  } else {
    myList.splice(existingIndex, 1);
  }

  storeMyList();
  updateVisibleListButtons(item, nextSaved);
  if (currentView === "my-list") loadMyListView();
}

async function getDetails(id, mediaType) {
  return fetchJson(`${API_BASE_URL}/${mediaType}/${id}?api_key=${API_KEY}`);
}

async function getTrailerKey(id, mediaType) {
  const videos = await fetchJson(`${API_BASE_URL}/${mediaType}/${id}/videos?api_key=${API_KEY}`);
  const trailer = (videos.results || []).find((video) => video.site === "YouTube" && (video.type === "Trailer" || video.type === "Teaser"));
  return trailer?.key || null;
}

function trailerFrameTemplate(trailerKey, title) {
  return `<iframe class="trailer-frame" src="https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=1&rel=0&modestbranding=1" title="${escapeHtml(
    title
  )} trailer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
}

async function playTrailerInModal(id, mediaType) {
  const media = modalContent.querySelector(".details-media");
  if (!media) {
    await showMovieDetails(id, mediaType, true);
    return;
  }

  media.innerHTML = '<p class="empty-state">Loading trailer...</p>';
  const trailerKey = await getTrailerKey(id, mediaType);
  const title = modalContent.querySelector(".details-title")?.textContent || "Trailer";
  if (!trailerKey) {
    media.innerHTML = '<p class="empty-state">No YouTube trailer found for this title.</p>';
    return;
  }

  media.innerHTML = trailerFrameTemplate(trailerKey, title);
}

async function showMovieDetails(id, mediaType = "movie", autoplayTrailer = false) {
  modalContent.innerHTML = '<p class="empty-state">Loading details...</p>';
  openModal();

  try {
    const details = await getDetails(id, mediaType);

    const title = getTitle({ ...details, media_type: mediaType });
    const poster = details.poster_path ? `${POSTER_BASE}${details.poster_path}` : "https://placehold.co/500x750/111827/e5e7eb?text=No+Image";
    const backdrop = details.backdrop_path ? `${BACKDROP_BASE}${details.backdrop_path}` : "";
    const date = getDate(details) || "N/A";
    const runtime = mediaType === "tv" ? `${details.number_of_seasons || 0} seasons` : details.runtime ? `${details.runtime} mins` : "N/A";
    const genres = (details.genres || []).map((genre) => genre.name).join(", ") || "N/A";
    const mediaHtml = `<img class="trailer-fallback" src="${backdrop || poster}" alt="${escapeHtml(title)} backdrop" />`;

    modalContent.innerHTML = `
      <div class="details-media">${mediaHtml}</div>
      <div class="details-layout">
        <img src="${poster}" alt="${escapeHtml(title)} poster" />
        <div>
          <h4 class="details-title">${escapeHtml(title)}</h4>
          <p class="details-meta">${escapeHtml(date)} - ${escapeHtml(runtime)} - ${escapeHtml(genres)}</p>
          <div class="details-actions">
            <button class="play-btn" type="button" data-modal-action="watch" data-movie-id="${id}" data-media-type="${mediaType}">Play</button>
          </div>
          <p class="details-overview">${escapeHtml(details.overview || "No description available.")}</p>
        </div>
      </div>
    `;
    modalPanel.style.backgroundImage = "none";
    if (autoplayTrailer) {
      await playTrailerInModal(id, mediaType);
    }
  } catch (error) {
    modalContent.innerHTML = '<p class="empty-state">Unable to load details right now.</p>';
    console.error("Details error:", error);
  }
}

function openModal() {
  movieModal.classList.add("open");
  movieModal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  movieModal.classList.remove("open");
  movieModal.setAttribute("aria-hidden", "true");
  modalPanel.style.backgroundImage = "none";
  modalContent.innerHTML = '<p class="empty-state">Loading details...</p>';
}

async function openWatchPage(id, mediaType) {
  await showMovieDetails(id, mediaType, true);
}

function updateAuthButtonState() {
  authBtn.textContent = currentUser ? `Logout (${currentUser.name})` : "Sign In";
  authModal.classList.toggle("auth-required", !currentUser);
}

function setAuthMode(signupMode) {
  isSignupMode = signupMode;
  signupForm.classList.toggle("hidden", !signupMode);
  loginForm.classList.toggle("hidden", signupMode);
  authTitle.textContent = signupMode ? "Sign up" : "Sign in";
  authPrompt.textContent = signupMode ? "Already have an Account?" : "New to Netflix?";
  switchAuthModeBtn.textContent = signupMode ? "Sign in" : "Sign up";
  authMessage.textContent = "";
}

function openAuthModal() {
  authModal.classList.add("open");
  authModal.setAttribute("aria-hidden", "false");
}

function closeAuthModal() {
  if (!currentUser) return;
  authModal.classList.remove("open");
  authModal.setAttribute("aria-hidden", "true");
}

async function handleSignup(event) {
  event.preventDefault();
  const firstName = document.getElementById("signup-name").value.trim();
  const lastName = document.getElementById("signup-last-name").value.trim();

  try {
    const data = await fetchApiJson("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        name: [firstName, lastName].filter(Boolean).join(" "),
        email: document.getElementById("signup-email").value.trim(),
        password: document.getElementById("signup-password").value,
      }),
    });
    currentUser = data.user;
    localStorage.setItem("netflixCloneUser", JSON.stringify(currentUser));
    updateAuthButtonState();
    closeAuthModal();
  } catch (error) {
    authMessage.textContent = error.message;
  }
}

async function handleLogin(event) {
  event.preventDefault();

  try {
    const data = await fetchApiJson("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("login-email").value.trim(),
        password: document.getElementById("login-password").value,
      }),
    });
    currentUser = data.user;
    localStorage.setItem("netflixCloneUser", JSON.stringify(currentUser));
    updateAuthButtonState();
    closeAuthModal();
  } catch (error) {
    authMessage.textContent = error.message;
  }
}

[...Object.values(grids), typesWrap].forEach((container) => {
  container.addEventListener("click", async (event) => {
    const card = event.target.closest(".movie-card");
    if (!card) return;

    const mediaType = card.dataset.mediaType || "movie";
    const id = card.dataset.movieId;
    const actionButton = event.target.closest(".mini-action");

    if (actionButton) {
      event.stopPropagation();
      if (actionButton.dataset.action === "watch") await openWatchPage(id, mediaType);
      if (actionButton.dataset.action === "explore") await showMovieDetails(id, mediaType);
      if (actionButton.dataset.action === "my-list") {
        const details = await getDetails(id, mediaType);
        toggleMyList({ ...details, media_type: mediaType });
      }
      return;
    }

    await showMovieDetails(id, mediaType);
  });

  container.addEventListener("keydown", async (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest(".movie-card");
    if (!card) return;
    event.preventDefault();
    await showMovieDetails(card.dataset.movieId, card.dataset.mediaType || "movie");
  });
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    loadView(link.dataset.view);
  });
});

closeModalBtn.addEventListener("click", closeModal);
movieModal.addEventListener("click", (event) => {
  if (event.target.matches("[data-close-modal='true']")) closeModal();
});
modalContent.addEventListener("click", async (event) => {
  const actionButton = event.target.closest("[data-modal-action='watch']");
  if (actionButton) await playTrailerInModal(actionButton.dataset.movieId, actionButton.dataset.mediaType || "movie");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && movieModal.classList.contains("open")) closeModal();
  if (event.key === "Escape" && authModal.classList.contains("open")) closeAuthModal();
});

authBtn.addEventListener("click", () => {
  if (currentUser) {
    currentUser = null;
    localStorage.removeItem("netflixCloneUser");
    updateAuthButtonState();
    setAuthMode(false);
    openAuthModal();
    return;
  }
  setAuthMode(false);
  openAuthModal();
});

closeAuthBtn.addEventListener("click", closeAuthModal);
authModal.addEventListener("click", (event) => {
  if (event.target.matches("[data-close-auth='true']")) closeAuthModal();
});
switchAuthModeBtn.addEventListener("click", () => setAuthMode(!isSignupMode));
signupForm.addEventListener("submit", handleSignup);
loginForm.addEventListener("submit", handleLogin);

updateAuthButtonState();
loadView("home");
if (!currentUser) {
  setAuthMode(false);
  openAuthModal();
}
