const params = new URLSearchParams(window.location.search);
const movieId = params.get("movieId");
const apiKey = params.get("apiKey");
const API_BASE_URL = "https://api.themoviedb.org/3";
const POSTER_BASE = "https://image.tmdb.org/t/p/w500";
const root = document.getElementById("watch-root");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }
  return res.json();
}

async function loadWatchPage() {
  if (!movieId || !apiKey) {
    root.innerHTML = "<p>Missing movie information.</p>";
    return;
  }

  try {
    const [details, credits, videos] = await Promise.all([
      fetchJson(`${API_BASE_URL}/movie/${movieId}?api_key=${apiKey}`),
      fetchJson(`${API_BASE_URL}/movie/${movieId}/credits?api_key=${apiKey}`),
      fetchJson(`${API_BASE_URL}/movie/${movieId}/videos?api_key=${apiKey}`),
    ]);

    const trailer = (videos.results || []).find(
      (video) => video.site === "YouTube" && (video.type === "Trailer" || video.type === "Teaser")
    );
    const title = details.title || "Untitled";
    const release = details.release_date || "N/A";
    const runtime = details.runtime ? `${details.runtime} mins` : "N/A";
    const genres = (details.genres || []).map((g) => g.name).join(", ") || "N/A";
    const overview = details.overview || "No description available.";
    const director = (credits.crew || []).find((member) => member.job === "Director");
    const cast = (credits.cast || [])
      .slice(0, 8)
      .map((actor) => `${escapeHtml(actor.name)} as ${escapeHtml(actor.character || "Unknown role")}`)
      .join(", ");
    const poster = details.backdrop_path
      ? `${POSTER_BASE.replace("/w500", "/original")}${details.backdrop_path}`
      : details.poster_path
      ? `${POSTER_BASE}${details.poster_path}`
      : "https://placehold.co/1280x720/111827/e5e7eb?text=No+Trailer";
    const trailerHtml = trailer
      ? `<iframe src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=0&controls=1&rel=0" title="${escapeHtml(
          title
        )} trailer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      : `<img src="${poster}" alt="${escapeHtml(title)} poster" />`;
    const genreChips = (details.genres || []).map((g) => `<span class="chip">${escapeHtml(g.name)}</span>`).join("");

    root.innerHTML = `
      <div class="player">${trailerHtml}</div>
      <section class="meta">
        <h1>${escapeHtml(title)}</h1>
        <p class="sub">${escapeHtml(release)} • ${escapeHtml(runtime)} • ${escapeHtml(genres)}</p>
        <div class="chips">${genreChips || '<span class="chip">Movie</span>'}</div>
        <p class="overview">${escapeHtml(overview)}</p>
        <div class="grid">
          <div class="info-card">
            <div class="label">Director</div>
            <div class="value">${escapeHtml(director ? director.name : "Not available")}</div>
          </div>
          <div class="info-card">
            <div class="label">Actors & Roles</div>
            <div class="value">${cast || "Cast details unavailable."}</div>
          </div>
        </div>
      </section>
    `;
  } catch (error) {
    root.innerHTML = `
      <div class="fallback">
        Unable to load trailer page right now.<br/>
        <a href="https://www.themoviedb.org/movie/${encodeURIComponent(movieId)}" target="_blank" rel="noopener">Open on TMDB</a>
      </div>
    `;
    console.error("Watch page error:", error);
  }
}

loadWatchPage();
