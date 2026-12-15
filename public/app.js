// Global Variables and States
const APP_VERSION = "2.6.4";
// The Cloudflare Worker hosts the API. On Pages (or any non-local host) call it
// directly; locally the Express server provides the same /api routes.
const BACKEND_API_BASE = (() => {
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host === "") return "";
  return "https://cinebox.cineboxapp.workers.dev";
})();
// When hosted on Cloudflare Pages, the video CDN blocks datacenter IPs, so route video
// segments through the residential tunnel. Everything else runs on Cloudflare Pages Functions.
const STREAM_PROXY_BASE = "";

const GENRES = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
  10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western", 10759: "Action & Adventure",
  10762: "Kids", 10763: "News", 10764: "Reality", 10765: "Sci-Fi & Fantasy",
  10766: "Soap", 10767: "Talk", 10768: "War & Politics"
};
const GENRE_ORDER = [28, 12, 16, 35, 80, 99, 18, 10751, 14, 36, 27, 10402, 9648, 10749, 878, 10770, 53, 10752, 37, 10759, 10762, 10763, 10764, 10765, 10766, 10767, 10768];
const SEARCH_FILTER_GENRES = [28, 12, 16, 35, 80, 99, 18, 10751, 14, 27, 10402, 9648, 10749, 878];
const MY_LIST_KEY = "cinebox_mylist_v1";
const HISTORY_KEY = "cinebox_history_v1";

// --- Profiles + genre onboarding -------------------------------------------
const PROFILES_KEY = "cinebox_profiles_v1";
const ACTIVE_PROFILE_KEY = "cinebox_active_profile_v1";
const PROFILE_MIGRATION_KEY = "cinebox_profile_migrated_v1";
const MIN_PROFILE_GENRES = 3;

const PROFILE_AVATARS = [
  { id: "ava01", label: "Avatar 1", image: "/avatars/round/avatar-01.webp" },
  { id: "ava02", label: "Avatar 2", image: "/avatars/round/avatar-02.webp" },
  { id: "ava03", label: "Avatar 3", image: "/avatars/round/avatar-03.webp" },
  { id: "ava04", label: "Avatar 4", image: "/avatars/round/avatar-04.webp" },
  { id: "ava05", label: "Avatar 5", image: "/avatars/round/avatar-05.webp" },
  { id: "ava06", label: "Avatar 6", image: "/avatars/round/avatar-06.webp" },
  { id: "ava07", label: "Avatar 7", image: "/avatars/round/avatar-07.webp" },
  { id: "ava08", label: "Avatar 8", image: "/avatars/round/avatar-08.webp" },
  { id: "ava09", label: "Avatar 9", image: "/avatars/round/avatar-09.webp" },
  { id: "ava10", label: "Avatar 10", image: "/avatars/round/avatar-10.webp" },
  { id: "ava11", label: "Avatar 11", image: "/avatars/round/avatar-11.webp" },
  { id: "ava12", label: "Avatar 12", image: "/avatars/round/avatar-12.webp" }
];

// Profiles created before the portrait avatars used symbolic ids. Keep those
// selections working by mapping them onto the new portrait set.
const LEGACY_AVATAR_ALIASES = {
  cinema: "ava01",
  reel: "ava02",
  rocket: "ava03",
  fox: "ava04",
  panda: "ava05",
  ghost: "ava06",
  alien: "ava07",
  moon: "ava08",
  fire: "ava09",
  bolt: "ava10"
};

const ONBOARDING_GENRES = [
  { id: 28, label: "Action", icon: "fa-bolt", example: "Beekeeper", poster: "/A7EByudX0eOzlkQ2FIbogzyazm2.jpg" },
  { id: 12, label: "Adventure", icon: "fa-compass", example: "Uncharted", poster: "/rJHC1RUORuUhtfNb4Npclx0xnOf.jpg" },
  { id: 16, label: "Animation", icon: "fa-film", example: "Inside Out 2", poster: "/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg" },
  { id: 35, label: "Comedy", icon: "fa-face-laugh-beam", example: "The Fall Guy", poster: "/e7olqFmzcIX5c23kX4zSmLPJi8c.jpg" },
  { id: 80, label: "Crime", icon: "fa-user-secret", example: "The Batman", poster: "/74xTEgt7R36Fpooo50r9T25onhq.jpg" },
  { id: 99, label: "Documentary", icon: "fa-book-open", example: "Free Solo", poster: "/v4QfYZMACODlWul9doN9RxE99ag.jpg" },
  { id: 18, label: "Drama", icon: "fa-masks-theater", example: "Oppenheimer", poster: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg" },
  { id: 10751, label: "Family", icon: "fa-people-roof", example: "Paddington 2", poster: "/1OJ9vkD5xPt3skC6KguyXAgagRZ.jpg" },
  { id: 14, label: "Fantasy", icon: "fa-dragon", example: "Harry Potter", poster: "/wuMc08IPKEatf9rnMNXvIDxqP4W.jpg" },
  { id: 36, label: "History", icon: "fa-landmark", example: "Gladiator II", poster: "/2cxhvwyEwRlysAmRH4iodkvo0z5.jpg" },
  { id: 27, label: "Horror", icon: "fa-ghost", example: "A Quiet Place", poster: "/hU42CRk14JuPEdqZG3AWmagiPAP.jpg" },
  { id: 10402, label: "Music", icon: "fa-music", example: "Bohemian", poster: "/lHu1wtNaczFPGFDTrjCSzeLPTKN.jpg" },
  { id: 9648, label: "Mystery", icon: "fa-magnifying-glass", example: "Knives Out", poster: "/pThyQovXQrw2m0s9x82twj48Jq4.jpg" },
  { id: 10749, label: "Romance", icon: "fa-heart", example: "Anyone but You", poster: "/5qHoazZiaLe7oFBok7XlUhg96f2.jpg" },
  { id: 878, label: "Sci-Fi", icon: "fa-rocket", example: "Dune 2", poster: "/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg" },
  { id: 53, label: "Thriller", icon: "fa-eye", example: "Gone Girl", poster: "/ts996lKsxvjkO2yiYG0ht4qAicO.jpg" },
  { id: 10752, label: "War", icon: "fa-jet-fighter", example: "1917", poster: "/iZf0KyrE25z1sage4SYFLCCrMi9.jpg" },
  { id: 37, label: "Western", icon: "fa-hat-cowboy", example: "Django", poster: "/7oWY8VDWW7thTzWh3OKYRkWUlD5.jpg" },
  { id: 10759, label: "Action & Adventure", icon: "fa-explosion", example: "Reacher", poster: "/f1VCQIG2iCyOookdgOzwtUpwWC0.jpg" },
  { id: 10762, label: "Kids", icon: "fa-child", example: "Bluey", poster: "/9p4pNoGcuyCfHcGWKNrTopqMWtq.jpg" },
  { id: 10764, label: "Reality", icon: "fa-tv", example: "The Traitors", poster: "/rfTvW2h1k7LHWz9qYTC3kXUAOQZ.jpg" },
  { id: 10767, label: "Talk", icon: "fa-microphone", example: "Tonight Show", poster: "/1N4o5PmmqhlVDrcdJ2RlCFWbLGX.jpg" },
  { id: 10765, label: "Sci-Fi & Fantasy", icon: "fa-user-astronaut", example: "Last of Us", poster: "/dmo6TYuuJgaYinXBPjrgG9mB5od.jpg" },
  { id: 10768, label: "War & Politics", icon: "fa-flag", example: "The Crown", poster: "/1M876KPjulVwppEpldhdc8V4o68.jpg" }
];

function genrePosterUrl(path) {
  if (!path) return "";
  return `https://wsrv.nl/?url=https://image.tmdb.org/t/p/w185${path}&output=webp&w=240`;
}

let profileState = {
  profiles: [],
  activeId: null,
  draft: null,
  editingId: null
};
let catalogLoaded = false;
let forYouRequestId = 0;
let personalizedHeroSet = false;

let activeHeroItem = {
  id: 1300968,
  title: "The Hunger Games: Sunrise on the Reaping",
  mediaType: "movie",
  year: 2026,
  imdbId: "tt32558705",
  originalLanguage: "en",
  desc: "Return to the world of Panem 24 years before Katniss Everdeen volunteers, commencing on the morning of the reaping of the 50th Hunger Games, also known as the Second Quarter Quell."
};

let currentDetailsItem = null;
let activeStreamSources = null;
let hlsInstance = null;
let activeCandidateIndex = 0;
let streamFallbackInProgress = false;
let currentPlayback = null;
let pendingResumeAt = null;
let autoResumePending = false;
let resumeTarget = 0;
let lastProgressSaveAt = 0;
// cineruv signed masters expire after roughly six hours. Refresh a little
// before that, and retry once on a fatal playlist error.
const CINERUV_REFRESH_MARGIN_MS = 5 * 60 * 1000;
const CINERUV_REFRESH_MIN_DELAY_MS = 15 * 1000;
let cineruvRefreshTimer = null;
let cineruvRefreshPromise = null;
let lastCineruvRefreshAt = 0;
let pendingRefreshSeek = null;
let pendingRefreshWasPaused = false;
let streamSessionId = 0;
let lastToastTimer = null;

const catalog = {
  movies: [], shows: [],
  moviePage: 0, showPage: 0,
  movieTotalPages: 1, showTotalPages: 1,
  movieLoading: false, showLoading: false
};
let currentNav = "all";
let animationCatalog = null;
let animationLoadToken = 0;
let searchResults = [];
let searchSelectedGenre = "all";

// --- Player chrome auto-hide ------------------------------------------------
// Android Chrome in fullscreen does not emit mousemove while touching, so we
// listen to pointer/touch events on the whole overlay, and also reschedule the
// fade whenever fullscreen state changes.
let playerChromeTimer = null;
let playerChromeHidden = false;
let chromeWasHiddenOnPointerDown = false;

function playerChromeIsBusy() {
  // Keep the chrome up while the resume prompt is on screen; otherwise the
  // idle timer is free to fade it (Android keeps focus on a <select> after the
  // native picker closes, which must not pin the controls forever).
  const resume = document.getElementById("resume-prompt");
  return !!(resume && !resume.classList.contains("hidden"));
}

function showPlayerChrome(schedule = true) {
  const overlay = document.getElementById("player-overlay");
  if (!overlay) return;
  playerChromeHidden = false;
  overlay.classList.remove("player-ui-hidden");
  if (playerChromeTimer) {
    clearTimeout(playerChromeTimer);
    playerChromeTimer = null;
  }
  if (schedule) schedulePlayerChromeHide();
}

function schedulePlayerChromeHide() {
  const overlay = document.getElementById("player-overlay");
  const video = document.getElementById("video-element");
  if (!overlay || !video) return;
  if (playerChromeTimer) {
    clearTimeout(playerChromeTimer);
    playerChromeTimer = null;
  }
  if (video.paused || overlay.classList.contains("pointer-events-none") || playerChromeIsBusy()) return;
  playerChromeTimer = setTimeout(() => {
    playerChromeTimer = null;
    const v = document.getElementById("video-element");
    if (!v || v.paused || playerChromeIsBusy()) return;
    playerChromeHidden = true;
    overlay.classList.add("player-ui-hidden");
  }, 2600);
}

function hidePlayerChrome() {
  const overlay = document.getElementById("player-overlay");
  const video = document.getElementById("video-element");
  if (!overlay || !video || video.paused) return;
  playerChromeHidden = true;
  overlay.classList.add("player-ui-hidden");
}

function togglePlayerChrome() {
  const overlay = document.getElementById("player-overlay");
  const video = document.getElementById("video-element");
  if (!overlay || !video || overlay.classList.contains("pointer-events-none")) return;
  if (playerChromeHidden) showPlayerChrome();
  else hidePlayerChrome();
}

function resetPlayerChrome() {
  if (playerChromeTimer) {
    clearTimeout(playerChromeTimer);
    playerChromeTimer = null;
  }
  playerChromeHidden = false;
  chromeWasHiddenOnPointerDown = false;
  const overlay = document.getElementById("player-overlay");
  if (overlay) overlay.classList.remove("player-ui-hidden");
}

// iOS Safari still permits pinch zoom even with user-scalable=no, and it can
// also zoom on a double tap. Keep page zoom off while leaving normal scrolling
// and player gestures untouched.
function lockPageZoom() {
  const stopGesture = (event) => event.preventDefault();
  ["gesturestart", "gesturechange", "gestureend"].forEach((type) => {
    document.addEventListener(type, stopGesture, { passive: false });
  });
  document.addEventListener("touchmove", (event) => {
    if (event.touches.length > 1) event.preventDefault();
  }, { passive: false });

  let lastTouchEnd = 0;
  let lastTouchX = 0;
  let lastTouchY = 0;
  document.addEventListener("touchend", (event) => {
    const now = Date.now();
    const touch = event.changedTouches && event.changedTouches[0];
    if (touch) {
      const sameSpot = Math.hypot(touch.clientX - lastTouchX, touch.clientY - lastTouchY) < 28;
      if (now - lastTouchEnd <= 300 && sameSpot && event.touches.length === 0) {
        event.preventDefault();
      }
      lastTouchX = touch.clientX;
      lastTouchY = touch.clientY;
    }
    lastTouchEnd = now;
  }, { passive: false });
}
lockPageZoom();

// On startup
document.addEventListener("DOMContentLoaded", () => {
  console.log(`Cinebox v${APP_VERSION} initialized`);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      refreshCineruvOnResume();
    }
  });

  // Sign-in gate decides when the catalogue loads, so profiles can get their
  // own My List / Continue Watching scope and personalized picks.
  initProfileGate();
  document.addEventListener("click", (event) => {
    if (event.target && event.target.closest && !event.target.closest("#profile-menu-wrap")) {
      closeProfileMenu();
    }
  });

  // Change Navbar bg opacity and blur on scroll
  window.addEventListener("scroll", () => {
    const navbar = document.getElementById("navbar");
    if (window.scrollY > 40) {
      navbar.classList.add("glass-nav");
    } else {
      navbar.classList.remove("glass-nav");
    }
  });

  // HLS Player Progress and time update listeners
  const video = document.getElementById("video-element");
  video.addEventListener("timeupdate", updatePlayerProgress);
  video.addEventListener("playing", hidePlayerLoader);
  video.addEventListener("canplay", hidePlayerLoader);
  video.addEventListener("loadedmetadata", () => {
    document.getElementById("player-time-total").innerText = formatTime(video.duration);
    maybeShowResumePrompt();
  });
  video.addEventListener("ended", () => {
    if (currentPlayback) removeHistoryEntry(currentPlayback.key);
  });

  // Keep the fullscreen button icon/title in sync (standard + Safari webkit events).
  document.addEventListener("fullscreenchange", syncFullscreenButton);
  document.addEventListener("webkitfullscreenchange", syncFullscreenButton);
  document.addEventListener("fullscreenerror", () => console.warn("fullscreenerror"));
  document.addEventListener("webkitfullscreenerror", () => console.warn("webkitfullscreenerror"));
  video.addEventListener("webkitbeginfullscreen", syncFullscreenButton);
  video.addEventListener("webkitendfullscreen", syncFullscreenButton);
  syncFullscreenButton();

  document.addEventListener("keydown", handlePlayerShortcut);

  // Player chrome auto-hide wiring (touch-friendly + Android fullscreen aware).
  const playerOverlay = document.getElementById("player-overlay");
  if (playerOverlay) {
    playerOverlay.addEventListener("pointermove", () => showPlayerChrome(), { passive: true });
    playerOverlay.addEventListener("touchstart", () => showPlayerChrome(), { passive: true });
    playerOverlay.addEventListener("keydown", () => showPlayerChrome());
    playerOverlay.addEventListener("pointerdown", () => {
      chromeWasHiddenOnPointerDown = playerChromeHidden;
      showPlayerChrome();
    }, { passive: true });
    playerOverlay.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") schedulePlayerChromeHide();
    });

    // Tap/click on the video toggles the chrome; a tap that revealed hidden
    // chrome must not immediately hide it again.
    video.addEventListener("click", (event) => {
      if (playerOverlay.classList.contains("pointer-events-none")) return;
      if (event.target && event.target.closest && event.target.closest("#player-hud, #player-topbar")) return;
      if (chromeWasHiddenOnPointerDown) {
        chromeWasHiddenOnPointerDown = false;
        showPlayerChrome();
        return;
      }
      togglePlayerChrome();
    });

    video.addEventListener("play", () => showPlayerChrome());
    video.addEventListener("playing", () => showPlayerChrome());
    video.addEventListener("pause", () => showPlayerChrome(false));
    video.addEventListener("seeking", () => showPlayerChrome());
    video.addEventListener("waiting", () => showPlayerChrome());
    video.addEventListener("webkitbeginfullscreen", () => showPlayerChrome());

    document.addEventListener("fullscreenchange", () => showPlayerChrome());
    document.addEventListener("webkitfullscreenchange", () => showPlayerChrome());
  }
});

// 1. Fetch catalog pages from the backend
async function fetchCatalogPage(type, page) {
  const endpoint = type === "movie" ? "movies" : "shows";
  const res = await fetch(`${BACKEND_API_BASE}/api/browse/${endpoint}?page=${page}&v=${APP_VERSION}`);
  if (!res.ok) throw new Error(`Catalog HTTP ${res.status}`);
  const data = await res.json();
  const items = Array.isArray(data) ? data : (data.items || []);
  return {
    items,
    page: Array.isArray(data) ? page : (data.page || page),
    totalPages: Array.isArray(data) ? 1 : (data.totalPages || 1)
  };
}

// Restart the shared fade-up animation on a catalog section.
function replayFadeUp(element, delay = 0) {
  if (!element || element.classList.contains("hidden")) return;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.classList.remove("animate-fade-up");
  if (reduceMotion) {
    element.style.animationDelay = "0ms";
    return;
  }
  void element.offsetWidth;
  element.style.animationDelay = `${delay}ms`;
  element.classList.add("animate-fade-up");
}

function revealCatalogRows(baseDelay = 0) {
  replayFadeUp(document.getElementById("movies-row"), baseDelay);
  replayFadeUp(document.getElementById("shows-row"), baseDelay + 70);
}

function revealHomeCatalog() {
  replayFadeUp(document.getElementById("hero-section"), 0);
  replayFadeUp(document.getElementById("continue-row"), 80);
  replayFadeUp(document.getElementById("mylist-row"), 110);
  replayFadeUp(document.getElementById("for-you-row"), 140);
  revealCatalogRows(170);
}

async function fetchBrowseGrid() {
  try {
    const [movies, shows] = await Promise.all([
      fetchCatalogPage("movie", 1),
      fetchCatalogPage("tv", 1)
    ]);

    catalog.movies = movies.items;
    catalog.moviePage = movies.page;
    catalog.movieTotalPages = movies.totalPages;

    catalog.shows = shows.items;
    catalog.showPage = shows.page;
    catalog.showTotalPages = shows.totalPages;

    if (!personalizedHeroSet && catalog.movies.length > 0) updateHeroItem(catalog.movies[0]);

    renderSearchGenreChips();
    renderCatalogRows();
    renderTopTen();
    updateLoadMoreButtons();
    renderMyList();
    renderContinueWatching();
  } catch (error) {
    console.error("Failed to load browse grids:", error);
  }
}

function recommendationGenreLabel(genres) {
  return genres
    .slice(0, 3)
    .map(id => GENRES[id])
    .filter(Boolean)
    .join(", ");
}

async function loadRecommendations(profile) {
  const section = document.getElementById("for-you-row");
  const list = document.getElementById("for-you-list");
  const subtitle = document.getElementById("for-you-subtitle");
  if (!section || !list) return;

  const genres = Array.isArray(profile && profile.genres)
    ? [...new Set(profile.genres.map(Number))].filter(id => GENRES[id])
    : [];
  if (!genres.length) {
    section.classList.add("hidden");
    return;
  }

  const requestId = ++forYouRequestId;
  section.classList.remove("hidden");
  replayFadeUp(section);
  if (subtitle) {
    subtitle.innerText = `Because you like ${recommendationGenreLabel(genres)}`;
  }
  list.innerHTML = Array.from({ length: 5 }, () =>
    `<div class="shimmer-loader rounded-xl w-[140px] md:w-[200px] aspect-[2/3]"></div>`
  ).join("");

  try {
    const params = new URLSearchParams({
      genres: genres.join(","),
      mediaType: "all",
      limit: "24"
    });
    const res = await fetch(`${BACKEND_API_BASE}/api/recommendations?${params.toString()}`);
    if (!res.ok) throw new Error(`Recommendations HTTP ${res.status}`);
    const data = await res.json();
    if (requestId !== forYouRequestId) return;

    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) {
      section.classList.add("hidden");
      return;
    }

    list.innerHTML = "";
    items.forEach((item, index) => {
      const card = createMovieCard(item, item.mediaType || "movie", true);
      card.style.animationDelay = `${Math.min(index * 25, 250)}ms`;
      list.appendChild(card);
    });

    // Make the featured slot reflect the viewer instead of the raw trending feed.
    personalizedHeroSet = true;
    updateHeroItem(items[0]);
  } catch (error) {
    console.warn("Could not load personalized picks:", error);
    if (requestId === forYouRequestId) section.classList.add("hidden");
  }
}

async function loadMoreCatalog(type) {
  const isMovie = type === "movie";
  const moreContainer = document.getElementById(isMovie ? "movies-more" : "shows-more");
  const page = isMovie ? catalog.moviePage : catalog.showPage;
  const total = isMovie ? catalog.movieTotalPages : catalog.showTotalPages;
  const loading = isMovie ? catalog.movieLoading : catalog.showLoading;
  if (loading || page >= total) return;

  if (isMovie) catalog.movieLoading = true; else catalog.showLoading = true;
  updateLoadMoreButtons();

  try {
    const data = await fetchCatalogPage(type, page + 1);
    const target = isMovie ? catalog.movies : catalog.shows;
    const seen = new Set(target.map(item => `${item.mediaType}:${item.id}`));
    const newItems = [];
    for (const item of data.items) {
      const key = `${item.mediaType}:${item.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        target.push(item);
        newItems.push(item);
      }
    }
    if (isMovie) {
      catalog.moviePage = data.page;
      catalog.movieTotalPages = data.totalPages;
    } else {
      catalog.showPage = data.page;
      catalog.showTotalPages = data.totalPages;
    }
    renderSearchGenreChips();

    if (newItems.length > 0 && moreContainer) {
      moreContainer.classList.remove("hidden");
      const batch = document.createElement("div");
      batch.className = "catalog-more-batch grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5";
      newItems.forEach((item, idx) => {
        const card = createMovieCard(item, item.mediaType || type, true, { fill: true });
        card.style.animationDelay = `${Math.min(idx * 45, 450)}ms`;
        batch.appendChild(card);
      });
      moreContainer.appendChild(batch);

      requestAnimationFrame(() => {
        const firstCard = batch.querySelector(".movie-card");
        if (!firstCard) return;
        const rect = firstCard.getBoundingClientRect();
        if (rect.top > window.innerHeight - 120 || rect.bottom < 120) {
          firstCard.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    } else if (!newItems.length) {
      showToast("No new titles to add right now.");
    }
  } catch (error) {
    console.error("Failed to load more catalog:", error);
    showToast("Could not load more titles right now.");
  } finally {
    if (isMovie) catalog.movieLoading = false; else catalog.showLoading = false;
    updateLoadMoreButtons();
  }
}

function updateLoadMoreButtons() {
  const movieBtn = document.getElementById("movies-load-more");
  const showBtn = document.getElementById("shows-load-more");
  const animationView = currentNav === "animation";
  const setButton = (btn, loading, page, total, label) => {
    if (!btn) return;
    const more = !animationView && page < total;
    btn.classList.toggle("hidden", !more && !loading);
    btn.style.display = more || loading ? "inline-flex" : "none";
    btn.disabled = loading;
    btn.innerHTML = loading
      ? `<i class="fa-solid fa-circle-notch fa-spin"></i> Loading...`
      : `<i class="fa-solid fa-plus"></i> Load More ${label}`;
  };
  setButton(movieBtn, catalog.movieLoading, catalog.moviePage, catalog.movieTotalPages, "Movies");
  setButton(showBtn, catalog.showLoading, catalog.showPage, catalog.showTotalPages, "TV Shows");
}

function renderSearchGenreChips() {
  const container = document.getElementById("search-genre-chips");
  if (!container) return;

  const chips = [{ id: "all", label: "All" }, ...SEARCH_FILTER_GENRES.map(id => ({ id, label: GENRES[id] }))];
  container.innerHTML = chips.map(chip => {
    const active = String(searchSelectedGenre) === String(chip.id);
    return `<button type="button" onclick="applySearchGenreFilter('${chip.id}')" aria-pressed="${active}" class="flex-shrink-0 px-3 py-2 rounded-full text-xs font-bold border transition ${
      active
        ? "bg-brand-red border-brand-red text-white shadow-lg shadow-brand-red/20"
        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-brand-red"
    }">${chip.label}</button>`;
  }).join("");
}

function applySearchGenreFilter(genreId) {
  searchSelectedGenre = genreId === "all" ? "all" : Number(genreId);
  renderSearchGenreChips();
  if (searchResults.length) populateSearchGrid(searchResults);
}

function filterSearchByGenre(items) {
  if (searchSelectedGenre === "all") return items;
  return items.filter(item => (item.genreIds || []).map(Number).includes(Number(searchSelectedGenre)));
}

function renderCatalogRows() {
  populateCarousel(catalog.movies, "movies-list", "movie");
  populateCarousel(catalog.shows, "shows-list", "tv");
}

// Top 10 --------------------------------------------------------------------
function topTenItems() {
  const seen = new Set();
  return [...catalog.movies, ...catalog.shows]
    .filter(item => item && item.id && Number.isFinite(Number(item.rating)))
    .filter(item => {
      const key = `${item.mediaType || "movie"}:${item.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Number(b.rating) - Number(a.rating))
    .slice(0, 10);
}

function updateTopTenVisibility() {
  const section = document.getElementById("top10-row");
  if (!section) return;
  const searching = searchHiddenState !== null;
  section.classList.toggle(
    "hidden",
    section.dataset.ready !== "1" || currentNav !== "all" || searching
  );
}

function renderTopTen() {
  const section = document.getElementById("top10-row");
  const list = document.getElementById("top10-list");
  if (!section || !list) return;

  const items = topTenItems();
  if (items.length < 5) {
    section.dataset.ready = "0";
    section.classList.add("hidden");
    list.innerHTML = "";
    return;
  }

  section.dataset.ready = "1";
  list.innerHTML = "";

  items.forEach((item, index) => {
    const card = createMovieCard(item, item.mediaType || "movie", true, { rank: index + 1 });
    card.style.animationDelay = `${Math.min(index * 25, 250)}ms`;
    list.appendChild(card);
  });

  updateTopTenVisibility();
}

// Animation is a filtered view over both catalogues, sourced from the
// recommendation endpoint so the first page is not limited to whatever
// animated titles happened to appear in the browse feed.
const ANIMATION_GENRE_ID = 16;

function itemGenreIds(item) {
  const raw = item && (item.genreIds || item.genre_ids);
  return Array.isArray(raw) ? raw.map(Number) : [];
}

function isAnimatedItem(item) {
  return itemGenreIds(item).includes(ANIMATION_GENRE_ID);
}

function setCatalogHeadings(moviesLabel, showsLabel) {
  const moviesHeading = document.getElementById("movies-row-heading");
  const showsHeading = document.getElementById("shows-row-heading");
  if (moviesHeading) moviesHeading.textContent = moviesLabel;
  if (showsHeading) showsHeading.textContent = showsLabel;
}

async function fetchAnimationCatalog() {
  if (animationCatalog) return animationCatalog;

  const params = new URLSearchParams({
    genres: String(ANIMATION_GENRE_ID),
    mediaType: "all",
    limit: "40"
  });

  try {
    const res = await fetch(`${BACKEND_API_BASE}/api/recommendations?${params.toString()}`);
    if (!res.ok) throw new Error(`Animation HTTP ${res.status}`);
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    const typed = items.map(item => ({
      ...item,
      mediaType: item.mediaType === "tv" || item.mediaType === "movie"
        ? item.mediaType
        : (item.name && !item.title ? "tv" : "movie")
    }));

    // The recommendation endpoint ranks by genre overlap but still returns
    // popular titles from other genres to fill its limit. The Animation view
    // must contain only titles tagged with the Animation genre.
    const animated = typed.filter(isAnimatedItem);
    const seen = new Set();
    const unique = animated.filter(item => {
      const key = `${item.mediaType}:${item.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    animationCatalog = {
      movies: unique.filter(item => item.mediaType === "movie"),
      shows: unique.filter(item => item.mediaType === "tv")
    };
  } catch (error) {
    console.warn("Could not load animation catalogue:", error);
    return {
      movies: catalog.movies.filter(isAnimatedItem),
      shows: catalog.shows.filter(isAnimatedItem)
    };
  }

  return animationCatalog;
}

function updateHeroItem(item) {
  activeHeroItem = {
    id: item.id,
    title: item.title,
    mediaType: item.mediaType || "movie",
    year: item.release_date ? item.release_date.split('-')[0] : "2026",
    imdbId: item.imdbId || "",
    originalLanguage: item.originalLanguage || "en",
    desc: item.overview || "Stream this title now on Cinebox.",
    poster: item.poster || null,
    backdrop: item.backdrop_path || item.poster // fallback
  };

  document.getElementById("hero-title").innerText = activeHeroItem.title;
  document.getElementById("hero-description").innerText = activeHeroItem.desc;
  
  if (item.backdrop_path) {
    const backdropUrl = `https://wsrv.nl/?url=https://image.tmdb.org/t/p/original${item.backdrop_path}&output=webp&w=1920`;
    document.getElementById("hero-backdrop").src = backdropUrl;
  }
}

function createMovieCard(item, mediaType, animate = true, { fill = false, rank = null } = {}) {
  const card = document.createElement("div");
  const resolvedType = item.mediaType || mediaType || "movie";
  const listItem = { ...item, mediaType: resolvedType };
  const saved = isInMyList(listItem);
  const widthClass = fill ? "w-full" : "flex-shrink-0 w-[140px] md:w-[200px]";
  card.className = `movie-card group bg-brand-gray border border-white/[0.04] rounded-xl overflow-hidden cursor-pointer ${widthClass} ${
    animate ? "animate-fade-up" : ""
  }`;
  bindCardAction(card, () => openDetails(item.id, resolvedType));

  const posterPath = (item.poster || "").replace('/img/w342', '');
  const posterUrl = item.poster ? `https://wsrv.nl/?url=https://image.tmdb.org/t/p/w342${posterPath}&output=webp` : 'https://placehold.co/342x513/141416/ffffff?text=No+Poster';
  const ratingVal = typeof item.rating === 'number' ? item.rating.toFixed(1) : "7.5";
  const listKey = itemKey(listItem);
  const listButtonClasses = saved
    ? "bg-brand-red border-brand-red"
    : "bg-black/75 border-white/15";
  const rankBadge = rank
    ? `<div class="absolute top-0 left-0 z-10 px-2.5 pt-2 pb-7 bg-gradient-to-br from-black/90 via-black/45 to-transparent pointer-events-none">
         <span class="block text-2xl md:text-3xl font-black leading-none tracking-tighter text-white drop-shadow-lg">${String(rank).padStart(2, "0")}</span>
       </div>`
    : "";

  card.innerHTML = `
    <div class="relative aspect-[2/3] w-full overflow-hidden bg-[#151518]">
      <img src="${posterUrl}" alt="${escapeHtml(item.title || "Untitled")}" class="w-full h-full object-cover" loading="lazy" onerror="this.src='https://placehold.co/342x513/141416/ffffff?text=Error'">
      ${rankBadge}
      <div class="absolute top-2.5 right-2.5 bg-black/80 px-2 py-0.5 rounded-md text-[10px] font-semibold text-green-500 flex items-center gap-1 shadow">
        <i class="fa-solid fa-star text-[9px]"></i> ${ratingVal}
      </div>
      <button type="button" data-card-list-btn data-list-key="${escapeHtml(listKey)}" data-saved="${saved ? "1" : "0"}" aria-pressed="${saved ? "true" : "false"}" class="absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-full ${listButtonClasses} border text-white text-[11px] flex items-center justify-center shadow-lg transition hover:bg-brand-red hover:border-brand-red" aria-label="${saved ? "Remove" : "Add"} ${escapeHtml(item.title || "this title")} ${saved ? "from" : "to"} My List" title="${saved ? "Remove from My List" : "Add to My List"}">
        <i class="fa-solid ${saved ? "fa-check" : "fa-plus"}"></i>
      </button>
    </div>
    <div class="p-3.5">
      <h3 class="text-xs md:text-sm font-bold text-white truncate hover:text-brand-red transition">${escapeHtml(item.title || "Untitled")}</h3>
      <div class="flex items-center gap-1.5 mt-1.5">
        <span class="text-[10px] text-gray-400 font-semibold">${resolvedType === "movie" ? "Movie" : "TV show"}</span>
        <span class="text-[10px] text-gray-600 font-bold">&bull;</span>
        <span class="text-[10px] text-gray-400 font-semibold">${item.release_date ? item.release_date.split('-')[0] : (item.year || '2026')}</span>
      </div>
    </div>
  `;

  const listBtn = card.querySelector("[data-card-list-btn]");
  if (listBtn) {
    listBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleCardMyList(listItem, listBtn);
    });
  }
  return card;
}

function populateCarousel(gridData, elementId, mediaType) {
  const container = document.getElementById(elementId);
  if (!container) return;
  container.innerHTML = "";

  // Ensure gridData is an array
  let items = [];
  if (Array.isArray(gridData)) {
    items = gridData;
  } else if (gridData && typeof gridData === 'object') {
    // If it's an object with a 'results' key (legacy or direct TMDB)
    items = gridData.results || Object.values(gridData);
  }

  if (!items || items.length === 0) {
    container.innerHTML = `<p class="text-gray-500 text-sm py-4">No titles match this filter yet.</p>`;
    return;
  }

  items.forEach((item, idx) => {
    try {
      if (!item || !item.id) return;
      const card = createMovieCard(item, item.mediaType || mediaType, true);
      card.style.animationDelay = `${Math.min(idx * 25, 250)}ms`;
      container.appendChild(card);
    } catch (e) {
      console.error(`Error rendering item ${idx}:`, e);
    }
  });
}

// ---------------------------------------------------------------------------
// My List + Continue Watching (localStorage)
// ---------------------------------------------------------------------------
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// Every profile gets its own My List / Continue Watching namespace.
function activeProfile() {
  if (!profileState.activeId) return null;
  return profileState.profiles.find(profile => profile.id === profileState.activeId) || null;
}

function scopedStorageKey(baseKey) {
  const profile = activeProfile();
  return profile ? `${baseKey}:${profile.id}` : baseKey;
}

// ---------------------------------------------------------------------------
// Profile gate + genre onboarding
// ---------------------------------------------------------------------------
function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function profileAvatar(avatarId) {
  const normalized = LEGACY_AVATAR_ALIASES[avatarId] || avatarId;
  return PROFILE_AVATARS.find(avatar => avatar.id === normalized) || PROFILE_AVATARS[0];
}

function makeProfileId() {
  try {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
  } catch (e) {}
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

function persistProfiles() {
  writeStorage(PROFILES_KEY, profileState.profiles);
}

function readActiveProfileId() {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY) || null;
  } catch (e) {
    return null;
  }
}

function writeActiveProfileId(id) {
  try {
    if (id) localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    else localStorage.removeItem(ACTIVE_PROFILE_KEY);
  } catch (e) {}
}

function initProfileGate() {
  const stored = readStorage(PROFILES_KEY, []);
  profileState.profiles = Array.isArray(stored)
    ? stored.filter(profile => profile && profile.id && profile.name)
    : [];
  const storedActive = readActiveProfileId();
  profileState.activeId = profileState.profiles.some(profile => profile.id === storedActive)
    ? storedActive
    : null;

  showProfileGate();
  if (!profileState.profiles.length) {
    startCreateProfile();
  } else {
    renderProfilePicker();
  }
}

function syncPageScrollLock() {
  const gate = document.getElementById("profile-gate");
  const modal = document.getElementById("detail-modal");
  const player = document.getElementById("player-overlay");
  const locked = Boolean(
    (gate && !gate.classList.contains("is-closed")) ||
    (modal && !modal.classList.contains("pointer-events-none")) ||
    (player && !player.classList.contains("pointer-events-none"))
  );
  document.body.classList.toggle("pg-locked", locked);
}

function showProfileGate() {
  const gate = document.getElementById("profile-gate");
  if (!gate) return;
  gate.classList.remove("is-closed");
  gate.setAttribute("aria-hidden", "false");
  syncPageScrollLock();
}

function hideProfileGate() {
  const gate = document.getElementById("profile-gate");
  if (!gate) return;
  gate.classList.remove("is-picking");
  gate.classList.add("is-closed");
  gate.setAttribute("aria-hidden", "true");
  syncPageScrollLock();
}

function gateShell(content, variant = "") {
  const extra = variant ? ` pg-overflow--${variant}` : "";
  return `
    <div class="pg-overflow${extra} mx-auto w-full">
      ${content}
    </div>
  `;
}

function gateBrand() {
  return `
    <a href="#" class="pg-brand inline-flex items-center select-none" aria-label="Cinebox" onclick="return false;">
      <img src="/logo-dark.png?v=1" alt="Cinebox">
    </a>
  `;
}

function renderProfilePicker() {
  const container = document.getElementById("profile-gate-content");
  if (!container) return;

  const cards = profileState.profiles.map((profile) => {
    const genres = Array.isArray(profile.genres) ? profile.genres : [];
    const isActive = profile.id === profileState.activeId;
    const avatar = profileAvatar(profile.avatar);
    const genreLabel = genres.length
      ? genres.slice(0, 2).map(id => GENRES[id]).filter(Boolean).join(", ")
      : "Needs preferences";
    return `
      <button type="button" class="pg-profile ${isActive ? "is-active" : ""}" onclick="chooseProfile('${escapeHtml(profile.id)}')" aria-label="Sign in as ${escapeHtml(profile.name)}">
        <span class="pg-profile-tile" style="background-image:url('${avatar.image}')" aria-hidden="true"></span>
        <span class="pg-profile-name">${escapeHtml(profile.name)}</span>
        <span class="pg-profile-badge">${genreLabel}</span>
      </button>
    `;
  }).join("");

  container.innerHTML = `
    <div class="pg-picker pg-step">
      <div class="pg-picker-top">${gateBrand()}</div>
      <div class="pg-picker-main">
        <h1 class="pg-picker-title">Who&rsquo;s watching?</h1>
        <p class="pg-picker-sub">Choose a profile to continue.</p>
        <div class="pg-profiles">
          ${cards}
          <button type="button" class="pg-profile" onclick="startCreateProfile()" aria-label="Add a profile">
            <span class="pg-profile-tile pg-profile-add"><i class="fa-solid fa-plus"></i></span>
            <span class="pg-profile-name">Add profile</span>
          </button>
        </div>
        <p class="pg-note pg-picker-note">Profiles are stored on this device.</p>
      </div>
    </div>
  `;
}

function startCreateProfile() {
  const avatar = PROFILE_AVATARS[Math.floor(Math.random() * PROFILE_AVATARS.length)] || PROFILE_AVATARS[0];
  profileState.editingId = null;
  profileState.draft = { name: "", avatar: avatar.id, genres: [] };
  renderCreateProfile();
}

function renderCreateProfile() {
  const container = document.getElementById("profile-gate-content");
  if (!container || !profileState.draft) return;
  const draft = profileState.draft;

  const avatars = PROFILE_AVATARS.map((avatar) => `
    <button type="button" class="pg-avatar-option ${avatar.id === draft.avatar ? "is-selected" : ""}" style="background-image:url('${avatar.image}')" data-avatar="${avatar.id}" aria-label="Choose ${escapeHtml(avatar.label)}" aria-pressed="${avatar.id === draft.avatar}" onclick="selectDraftAvatar('${avatar.id}')"></button>
  `).join("");

  container.innerHTML = gateShell(`
    <div class="w-full">
      <div class="flex items-center justify-between gap-4">
        ${gateBrand()}
        <span class="pg-kicker">Step 1 of 2</span>
      </div>
      <h1 class="pg-title mt-5">Create your profile</h1>
      <p class="pg-sub mt-2.5">Pick a name and an avatar. Next you&rsquo;ll choose the genres you love, and Cinebox will build a home screen around them.</p>

      <div class="mt-5">
        <label for="pg-name" class="pg-label">Profile name</label>
        <input id="pg-name" class="pg-input mt-2" type="text" maxlength="20" autocomplete="off" placeholder="e.g. Jason" value="${escapeHtml(draft.name)}" oninput="updateDraftName(this.value)" onkeydown="if (event.key === 'Enter') { event.preventDefault(); goToGenres(); }">
        <p class="pg-note mt-2">Up to 20 characters.</p>
      </div>

      <div class="mt-4">
        <p class="pg-label">Choose an avatar</p>
        <div class="pg-avatar-grid mt-2.5">${avatars}</div>
      </div>

      <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
        ${profileState.profiles.length ? `<button type="button" class="pg-ghost" onclick="renderProfilePicker()"><i class="fa-solid fa-arrow-left"></i> Back</button>` : "<span></span>"}
        <button id="pg-create-continue" type="button" class="pg-cta" ${draft.name.trim() ? "" : "disabled"} onclick="goToGenres()">
          Continue <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
      <p class="pg-note mt-4"><i class="fa-solid fa-lock mr-1.5"></i> Your profile stays on this device.</p>
    </div>
  `);

  setTimeout(() => {
    const input = document.getElementById("pg-name");
    if (input) input.focus();
  }, 60);
}

function updateDraftName(value) {
  if (!profileState.draft) return;
  profileState.draft.name = String(value || "").slice(0, 20);
  const button = document.getElementById("pg-create-continue");
  if (button) button.disabled = !profileState.draft.name.trim();
}

function selectDraftAvatar(avatarId) {
  if (!profileState.draft) return;
  profileState.draft.avatar = avatarId;
  document.querySelectorAll(".pg-avatar-option").forEach((option) => {
    const selected = option.getAttribute("data-avatar") === avatarId;
    option.classList.toggle("is-selected", selected);
    option.setAttribute("aria-pressed", String(selected));
  });
}

function goToGenres() {
  if (!profileState.draft) return;
  const name = profileState.draft.name.trim();
  if (!name) {
    const input = document.getElementById("pg-name");
    if (input) input.focus();
    return;
  }
  profileState.draft.name = name;
  renderGenreStep();
}

function renderGenreStep() {
  const container = document.getElementById("profile-gate-content");
  if (!container || !profileState.draft) return;
  const draft = profileState.draft;
  const selected = new Set((draft.genres || []).map(Number));
  const editing = Boolean(profileState.editingId);

  const genres = ONBOARDING_GENRES.map((genre, index) => `
    <button type="button" class="pg-genre ${selected.has(genre.id) ? "is-selected" : ""}" style="--i:${index}" data-genre="${genre.id}" aria-pressed="${selected.has(genre.id)}" title="${escapeHtml(genre.label)} — ${escapeHtml(genre.example)}" onclick="toggleProfileGenre(${genre.id})">
      <span class="pg-genre-poster" aria-hidden="true">
        <i class="fa-solid ${genre.icon}"></i>
        ${genre.poster ? `<img src="${genrePosterUrl(genre.poster)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
      </span>
      <span class="pg-genre-copy">
        <span class="pg-genre-name">${escapeHtml(genre.label)}</span>
        <span class="pg-genre-example">${escapeHtml(genre.example)}</span>
      </span>
      <i class="fa-solid fa-check pg-check"></i>
    </button>
  `).join("");

  const count = selected.size;
  const remaining = Math.max(0, MIN_PROFILE_GENRES - count);

  container.innerHTML = gateShell(`
    <div class="flex items-center justify-between gap-4">
      ${gateBrand()}
      <span class="pg-kicker">${editing ? "Personalize" : "Step 2 of 2"}</span>
    </div>

    <h1 class="pg-title mt-5">What do you love to watch?</h1>
    <p class="pg-sub mt-2.5">Pick at least ${MIN_PROFILE_GENRES} genres. We&rsquo;ll use them to rank a <span class="text-brand-red font-bold">Top Picks For You</span> row and tune the featured title on your home screen.</p>

    <div class="pg-genre-grid mt-5" id="pg-genre-grid">${genres}</div>

    <div class="pg-genre-footer">
      <div>
        <p id="pg-genre-count" class="text-xs font-bold ${remaining ? "text-gray-500" : "text-green-600"}">${count} selected${remaining ? ` &middot; pick ${remaining} more` : " &middot; ready"}</p>
        <p class="pg-note mt-1">${editing ? `Editing ${escapeHtml(draft.name)}` : `For ${escapeHtml(draft.name)}`}</p>
      </div>
      <div class="pg-genre-actions">
        <button type="button" class="pg-ghost" onclick="goBackFromGenres()"><i class="fa-solid fa-arrow-left"></i> ${editing ? "Cancel" : "Back"}</button>
        <button id="pg-genre-continue" type="button" class="pg-cta" ${remaining ? "disabled" : ""} onclick="saveProfileGenres()">
          ${editing ? "Save preferences" : "Start watching"} <i class="fa-solid fa-play text-[10px]"></i>
        </button>
      </div>
    </div>
  `, "genres");
}

function toggleProfileGenre(genreId) {
  if (!profileState.draft) return;
  const id = Number(genreId);
  const genres = new Set((profileState.draft.genres || []).map(Number));
  if (genres.has(id)) genres.delete(id);
  else genres.add(id);
  profileState.draft.genres = [...genres];

  const option = document.querySelector(`.pg-genre[data-genre="${id}"]`);
  if (option) {
    option.classList.toggle("is-selected", genres.has(id));
    option.setAttribute("aria-pressed", String(genres.has(id)));
  }

  const remaining = Math.max(0, MIN_PROFILE_GENRES - genres.size);
  const count = document.getElementById("pg-genre-count");
  if (count) {
    count.innerText = `${genres.size} selected${remaining ? ` · pick ${remaining} more` : " · ready"}`;
    count.classList.toggle("text-gray-500", remaining > 0);
    count.classList.toggle("text-green-600", remaining === 0);
  }
  const button = document.getElementById("pg-genre-continue");
  if (button) button.disabled = remaining > 0;
}

function goBackFromGenres() {
  if (profileState.editingId) {
    profileState.editingId = null;
    profileState.draft = null;
    hideProfileGate();
    return;
  }
  if (profileState.profiles.length) {
    profileState.draft = null;
    renderProfilePicker();
  } else {
    renderCreateProfile();
  }
}

function saveProfileGenres() {
  if (!profileState.draft) return;
  const genres = [...new Set((profileState.draft.genres || []).map(Number))];
  if (genres.length < MIN_PROFILE_GENRES) return;

  if (profileState.editingId) {
    const profile = profileState.profiles.find(item => item.id === profileState.editingId);
    if (!profile) return;
    profile.genres = genres;
    persistProfiles();
    profileState.editingId = null;
    profileState.draft = null;
    hideProfileGate();
    renderNavProfile(profile);
    loadRecommendations(profile);
    showToast("Preferences updated");
    return;
  }

  const profile = {
    id: makeProfileId(),
    name: profileState.draft.name.trim(),
    avatar: profileState.draft.avatar,
    genres,
    createdAt: Date.now()
  };
  profileState.profiles.push(profile);
  persistProfiles();
  profileState.draft = null;
  enterCinebox(profile, { loading: true });
}

function chooseProfile(profileId) {
  const profile = profileState.profiles.find(item => item.id === profileId);
  if (!profile) return;
  const genres = Array.isArray(profile.genres) ? profile.genres : [];
  if (genres.length < MIN_PROFILE_GENRES) {
    profileState.editingId = profile.id;
    profileState.draft = { name: profile.name, avatar: profile.avatar, genres: [...genres] };
    renderGenreStep();
    return;
  }
  enterCinebox(profile);
}

async function enterCinebox(profile, { loading = false } = {}) {
  profileState.activeId = profile.id;
  writeActiveProfileId(profile.id);
  migrateLegacyStorage(profile);
  renderNavProfile(profile);

  const startedAt = Date.now();
  if (loading) {
    showProfilePicking(profile);
  } else {
    hideProfileGate();
    revealHomeCatalog();
  }

  const jobs = [];
  if (!catalogLoaded) {
    catalogLoaded = true;
    jobs.push(fetchBrowseGrid());
  } else {
    renderMyList();
    renderContinueWatching();
  }
  jobs.push(loadRecommendations(profile));

  if (!loading) return;

  // Keep the message on screen briefly, then reveal the finished home screen.
  // The timeout is a safety net for a slow provider so the gate never sticks.
  await Promise.race([
    Promise.allSettled(jobs),
    new Promise((resolve) => setTimeout(resolve, 12000))
  ]);
  const remaining = Math.max(0, 1100 - (Date.now() - startedAt));
  if (remaining) await new Promise((resolve) => setTimeout(resolve, remaining));
  hideProfileGate();
  revealHomeCatalog();
}

function showProfilePicking(profile) {
  const container = document.getElementById("profile-gate-content");
  if (!container) return;
  showProfileGate();
  const gate = document.getElementById("profile-gate");
  if (gate) {
    gate.classList.add("is-picking");
    gate.scrollTop = 0;
  }
  container.innerHTML = `
    <div class="pg-picking pg-step" role="status" aria-live="polite">
      <div class="pg-picking-logo">${gateBrand()}</div>
      <div class="pg-picking-mark" aria-hidden="true"><i class="fa-solid fa-clapperboard"></i></div>
      <p class="pg-kicker mt-6">Personalizing your home</p>
      <h1 class="pg-picking-title">Picking what&rsquo;s best for you</h1>
      <p class="pg-picking-sub">Matching ${escapeHtml(profile.name)}&rsquo;s favorite genres with movies and shows&hellip;</p>
    </div>
  `;
}

function migrateLegacyStorage(profile) {
  try {
    if (localStorage.getItem(PROFILE_MIGRATION_KEY)) return;
    for (const baseKey of [MY_LIST_KEY, HISTORY_KEY]) {
      const legacy = localStorage.getItem(baseKey);
      const scoped = `${baseKey}:${profile.id}`;
      if (legacy && !localStorage.getItem(scoped)) localStorage.setItem(scoped, legacy);
    }
    localStorage.setItem(PROFILE_MIGRATION_KEY, "1");
  } catch (e) {}
}

function renderNavProfile(profile) {
  const button = document.getElementById("profile-menu-btn");
  const avatar = document.getElementById("nav-profile-avatar");
  const name = document.getElementById("profile-menu-name");
  if (!button || !avatar) return;
  if (!profile) {
    button.style.display = "none";
    return;
  }
  const chosen = profileAvatar(profile.avatar);
  button.style.display = "inline-flex";
  button.setAttribute("aria-label", `Open ${profile.name}'s profile menu`);
  avatar.style.backgroundImage = `url("${chosen.image}")`;
  avatar.innerHTML = "";
  if (name) name.innerText = profile.name;
}

function toggleProfileMenu(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById("profile-menu");
  const button = document.getElementById("profile-menu-btn");
  if (!menu) return;
  const willOpen = menu.classList.contains("hidden");
  menu.classList.toggle("hidden", !willOpen);
  if (button) button.setAttribute("aria-expanded", String(willOpen));
}

function closeProfileMenu() {
  const menu = document.getElementById("profile-menu");
  const button = document.getElementById("profile-menu-btn");
  if (menu) menu.classList.add("hidden");
  if (button) button.setAttribute("aria-expanded", "false");
}

function switchProfile() {
  closeProfileMenu();
  const overlay = document.getElementById("player-overlay");
  if (overlay && !overlay.classList.contains("pointer-events-none")) {
    try { closePlayer(); } catch (e) {}
  }
  profileState.editingId = null;
  profileState.draft = null;
  renderProfilePicker();
  showProfileGate();
}

function openPreferences() {
  closeProfileMenu();
  const profile = activeProfile();
  if (!profile) return;
  profileState.editingId = profile.id;
  profileState.draft = {
    name: profile.name,
    avatar: profile.avatar,
    genres: [...(profile.genres || [])]
  };
  renderGenreStep();
  showProfileGate();
}

function itemKey(item) {
  return `${item.mediaType || "movie"}:${item.tmdbId || item.id}`;
}

function getMyList() {
  const list = readStorage(scopedStorageKey(MY_LIST_KEY), []);
  return Array.isArray(list) ? list : [];
}

function isInMyList(item) {
  return getMyList().some(entry => itemKey(entry) === itemKey(item));
}

function updateModalListButton() {
  const btn = document.getElementById("modal-list-btn");
  if (!btn || !currentDetailsItem) return;
  const saved = isInMyList(currentDetailsItem);
  btn.innerHTML = saved
    ? `<i class="fa-solid fa-check"></i> In My List`
    : `<i class="fa-solid fa-plus"></i> My List`;
}

function toggleMyList() {
  if (!currentDetailsItem) return;
  const key = itemKey(currentDetailsItem);
  let list = getMyList();
  if (list.some(entry => itemKey(entry) === key)) {
    list = list.filter(entry => itemKey(entry) !== key);
    showToast("Removed from My List");
  } else {
    list.unshift({
      id: currentDetailsItem.tmdbId || currentDetailsItem.id,
      tmdbId: currentDetailsItem.tmdbId || currentDetailsItem.id,
      title: currentDetailsItem.title,
      mediaType: currentDetailsItem.mediaType || "movie",
      poster: currentDetailsItem.poster || null,
      rating: currentDetailsItem.score || 0,
      year: currentDetailsItem.year || "",
      release_date: currentDetailsItem.year ? `${currentDetailsItem.year}-01-01` : "",
      originalLanguage: currentDetailsItem.originalLanguage || "en",
      imdbId: currentDetailsItem.imdbId || ""
    });
    showToast("Added to My List");
  }
  writeStorage(scopedStorageKey(MY_LIST_KEY), list);
  renderMyList();
  updateModalListButton();
  syncAllCardListButtons(currentDetailsItem, list.some(entry => itemKey(entry) === key));
}

function syncCardListButton(btn, saved, title) {
  if (!btn) return;
  btn.dataset.saved = saved ? "1" : "0";
  btn.setAttribute("aria-pressed", String(saved));
  btn.classList.toggle("bg-brand-red", saved);
  btn.classList.toggle("border-brand-red", saved);
  btn.classList.toggle("bg-black/75", !saved);
  btn.classList.toggle("border-white/15", !saved);
  btn.innerHTML = `<i class="fa-solid ${saved ? "fa-check" : "fa-plus"}"></i>`;
  btn.setAttribute("aria-label", `${saved ? "Remove" : "Add"} ${title} ${saved ? "from" : "to"} My List`);
  btn.title = saved ? "Remove from My List" : "Add to My List";
}

function syncAllCardListButtons(item, saved) {
  if (!item) return;
  const key = itemKey(item);
  const title = item.title || item.name || "this title";
  document.querySelectorAll("[data-card-list-btn]").forEach(btn => {
    if (btn.dataset.listKey !== key) return;
    syncCardListButton(btn, saved, title);
  });
}

// One-tap save from any poster, without opening the details panel.
function toggleCardMyList(item) {
  if (!item) return;
  const key = itemKey(item);
  let list = getMyList();
  const exists = list.some(entry => itemKey(entry) === key);
  let saved;
  if (exists) {
    list = list.filter(entry => itemKey(entry) !== key);
    saved = false;
    showToast("Removed from My List");
  } else {
    list.unshift({
      id: item.id,
      tmdbId: item.tmdbId || item.id,
      title: item.title || item.name || "Untitled",
      mediaType: item.mediaType || "movie",
      poster: item.poster || null,
      rating: item.rating || 0,
      year: item.year || (item.release_date ? String(item.release_date).slice(0, 4) : ""),
      release_date: item.release_date || "",
      originalLanguage: item.originalLanguage || "en",
      imdbId: item.imdbId || ""
    });
    saved = true;
    showToast("Added to My List");
  }
  writeStorage(scopedStorageKey(MY_LIST_KEY), list);
  renderMyList();
  updateModalListButton();
  syncAllCardListButtons(item, saved);
}

function renderMyList() {
  const section = document.getElementById("mylist-row");
  const container = document.getElementById("mylist-list");
  if (!section || !container) return;
  const list = getMyList();
  const wasHidden = section.classList.contains("hidden");
  section.classList.toggle("hidden", list.length === 0);
  const count = document.getElementById("mylist-count");
  if (count) count.innerText = list.length ? `${list.length} saved` : "";
  if (list.length) {
    populateCarousel(list, "mylist-list", list[0].mediaType || "movie");
    if (wasHidden) replayFadeUp(section);
  }
}

function historyKeyFor(mediaType, id, seasonId, episodeId) {
  return `${mediaType}:${id}${mediaType === "tv" ? `:${seasonId}:${episodeId}` : ""}`;
}

function getHistory() {
  const list = readStorage(scopedStorageKey(HISTORY_KEY), []);
  return Array.isArray(list) ? list : [];
}

function saveHistoryEntry(entry) {
  const list = getHistory().filter(item => item.key !== entry.key);
  list.unshift(entry);
  writeStorage(scopedStorageKey(HISTORY_KEY), list.slice(0, 24));
}

function removeHistoryEntry(key) {
  writeStorage(scopedStorageKey(HISTORY_KEY), getHistory().filter(entry => entry.key !== key));
  renderContinueWatching();
}

function clearContinueWatching() {
  writeStorage(scopedStorageKey(HISTORY_KEY), []);
  renderContinueWatching();
  showToast("Continue Watching cleared");
}

function posterUrlFor(item) {
  if (!item.poster) return "https://placehold.co/342x513/141416/ffffff?text=No+Poster";
  const path = String(item.poster).replace('/img/w342', '');
  return `https://wsrv.nl/?url=https://image.tmdb.org/t/p/w342${path}&output=webp`;
}

function renderContinueWatching() {
  const section = document.getElementById("continue-row");
  const container = document.getElementById("continue-list");
  if (!section || !container) return;

  const history = getHistory().filter(entry => entry.currentTime > 5);
  const wasHidden = section.classList.contains("hidden");
  section.classList.toggle("hidden", history.length === 0);
  if (!history.length) { container.innerHTML = ""; return; }

  container.innerHTML = history.map(entry => {
    const pct = entry.duration ? Math.min(100, Math.max(1, (entry.currentTime / entry.duration) * 100)) : 1;
    const label = entry.mediaType === "tv" ? `S${entry.seasonId || 1}E${entry.episodeId || 1}` : "Movie";
    return `
      <div class="movie-card bg-brand-gray border border-white/[0.04] rounded-xl overflow-hidden cursor-pointer flex-shrink-0 w-[140px] md:w-[200px]" role="button" tabindex="0" aria-label="Resume ${entry.title}" onclick="resumeHistory('${entry.key}')" onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); resumeHistory('${entry.key}'); }">
        <div class="relative aspect-[2/3] w-full overflow-hidden bg-[#151518]">
          <img src="${posterUrlFor(entry)}" alt="${entry.title}" class="w-full h-full object-cover" loading="lazy" onerror="this.src='https://placehold.co/342x513/141416/ffffff?text=Error'">
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
          <div class="absolute top-2 left-2 bg-black/80 px-2 py-0.5 rounded-md text-[9px] font-semibold text-white">${label}</div>
          <button class="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/75 hover:bg-brand-red text-white text-[10px] flex items-center justify-center" onclick="event.stopPropagation(); removeHistoryEntry('${entry.key}')" aria-label="Remove ${entry.title} from Continue Watching" title="Remove">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <div class="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div class="h-full bg-brand-red" style="width: ${pct}%"></div>
          </div>
        </div>
        <div class="p-3.5">
          <h3 class="text-xs md:text-sm font-bold text-white truncate">${entry.title}</h3>
          <p class="text-[10px] text-gray-400 font-semibold mt-1.5">Continue from ${formatTime(entry.currentTime)}</p>
        </div>
      </div>`;
  }).join("");
  if (wasHidden) replayFadeUp(section);
}

function resumeHistory(key) {
  const entry = getHistory().find(item => item.key === key);
  if (!entry) return;
  const item = {
    id: entry.id,
    tmdbId: entry.tmdbId || entry.id,
    title: entry.title,
    mediaType: entry.mediaType,
    year: entry.year,
    imdbId: entry.imdbId,
    originalLanguage: entry.originalLanguage,
    poster: entry.poster
  };
  startStream(item, entry.seasonId, entry.episodeId, entry.label, entry.currentTime, true);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerText = message;
  toast.classList.remove("hidden");
  if (lastToastTimer) clearTimeout(lastToastTimer);
  lastToastTimer = setTimeout(() => toast.classList.add("hidden"), 2400);
}

// 2. Open Details Modal Panel
function joinCredits(values, fallback = "N/A") {
  const names = (Array.isArray(values) ? values : [])
    .map((entry) => (entry && typeof entry === "object" ? entry.name : entry))
    .map((name) => String(name == null ? "" : name).trim())
    .filter(Boolean);
  return names.length ? names.join(", ") : fallback;
}

async function openDetails(tmdbId, mediaType) {
  const modal = document.getElementById("detail-modal");
  const modalContainer = document.getElementById("modal-container");
  
  modal.classList.remove("opacity-0", "pointer-events-none");
  if (!modalContainer.classList.contains("is-open")) {
    void modalContainer.offsetWidth;
    modalContainer.classList.add("is-open");
  }
  syncPageScrollLock();

  document.getElementById("modal-title").innerText = "Loading details...";
  document.getElementById("modal-desc").innerText = "";
  document.getElementById("modal-cast").innerText = "Loading...";
  document.getElementById("modal-directors").innerText = "Loading...";
  document.getElementById("modal-genres").innerText = "Loading...";
  document.getElementById("modal-backdrop").src = "";
  document.getElementById("tv-selector-section").classList.add("hidden");

  try {
    const res = await fetch(`${BACKEND_API_BASE}/api/details?tmdbId=${tmdbId}&mediaType=${mediaType}`);
    if (!res.ok) throw new Error("Failed to load details");
    const details = await res.json();
    currentDetailsItem = { ...details, mediaType };

    // Fill Modal Information
    document.getElementById("modal-title").innerText = details.title || details.titleEnglish || "Unknown Title";
    document.getElementById("modal-desc").innerText = details.desc || "No description available.";
    document.getElementById("modal-rating").innerText = details.score ? `${details.score.toFixed(1)} Rating` : "7.5 Rating";
    document.getElementById("modal-year").innerText = details.year || "2026";
    document.getElementById("modal-cert").innerText = details.certification || "PG-13";
    document.getElementById("modal-duration").innerText = details.duration ? `${details.duration} min` : "120 min";

    const backdropUrl = details.background ? `https://wsrv.nl/?url=https://image.tmdb.org/t/p/original${details.background.replace('/img/original', '')}&output=webp&w=1280` : 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1280';
    document.getElementById("modal-backdrop").src = backdropUrl;

    // Cast, Directors and Genres
    const actors = joinCredits(Array.isArray(details.actors) ? details.actors.slice(0, 4) : []);
    document.getElementById("modal-cast").innerText = actors;
    document.getElementById("modal-directors").innerText = joinCredits(details.directors);
    document.getElementById("modal-genres").innerText = joinCredits(details.categories);

    // Play & Download Listeners
    document.getElementById("modal-play-btn").onclick = () => {
      if (currentDetailsItem.mediaType === "tv") {
        const seasons = currentDetailsItem.seasons || [];
        const firstSeason = seasons.find(s => Number(s.seasonId) >= 1) || seasons[0];
        const firstEpisode = firstSeason && firstSeason.episodes && firstSeason.episodes[0];
        const seasonNo = firstSeason ? Number(firstSeason.seasonId) : 1;
        startStream(
          currentDetailsItem,
          firstSeason ? firstSeason.seasonId : 1,
          firstEpisode ? firstEpisode.episodeId : 1,
          firstEpisode ? `S${seasonNo}E${firstEpisode.episodeId}: ${firstEpisode.episodeName}` : `S${seasonNo}E1`
        );
      } else {
        startStream(currentDetailsItem);
      }
    };
    document.getElementById("modal-download-btn").onclick = () => downloadMasterPlaylist();
    document.getElementById("modal-list-btn").onclick = () => toggleMyList();
    updateModalListButton();

    // TV Season/Episode rendering
    if (mediaType === "tv" && details.seasons && details.seasons.length > 0) {
      document.getElementById("tv-selector-section").classList.remove("hidden");
      populateSeasons(details.seasons);
    }
  } catch (error) {
    console.error("Error loading details:", error);
    document.getElementById("modal-title").innerText = "Couldn't load this title";
    document.getElementById("modal-desc").innerText = "Check your connection, then open the title again.";
    document.getElementById("modal-cast").innerText = "N/A";
    document.getElementById("modal-directors").innerText = "N/A";
    document.getElementById("modal-genres").innerText = "N/A";
  }
}

function closeModal() {
  const modal = document.getElementById("detail-modal");
  const modalContainer = document.getElementById("modal-container");
  modalContainer.classList.remove("is-open");
  modal.classList.add("opacity-0", "pointer-events-none");
  syncPageScrollLock();
}

// 3. TV Season and Episodes Selector logic
function populateSeasons(seasons) {
  const select = document.getElementById("season-select");
  select.innerHTML = "";
  seasons.forEach((season, index) => {
    const opt = document.createElement("option");
    opt.value = index;
    opt.innerText = season.seasonName || `Season ${index + 1}`;
    select.appendChild(opt);
  });
  loadEpisodesForSeason();
}

async function loadEpisodesForSeason() {
  const select = document.getElementById("season-select");
  const seasonIdx = select.value;
  const season = currentDetailsItem.seasons[seasonIdx];
  const listContainer = document.getElementById("episodes-list");
  listContainer.innerHTML = "";

  if (!season) {
    listContainer.innerHTML = `<p class="text-gray-500 text-xs py-2">No episodes listed for this season.</p>`;
    return;
  }

  // Only season 1 is pre-loaded with details; fetch other seasons on demand.
  if ((!season.episodes || season.episodes.length === 0) && currentDetailsItem.mediaType === "tv") {
    listContainer.innerHTML = `
      <div class="col-span-full py-6 flex items-center justify-center gap-3">
        <div class="w-6 h-6 border-2 border-t-brand-red border-gray-200 rounded-full animate-spin"></div>
        <span class="text-gray-400 text-xs">Loading episodes...</span>
      </div>`;
    try {
      const id = currentDetailsItem.tmdbId || currentDetailsItem.id;
      const res = await fetch(`${BACKEND_API_BASE}/api/season?tmdbId=${id}&season=${season.seasonId}`);
      const data = await res.json();
      season.episodes = (data.episodes || []).map(e => ({
        episodeId: e.episodeId !== undefined ? e.episodeId : e.episode_number,
        episodeName: e.episodeName !== undefined ? e.episodeName : e.name
      }));
    } catch (e) {
      console.warn("Failed to load episodes for season:", e);
      season.episodes = [];
    }
    listContainer.innerHTML = "";
  }

  if (!season.episodes || season.episodes.length === 0) {
    listContainer.innerHTML = `<p class="text-gray-500 text-xs py-2">No episodes listed for this season.</p>`;
    return;
  }

  season.episodes.forEach(episode => {
    const epBtn = document.createElement("button");
    epBtn.className = "bg-white hover:bg-gray-50 text-left text-xs p-4 rounded-xl border border-gray-200 transition flex items-center justify-between group";
    epBtn.onclick = () => startStream(currentDetailsItem, season.seasonId, episode.episodeId, `S${Number(season.seasonId)}E${episode.episodeId}: ${episode.episodeName}`);

    epBtn.innerHTML = `
      <div class="truncate mr-2">
        <span class="font-bold block text-gray-900 group-hover:text-brand-red transition">Episode ${episode.episodeId}</span>
        <span class="text-gray-500 block truncate text-[11px] mt-1 font-light">${episode.episodeName || "No Title"}</span>
      </div>
      <div class="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-brand-red flex items-center justify-center transition">
        <i class="fa-solid fa-play text-gray-500 group-hover:text-white text-[10px] ml-0.5"></i>
      </div>
    `;
    listContainer.appendChild(epBtn);
  });
}

// 4. Search dynamic query
let searchDebounceTimer = null;
let searchRequestToken = 0;
let searchHiddenState = null;
const SEARCH_HIDDEN_IDS = [
  "hero-section",
  "continue-row",
  "mylist-row",
  "top10-row",
  "movies-row",
  "shows-row"
];

// Keep search results focused by temporarily hiding the browse rows. Their
// original hidden state is restored on clear so empty My List/Continue rows do
// not suddenly appear.
function enterSearchMode() {
  if (searchHiddenState) return;
  searchHiddenState = {};
  for (const id of SEARCH_HIDDEN_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    searchHiddenState[id] = el.classList.contains("hidden");
    el.classList.add("hidden");
  }
}

function exitSearchMode() {
  if (!searchHiddenState) return;
  for (const id of SEARCH_HIDDEN_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (!searchHiddenState[id]) el.classList.remove("hidden");
  }
  searchHiddenState = null;
}

function submitSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return;
  if (!input.value.trim()) {
    input.focus();
    return;
  }
  handleSearch({ target: input, key: "Enter" });
}

async function handleSearch(event) {
  const query = event.target.value.trim();
  const requestToken = ++searchRequestToken;
  clearTimeout(searchDebounceTimer);
  const searchSection = document.getElementById("search-section");
  const searchGrid = document.getElementById("search-grid");
  const clearBtn = document.getElementById("search-clear-btn");

  if (!query) {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchResults = [];
    searchSelectedGenre = "all";
    searchSection.classList.add("hidden");
    clearBtn.classList.add("hidden");
    exitSearchMode();
    return;
  }

  searchResults = [];
  searchSelectedGenre = "all";
  clearBtn.classList.remove("hidden");

  if (event.key !== "Enter" && query.length < 2) {
    searchSection.classList.add("hidden");
    exitSearchMode();
    return;
  }

  const runSearch = async () => {
    enterSearchMode();
    searchSection.classList.remove("hidden");
    renderSearchGenreChips();
    searchGrid.innerHTML = `
      <div class="col-span-full py-16 flex flex-col items-center gap-3">
        <div class="w-10 h-10 border-4 border-t-brand-red border-gray-200 rounded-full animate-spin"></div>
        <p class="text-gray-400 text-sm font-medium">Searching movies and TV shows...</p>
      </div>
    `;

    try {
      const res = await fetch(`${BACKEND_API_BASE}/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Search failed");
      const items = await res.json();
      // Ignore stale responses when the user has typed another query.
      if (requestToken !== searchRequestToken) return;
      searchResults = Array.isArray(items) ? items : [];
      renderSearchGenreChips();
      populateSearchGrid(searchResults);
    } catch (error) {
      if (requestToken !== searchRequestToken) return;
      console.error(error);
      searchGrid.innerHTML = `<p class="col-span-full text-red-500 text-center py-6">Failed to retrieve search results. Please try again.</p>`;
    }
  };

  if (event.key === "Enter") {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    runSearch();
    return;
  }

  // Typing: wait until the user pauses so only one request is sent.
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  enterSearchMode();
  searchSection.classList.remove("hidden");
  renderSearchGenreChips();
  searchGrid.innerHTML = `
    <div class="col-span-full py-16 flex flex-col items-center gap-3">
      <div class="w-10 h-10 border-4 border-t-brand-red border-gray-200 rounded-full animate-spin"></div>
      <p class="text-gray-400 text-sm font-medium">Searching movies and TV shows...</p>
    </div>
  `;
  searchDebounceTimer = setTimeout(runSearch, 350);
}

function bindCardAction(card, action) {
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.onclick = action;
  card.onkeydown = (event) => {
    if (event.target !== card) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) action();
  };
}

function populateSearchGrid(items) {
  const searchGrid = document.getElementById("search-grid");
  searchGrid.innerHTML = "";

  if (!items || items.length === 0) {
    searchGrid.innerHTML = `
      <div class="col-span-full py-16 text-center bg-brand-gray border border-white/[0.04] rounded-2xl">
        <i class="fa-solid fa-face-frown text-gray-500 text-3xl mb-3"></i>
        <p class="text-gray-700 font-semibold mb-1">No matching titles found.</p>
        <p class="text-gray-500 text-xs">Try adjusting spelling or search for "Nemo", "Fighter", "Star Wars".</p>
      </div>
    `;
    return;
  }

  const filteredItems = filterSearchByGenre(items);
  if (filteredItems.length === 0) {
    const genreLabel = GENRES[searchSelectedGenre] || "that genre";
    searchGrid.innerHTML = `
      <div class="col-span-full py-16 text-center bg-brand-gray border border-white/[0.04] rounded-2xl">
        <i class="fa-solid fa-filter-circle-xmark text-gray-500 text-3xl mb-3"></i>
        <p class="text-gray-700 font-semibold mb-1">No ${genreLabel} titles in these results.</p>
        <p class="text-gray-500 text-xs mb-4">Try another genre, or go back to all results.</p>
        <button type="button" onclick="applySearchGenreFilter('all')" class="text-gray-900 text-xs font-bold bg-white hover:bg-red-50 border border-gray-200 px-4 py-2 rounded-full transition">Show all results</button>
      </div>
    `;
    return;
  }

  filteredItems.slice(0, 18).forEach(item => {
    const card = document.createElement("div");
    card.className = "movie-card bg-brand-gray border border-white/[0.04] rounded-xl overflow-hidden cursor-pointer";
    bindCardAction(card, () => openDetails(item.id, item.type));

    const posterUrl = item.poster ? `https://wsrv.nl/?url=https://image.tmdb.org/t/p/w342${item.poster.replace('/img/w342', '')}&output=webp` : `https://placehold.co/342x513/141416/ffffff?text=${encodeURIComponent(item.name)}`;

    card.innerHTML = `
      <div class="relative aspect-[2/3] w-full overflow-hidden bg-[#151518]">
        <img src="${posterUrl}" alt="${item.name}" class="w-full h-full object-cover" loading="lazy">
        <div class="absolute top-2 right-2 bg-brand-red text-white font-semibold text-[9px] px-2 py-0.5 rounded shadow">
          ${item.type === "tv" ? "TV" : "Movie"}
        </div>
      </div>
      <div class="p-3.5">
        <h3 class="text-xs md:text-sm font-bold text-white truncate hover:text-brand-red transition">${item.name}</h3>
      </div>
    `;
    searchGrid.appendChild(card);
  });
}

function closeSearch() {
  clearTimeout(searchDebounceTimer);
  searchRequestToken++;
  searchResults = [];
  searchSelectedGenre = "all";
  document.getElementById("searchInput").value = "";
  document.getElementById("search-section").classList.add("hidden");
  document.getElementById("search-clear-btn").classList.add("hidden");
  exitSearchMode();
}

// fprime's CDN serves Cloudflare/WARP clients a 64-second fake playlist of
// image-named fragments instead of the movie. Checking the signed master here
// (it is CORS-enabled) is more reliable than detecting it inside hls.js: a
// flagged source is skipped before playback so the next direct candidate wins.
async function isFlaggedFprimeMaster(url) {
  try {
    const masterRes = await fetch(url, { headers: { Accept: "application/vnd.apple.mpegurl" } });
    if (!masterRes.ok) return true;
    const master = await masterRes.text();
    const variant = master
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line && !line.startsWith("#") && line.includes(".m3u8"));
    if (!variant) return false;
    const variantRes = await fetch(new URL(variant, url).href);
    if (!variantRes.ok) return false;
    const body = await variantRes.text();
    const fragments = body.split(/\r?\n/).filter((line) => line.startsWith("#EXTINF:"));
    const total = fragments.reduce((sum, line) => {
      const match = line.match(/#EXTINF:([\d.]+)/);
      return sum + (match ? parseFloat(match[1]) : 0);
    }, 0);
    const uris = body
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"));
    return (
      fragments.length > 0 &&
      fragments.length <= 12 &&
      total > 0 &&
      total <= 130 &&
      uris.every((uri) => /\.(png|jpe?g)(\?|$)/i.test(uri))
    );
  } catch (e) {
    return false;
  }
}

// fprime publishes a TMDB-keyed catalog with CORS enabled. Cloudflare's edge
// IPs are rejected by that host, but the viewer's browser is not, so resolve
// the signed master client-side and play it directly. The media CDN is
// CORS-enabled; routing it through Cloudflare makes the CDN return a fake
// "disable WARP" warning playlist instead of the movie.
async function resolveFprimeCatalog(tmdbId, mediaType, seasonId, episodeId) {
  try {
    const path =
      mediaType === "tv"
        ? `https://cdn.hls.lol/content/tv/${tmdbId}/${seasonId || 1}/${episodeId || 1}`
        : `https://cdn.hls.lol/content/movie/${tmdbId}`;
    const res = await fetch(path, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.found !== true || typeof data.url !== "string" || !data.url) return null;
    if (data.type !== "mp4" && (await isFlaggedFprimeMaster(data.url))) return { blocked: true };
    return { url: data.url, type: data.type === "mp4" ? "mp4" : "hls" };
  } catch (e) {
    return null;
  }
}

// The status line ships with a pulsing dot in index.html. Writing with
// innerText wipes that span, so keep the dot (and its tone) when updating.
function setPlayerStatus(message, tone = "info") {
  const el = document.getElementById("player-subtitle");
  if (!el) return;
  const dots = { info: "bg-emerald-500", warn: "bg-amber-400", error: "bg-brand-red" };
  el.innerHTML = `<span class="inline-block w-2 h-2 rounded-full ${dots[tone] || dots.info} animate-pulse shrink-0"></span><span class="truncate">${escapeHtml(message)}</span>`;
}

function showPlayerLoader(text = "Loading...") {
  const loader = document.getElementById("player-loading-screen");
  if (!loader) return;
  const label = document.getElementById("player-loader-text");
  if (label) label.textContent = text;
  loader.classList.remove("is-done");
  loader.classList.add("reset");
  void loader.offsetWidth;
  loader.classList.remove("reset");
}

function hidePlayerLoader() {
  const loader = document.getElementById("player-loading-screen");
  if (!loader) return;
  loader.classList.add("is-done");
}

// 5. Streaming and HLS Player logic
async function startStream(item, seasonId = null, episodeId = null, titleSuffix = "", resumeAt = null, autoResume = false) {
  closeModal();
  streamSessionId += 1;
  clearCineruvRefreshTimer();
  cineruvRefreshPromise = null;
  lastCineruvRefreshAt = 0;
  pendingRefreshSeek = null;
  pendingRefreshWasPaused = false;

  const overlay = document.getElementById("player-overlay");
  overlay.classList.remove("opacity-0", "pointer-events-none");
  syncPageScrollLock();
  resetPlayerChrome();
  showPlayerChrome(false);
  showPlayerLoader("Connecting...");
  document.getElementById("resume-prompt").classList.add("hidden");
  currentPlayback = null;
  pendingResumeAt = null;
  autoResumePending = false;
  resumeTarget = 0;

  const title = item.title || item.titleEnglish;
  document.getElementById("player-title").innerText = title;
  setPlayerStatus(titleSuffix ? titleSuffix : `${item.mediaType === "movie" ? "Movie" : "TV Show"} - Connecting...`);

  try {
    const tmdbId = item.tmdbId || item.id;
    const mediaType = item.mediaType || "movie";
    const releaseYear = item.year || (item.release_date ? String(item.release_date).slice(0, 4) : "");

    // TV needs a season + episode; default to S1E1 when Play is used without one.
    if (mediaType === "tv") {
      if (seasonId === null || seasonId === undefined || seasonId === "") seasonId = 1;
      if (episodeId === null || episodeId === undefined || episodeId === "") episodeId = 1;
    }

    let url = `${BACKEND_API_BASE}/api/stream?tmdbId=${tmdbId}&mediaType=${mediaType}&title=${encodeURIComponent(title)}&year=${releaseYear}&imdbId=${item.imdbId || ''}&originalLanguage=${item.originalLanguage || ''}`;
    if (seasonId) url += `&seasonId=${seasonId}`;
    if (episodeId) url += `&episodeId=${episodeId}`;

    const res = await fetch(url);
    let data = {};
    if (res.ok) {
      try {
        data = await res.json();
      } catch (e) {
        data = {};
      }
    }

    // Cloudflare's edge is blocked by fprime's catalog host, but the viewer's
    // browser can fetch it directly (CORS is open). Prefer that source when
    // the backend could not provide it.
    let fprimeBlocked = false;
    if (data.server !== "fprime") {
      const fprime = await resolveFprimeCatalog(tmdbId, mediaType, seasonId, episodeId);
      if (fprime && fprime.blocked) {
        fprimeBlocked = true;
      } else if (fprime) {
        // Direct, CORS-enabled signed URL. The viewer's own connection must
        // fetch it - Cloudflare egress is detected by the CDN and served a
        // 64-second anti-VPN warning playlist instead of the real video.
        const direct = fprime.url;
        data.sources = [{ quality: "Auto", url: direct, kind: fprime.type }];
        data.playlist = direct;
        data.kind = fprime.type;
        data.candidates = [
          { server: "fprime", kind: fprime.type, url: direct, subtitles: [] },
          ...(Array.isArray(data.candidates) ? data.candidates : [])
        ];
        data.subtitles = Array.isArray(data.subtitles) ? data.subtitles : [];
        data.engine = "fprime";
        data.server = "fprime";
      }
    }

    if (!res.ok && !data.playlist && !fprimeBlocked) throw new Error("Failed to resolve stream from backend");
    if (!data.playlist) {
      throw new Error(
        fprimeBlocked
          ? "This title's direct source is blocked on your connection - turn off Cloudflare WARP and refresh."
          : "No direct MP4/HLS stream found"
      );
    }

    activeStreamSources = data;
    activeCandidateIndex = 0;
    scheduleCineruvRefresh(Array.isArray(data.candidates) ? data.candidates[0] : null);
    streamFallbackInProgress = false;
    pendingResumeAt = resumeAt && resumeAt > 5 ? resumeAt : null;
    autoResumePending = !!autoResume;
    resumeTarget = 0;
    lastProgressSaveAt = 0;

    currentPlayback = {
      key: historyKeyFor(mediaType, tmdbId, seasonId, episodeId),
      id: tmdbId,
      tmdbId,
      title,
      mediaType,
      poster: item.poster || null,
      year: releaseYear,
      imdbId: item.imdbId || "",
      originalLanguage: item.originalLanguage || "",
      seasonId,
      episodeId,
      label: titleSuffix || (mediaType === "tv" ? `S${seasonId}E${episodeId}` : "Movie")
    };

    fetchAndSetupSubtitles(tmdbId, mediaType, seasonId, episodeId, item.imdbId, data.subtitles);
    showVideoPlayer();
    loadHlsStream(data.playlist, data.kind);
    setPlayerStatus(titleSuffix ? titleSuffix : `${item.mediaType === "movie" ? "Movie" : "TV Show"} - Playing`);
  } catch (error) {
    hidePlayerLoader();
    console.error("Streaming error:", error);
    setPlayerStatus("Could not start this title. Try again or pick another one.", "error");
  }
}

function showVideoPlayer() {
  const video = document.getElementById("video-element");
  if (video) video.classList.remove("hidden");
}

function clearCineruvRefreshTimer() {
  if (cineruvRefreshTimer) {
    clearTimeout(cineruvRefreshTimer);
    cineruvRefreshTimer = null;
  }
}

// Schedule a refresh for an active cineruv candidate. The signed URL `exp` is
// parsed by the backend, so no client-side signing knowledge is needed.
function scheduleCineruvRefresh(candidate) {
  clearCineruvRefreshTimer();
  if (!candidate || candidate.server !== "cineruv" || !candidate.expiresAt) return;

  const untilExpiry = candidate.expiresAt - Date.now();
  const delay = Math.max(CINERUV_REFRESH_MIN_DELAY_MS, untilExpiry - CINERUV_REFRESH_MARGIN_MS);
  if (delay > 2147483647) return;

  cineruvRefreshTimer = setTimeout(() => {
    cineruvRefreshTimer = null;
    refreshCineruvCandidate({ retry: false });
  }, delay);
}

// Ask the backend for a new signed cineruv URL. When reload is true and this
// candidate is playing, swap the source while preserving position and state.
async function refreshCineruvCandidate({ retry = false, reload = true } = {}) {
  if (!currentPlayback) return false;
  if (cineruvRefreshPromise) return cineruvRefreshPromise;

  const list = activeStreamSources && activeStreamSources.candidates;
  const index = Array.isArray(list) ? list.findIndex(c => c && c.server === "cineruv") : -1;
  if (index < 0) return false;

  const candidate = list[index];
  // One retry per 30 seconds keeps a genuinely broken source from looping.
  if (retry && Date.now() - lastCineruvRefreshAt < 30000) return false;

  const playback = currentPlayback;
  const session = streamSessionId;
  const params = new URLSearchParams({
    tmdbId: String(playback.tmdbId),
    mediaType: playback.mediaType || "movie"
  });
  if (playback.mediaType === "tv") {
    params.set("seasonId", String(playback.seasonId || 1));
    params.set("episodeId", String(playback.episodeId || 1));
  }
  if (playback.originalLanguage) params.set("originalLanguage", playback.originalLanguage);

  const request = (async () => {
    try {
      const res = await fetch(`${BACKEND_API_BASE}/api/cineruv/refresh?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) return false;
      const fresh = await res.json();
      if (!fresh || typeof fresh.url !== "string" || !fresh.url) return false;
      if (session !== streamSessionId || !currentPlayback) return false;

      candidate.url = fresh.url;
      candidate.kind = fresh.kind || "hls";
      candidate.expiresAt = Number.isFinite(fresh.expiresAt) ? fresh.expiresAt : null;
      if (Array.isArray(fresh.subtitles)) candidate.subtitles = fresh.subtitles;
      lastCineruvRefreshAt = Date.now();

      if (activeCandidateIndex === index) {
        scheduleCineruvRefresh(candidate);
        if (reload) {
          const video = document.getElementById("video-element");
          pendingRefreshSeek = video && Number.isFinite(video.currentTime) ? video.currentTime : null;
          pendingRefreshWasPaused = video ? video.paused : false;
          setPlayerStatus("Reconnecting...", "warn");
          loadHlsStream(candidate.url, candidate.kind);
        }
      }
      return true;
    } catch (e) {
      return false;
    }
  })();

  cineruvRefreshPromise = request;
  request.finally(() => {
    if (cineruvRefreshPromise === request) cineruvRefreshPromise = null;
  });
  return request;
}

function refreshCineruvOnResume() {
  const list = activeStreamSources && activeStreamSources.candidates;
  const current = Array.isArray(list) ? list[activeCandidateIndex] : null;
  if (
    current &&
    current.server === "cineruv" &&
    current.expiresAt &&
    current.expiresAt - Date.now() <= CINERUV_REFRESH_MARGIN_MS
  ) {
    refreshCineruvCandidate({ retry: false });
  }
}

function applyPendingRefreshSeek() {
  if (pendingRefreshSeek == null) return false;

  const video = document.getElementById("video-element");
  if (!video) {
    pendingRefreshSeek = null;
    pendingRefreshWasPaused = false;
    return false;
  }

  const seekTo = pendingRefreshSeek;
  const wasPaused = pendingRefreshWasPaused;
  const apply = () => {
    if (pendingRefreshSeek == null) return;
    pendingRefreshSeek = null;
    pendingRefreshWasPaused = false;
    try {
      if (Number.isFinite(seekTo)) video.currentTime = seekTo;
      if (wasPaused) video.pause();
      else video.play().catch(() => {});
      setPlayerStatus("Playing");
    } catch (e) {
      video.play().catch(() => {});
    }
  };

  if (video.readyState >= 1) apply();
  else video.addEventListener("loadedmetadata", apply, { once: true });
  return true;
}

async function handleStreamFailure() {
  if (streamFallbackInProgress) return;

  const list = activeStreamSources && activeStreamSources.candidates;
  const current = Array.isArray(list) ? list[activeCandidateIndex] : null;
  if (current && current.server === "cineruv") {
    streamFallbackInProgress = true;
    setPlayerStatus("Stream link expired — refreshing...", "warn");
    const refreshed = await refreshCineruvCandidate({ retry: true });
    streamFallbackInProgress = false;
    if (refreshed) return;
  }

  tryNextStreamCandidate();
}

function loadHlsStream(m3u8Url, kind) {
  const video = document.getElementById("video-element");

  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }

  // fprime can hand out a progressive MP4 (or report kind:"mp4"). Play those
  // natively instead of handing them to HLS.js.
  if (kind === "mp4" || /\.mp4(\?|$)/i.test(m3u8Url)) {
    video.src = m3u8Url;
    populateQualitySelector(null);
    video.addEventListener("playing", hidePlayerLoader, { once: true });
    video.addEventListener("canplay", hidePlayerLoader, { once: true });
    video.addEventListener("loadeddata", hidePlayerLoader, { once: true });
    video.addEventListener("loadedmetadata", () => {
      if (applyPendingRefreshSeek()) return;
      maybeShowResumePrompt();
    }, { once: true });
    video.addEventListener("error", () => handleStreamFailure(), { once: true });
    if (pendingRefreshSeek == null) video.play().catch(() => {});
    return;
  }

  if (Hls.isSupported()) {
    hlsInstance = new Hls({
      manifestLoadingMaxRetry: 1,
      levelLoadingMaxRetry: 1,
      fragLoadingMaxRetry: 2
    });
    hlsInstance.loadSource(m3u8Url);
    hlsInstance.attachMedia(video);
    hlsInstance.on(Hls.Events.FRAG_LOADED, hidePlayerLoader);
    video.addEventListener("playing", hidePlayerLoader, { once: true });
    video.addEventListener("canplay", hidePlayerLoader, { once: true });
    video.addEventListener("loadeddata", hidePlayerLoader, { once: true });

    // The CDN serves Cloudflare/WARP clients a short fake VOD playlist of
    // image-named fragments (the "disable WARP" warning clip). Never show it:
    // skip straight to the next direct source. Variant details arrive in
    // LEVEL_LOADED, after MANIFEST_PARSED, so check in both places.
    const isWarnPlaylist = (details) => {
      const fragments = details && details.fragments;
      if (!fragments || !fragments.length || fragments.length > 12) return false;
      const total = fragments.reduce((sum, f) => sum + (f.duration || 0), 0);
      return total > 0 && total <= 130 && fragments.every(f => /\.(png|jpe?g)(\?|$)/i.test(f.uri));
    };
    const skipWarnPlaylist = (details) => {
      if (!isWarnPlaylist(details)) return false;
      console.warn("Upstream served the Cloudflare/WARP warning playlist - trying next source.");
      hlsInstance.destroy();
      hlsInstance = null;
      streamFallbackInProgress = false;
      setPlayerStatus("Upstream blocked this source — switching to a backup...", "warn");
      tryNextStreamCandidate();
      return true;
    };
    hlsInstance.on(Hls.Events.LEVEL_LOADED, (event, data) => {
      skipWarnPlaylist(data.details);
    });
    hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
      const level = hlsInstance.levels && hlsInstance.levels[0];
      if (skipWarnPlaylist(level && level.details)) return;
      populateQualitySelector(hlsInstance);
      if (!applyPendingRefreshSeek()) video.play().catch(() => {});
    });
    hlsInstance.on(Hls.Events.ERROR, (event, data) => {
      if (!data.fatal) return;
      console.warn("HLS fatal error:", data.type, data.details);
      handleStreamFailure();
    });
  } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
    video.src = m3u8Url;
    populateQualitySelector(null);
    video.addEventListener("playing", hidePlayerLoader, { once: true });
    video.addEventListener("canplay", hidePlayerLoader, { once: true });
    video.addEventListener("loadeddata", hidePlayerLoader, { once: true });
    video.addEventListener("loadedmetadata", () => {
      if (applyPendingRefreshSeek()) return;
      video.play().catch(() => {});
      maybeShowResumePrompt();
    }, { once: true });
    video.addEventListener("error", () => handleStreamFailure(), { once: true });
  } else {
    alert("HLS streaming is not supported in this browser. Try Chrome/Edge.");
  }
}

async function tryNextStreamCandidate() {
  if (streamFallbackInProgress) return;
  const list = activeStreamSources && activeStreamSources.candidates;
  const failedMessage = "Playback failed. This title has no working direct source right now - try another title.";
  if (!Array.isArray(list)) {
    hidePlayerLoader();
    setPlayerStatus(failedMessage, "error");
    return;
  }

  // Direct MP4/HLS only: skip any candidate without a URL (for example a
  // stale entry returned by an older cached backend).
  let nextIndex = activeCandidateIndex + 1;
  while (nextIndex < list.length && !list[nextIndex].url) nextIndex++;
  if (nextIndex >= list.length) {
    hidePlayerLoader();
    setPlayerStatus(failedMessage, "error");
    return;
  }

  streamFallbackInProgress = true;
  activeCandidateIndex = nextIndex;
  const next = list[nextIndex];
  if (Array.isArray(next.subtitles)) setupSubtitles(next.subtitles);
  console.log(`Trying stream candidate ${nextIndex + 1}/${list.length} (server ${next.server})`);
  const statusMsg = "Connecting...";
  setPlayerStatus(statusMsg, "warn");
  showPlayerLoader(statusMsg);

  // A cineruv backup may have been resolved hours ago and its signed URL may
  // already be stale. Get a fresh one before handing it to the player.
  if (
    next.server === "cineruv" &&
    (!next.expiresAt || next.expiresAt - Date.now() <= CINERUV_REFRESH_MARGIN_MS)
  ) {
    await refreshCineruvCandidate({ retry: false, reload: false });
  }
  scheduleCineruvRefresh(next);

  setTimeout(() => {
    streamFallbackInProgress = false;
    loadHlsStream(next.url, next.kind);
  }, 100);
}

function populateQualitySelector(hls) {
  const select = document.getElementById("player-quality");
  if (!select) return;
  select.innerHTML = "";

  const autoOpt = document.createElement("option");
  autoOpt.value = "-1";
  autoOpt.innerText = "Auto Quality";
  select.appendChild(autoOpt);

  if (hls && Array.isArray(hls.levels) && hls.levels.length) {
    const levels = hls.levels
      .map((level, index) => ({ level, index }))
      .sort((a, b) => (b.level.height || b.level.bitrate || 0) - (a.level.height || a.level.bitrate || 0));

    for (const entry of levels) {
      const height = entry.level.height;
      const bitrate = entry.level.bitrate ? `${Math.round(entry.level.bitrate / 1000)}k` : "";
      const opt = document.createElement("option");
      opt.value = String(entry.index);
      opt.innerText = height ? `${height}p` : (bitrate || `Level ${entry.index + 1}`);
      select.appendChild(opt);
    }
    select.value = hls.autoLevelEnabled ? "-1" : String(hls.currentLevel);
  } else {
    select.value = "-1";
  }
}

function changeQuality() {
  const select = document.getElementById("player-quality");
  if (!select) return;
  if (!hlsInstance) return;
  hlsInstance.currentLevel = Number(select.value);
}

async function fetchAndSetupSubtitles(tmdbId, mediaType, seasonId, episodeId, imdbId, existingSubtitles = []) {
  let list = Array.isArray(existingSubtitles) ? [...existingSubtitles] : [];
  setupSubtitles(list);

  // Always enrich with the backend catalogue (subs2.wing.st + fallback), then merge
  // by id so stream-provided tracks and API tracks can coexist.
  try {
    const qs = new URLSearchParams({
      tmdbId: String(tmdbId),
      mediaType: mediaType || 'movie',
      // Bump when the subtitle provider changes so a day-long CDN/browser
      // cache from the old source is not reused.
      v: '2'
    });
    if (seasonId) qs.set('season', String(seasonId));
    if (episodeId) qs.set('episode', String(episodeId));
    if (imdbId) qs.set('imdbId', String(imdbId));

    const res = await fetch(`${BACKEND_API_BASE}/api/subtitles?${qs.toString()}`);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.subtitles) && json.subtitles.length > 0) {
        const seen = new Set(list.map(s => s.id || s.upstream || s.url || s.downloadUrl).filter(Boolean));
        const perLang = new Map();
        list.forEach(s => {
          const code = (s.language || 'en').toLowerCase().split(/[-_]/)[0];
          perLang.set(code, (perLang.get(code) || 0) + 1);
        });
        for (const sub of json.subtitles) {
          const key = sub.id || sub.upstream || sub.url || sub.downloadUrl;
          if (!key || seen.has(key)) continue;
          const code = (sub.language || 'en').toLowerCase().split(/[-_]/)[0];
          // Keep the selector usable: a few English variants, one or two per language.
          const cap = code === "en" ? 4 : 2;
          if ((perLang.get(code) || 0) >= cap) continue;
          seen.add(key);
          perLang.set(code, (perLang.get(code) || 0) + 1);
          list.push(sub);
        }
        setupSubtitles(list.slice(0, 60));
      }
    }
  } catch (e) {
    console.warn("Failed to fetch external subtitles:", e);
  }
}

let activeSubtitlesList = [];
const subtitleBlobCache = new Map();

function decodeSubtitleText(bytes) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (e) {
    try {
      return new TextDecoder("windows-1252").decode(bytes);
    } catch (e2) {
      return new TextDecoder("utf-8").decode(bytes);
    }
  }
}

function srtToVtt(raw) {
  let text = String(raw || "").replace(/\r\n|\r/g, "\n");
  if (!text.trim()) return "WEBVTT\n\n";
  if (text.trimStart().startsWith("WEBVTT")) {
    return text.trimStart().replace(/\n{3,}/g, "\n\n");
  }
  text = text
    .replace(/\d+\n\d{2}:\d{2}:\d{2}[,.]\d{3} --> [^\n]*\n[^\n]*(opensubtitles|osdb\.link|subscene|addic7ed)[^\n]*\n+/gi, "")
    .replace(/<\/?font\b[^>]*>/gi, "")
    .replace(/\{\\[^}]*\}/g, "")
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
  return "WEBVTT\n\n" + text.replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

async function getSubtitleTrackUrl(subtitle) {
  if (!subtitle) return null;
  const cacheKey = subtitle.id || subtitle.upstream || subtitle.downloadUrl || subtitle.url;
  if (subtitleBlobCache.has(cacheKey)) {
    return subtitleBlobCache.get(cacheKey);
  }

  // Prefer the direct, CORS-enabled file and convert it to WebVTT in the
  // browser. That skips a proxy hop and keeps subtitle switching instant.
  const directUrl = subtitle.upstream || subtitle.downloadUrl || "";
  if (directUrl) {
    try {
      const res = await fetch(directUrl, { mode: "cors" });
      if (res.ok) {
        const bytes = new Uint8Array(await res.arrayBuffer());
        let text;
        if (bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b && typeof DecompressionStream !== "undefined") {
          const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
          text = await new Response(stream).text();
        } else {
          text = decodeSubtitleText(bytes);
        }
        const vtt = srtToVtt(text);
        const blob = new Blob([vtt], { type: "text/vtt" });
        const blobUrl = URL.createObjectURL(blob);
        subtitleBlobCache.set(cacheKey, blobUrl);
        return blobUrl;
      }
    } catch (e) {
      console.warn("Client-side subtitle fetch failed, falling back to proxy:", e);
    }
  }

  // Proxy fallback (same-origin/Worker endpoint returns VTT directly).
  return subtitle.url || null;
}

function setupSubtitles(subtitles) {
  const video = document.getElementById("video-element");
  const select = document.getElementById("player-subtitle-select");
  if (!video) return;

  video.querySelectorAll("track").forEach(track => track.remove());

  const list = Array.isArray(subtitles) ? subtitles.filter(item => item && (item.url || item.downloadUrl)) : [];
  activeSubtitlesList = list;

  if (select) {
    select.innerHTML = '<option value="off" class="bg-[#141416]">Subtitles: Off</option>';
  }

  list.forEach((subtitle, index) => {
    const track = document.createElement("track");
    track.kind = "subtitles";
    track.label = subtitle.label || subtitle.language || `Subtitle ${index + 1}`;
    track.srclang = subtitle.language || "en";
    track.dataset.index = String(index);
    // Loaded lazily in changeSubtitleTrack — preloading every language would
    // fire dozens of subtitle downloads the moment the player opens.
    track.addEventListener("error", () => {
      // Allow a later re-select to retry instead of keeping a broken source.
      track.removeAttribute("src");
    });
    video.appendChild(track);

    if (select) {
      const opt = document.createElement("option");
      opt.value = String(index);
      opt.className = "bg-[#141416]";
      opt.innerText = subtitle.label || subtitle.language.toUpperCase();
      select.appendChild(opt);
    }
  });

  // Text tracks default to hidden
  Array.from(video.textTracks || []).forEach(track => { track.mode = "hidden"; });
}

async function changeSubtitleTrack() {
  const video = document.getElementById("video-element");
  const select = document.getElementById("player-subtitle-select");
  if (!video || !select) return;

  const val = select.value;
  if (val === "off") {
    Array.from(video.textTracks || []).forEach(track => { track.mode = "hidden"; });
    return;
  }

  const trackIndex = Number(val);
  const subData = activeSubtitlesList[trackIndex];
  if (!subData) return;

  const trackEl = video.querySelectorAll("track")[trackIndex];
  if (trackEl && (!trackEl.src || trackEl.src === window.location.href)) {
    const trackUrl = await getSubtitleTrackUrl(subData);
    if (trackUrl) trackEl.src = trackUrl;
  }

  Array.from(video.textTracks || []).forEach((track, idx) => {
    track.mode = idx === trackIndex ? "showing" : "hidden";
  });
}

async function togglePiP() {
  const video = document.getElementById("video-element");
  if (!video || !document.pictureInPictureEnabled) {
    showToast("Picture-in-Picture is not supported in this browser.");
    return;
  }
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else {
      await video.requestPictureInPicture();
    }
  } catch (e) {
    console.warn("PiP failed:", e);
  }
}

function maybeShowResumePrompt() {
  const video = document.getElementById("video-element");
  const prompt = document.getElementById("resume-prompt");
  if (!video || !prompt) return;

  if (pendingResumeAt && pendingResumeAt > 5) {
    const target = pendingResumeAt;
    pendingResumeAt = null;
    if (autoResumePending) {
      autoResumePending = false;
      video.currentTime = target;
      video.play().catch(() => {});
      showToast(`Resumed from ${formatTime(target)}`);
      return;
    }
    resumeTarget = target;
    document.getElementById("resume-time").innerText = formatTime(target);
    prompt.classList.remove("hidden");
    video.pause();
    return;
  }

  if (!currentPlayback) return;
  const saved = getHistory().find(entry => entry.key === currentPlayback.key);
  if (saved && saved.currentTime > 30 && saved.duration && saved.currentTime < saved.duration - 20) {
    resumeTarget = saved.currentTime;
    document.getElementById("resume-time").innerText = formatTime(saved.currentTime);
    prompt.classList.remove("hidden");
    video.pause();
  }
}

function resumePlayback() {
  const video = document.getElementById("video-element");
  document.getElementById("resume-prompt").classList.add("hidden");
  if (resumeTarget > 5) video.currentTime = resumeTarget;
  resumeTarget = 0;
  video.play().catch(() => {});
}

function dismissResume() {
  const video = document.getElementById("video-element");
  document.getElementById("resume-prompt").classList.add("hidden");
  resumeTarget = 0;
  video.currentTime = 0;
  video.play().catch(() => {});
}

function saveCurrentProgress(force = false) {
  const video = document.getElementById("video-element");
  if (!currentPlayback || !video || !Number.isFinite(video.duration) || video.duration <= 0) return;

  const now = Date.now();
  if (!force && now - lastProgressSaveAt < 15000) return;
  lastProgressSaveAt = now;

  const currentTime = video.currentTime;
  if (currentTime < 5) return;

  if (currentTime >= video.duration - 15) {
    removeHistoryEntry(currentPlayback.key);
    return;
  }

  saveHistoryEntry({
    ...currentPlayback,
    currentTime,
    duration: video.duration,
    updatedAt: now
  });
  renderContinueWatching();
}

function changeSpeed() {
  const select = document.getElementById("player-speed");
  const video = document.getElementById("video-element");
  video.playbackRate = parseFloat(select.value);
}

// 6. Player Control Functions
function togglePlay() {
  const video = document.getElementById("video-element");
  const btn = document.getElementById("player-play-pause-btn");
  if (video.paused) {
    video.play();
    btn.innerHTML = `<i class="fa-solid fa-pause"></i>`;
    btn.setAttribute("aria-label", "Pause");
    btn.title = "Pause";
  } else {
    video.pause();
    btn.innerHTML = `<i class="fa-solid fa-play"></i>`;
    btn.setAttribute("aria-label", "Play");
    btn.title = "Play";
  }
}

function skipForward() {
  const video = document.getElementById("video-element");
  if (!Number.isFinite(video.duration)) return;
  video.currentTime = Math.min(video.duration, video.currentTime + 10);
}

function skipBackward() {
  const video = document.getElementById("video-element");
  if (!Number.isFinite(video.duration)) return;
  video.currentTime = Math.max(0, video.currentTime - 10);
}

function updateVolumeUI(volume, muted) {
  const slider = document.getElementById("volume-slider");
  const btn = document.getElementById("player-mute-btn");
  const level = Math.max(0, Math.min(1, Number(volume) || 0));
  const shown = muted ? 0 : level;

  if (slider) {
    slider.value = shown;
    slider.style.setProperty("--volume", `${shown * 100}%`);
    slider.setAttribute("aria-valuenow", String(Math.round(shown * 100)));
  }

  if (btn) {
    btn.innerHTML = muted || level === 0
      ? `<i class="fa-solid fa-volume-xmark"></i>`
      : level < 0.5
        ? `<i class="fa-solid fa-volume-low"></i>`
        : `<i class="fa-solid fa-volume-high"></i>`;
  }
}

function toggleMute() {
  const video = document.getElementById("video-element");
  video.muted = !video.muted;
  updateVolumeUI(video.volume, video.muted);
}

function changeVolume(event) {
  const video = document.getElementById("video-element");
  const vol = Math.max(0, Math.min(1, parseFloat(event.target.value) || 0));
  video.volume = vol;
  video.muted = vol === 0;
  updateVolumeUI(vol, video.muted);
}

function updatePlayerProgress() {
  const video = document.getElementById("video-element");
  const fill = document.getElementById("player-progress-fill");
  const current = document.getElementById("player-time-current");
  const track = document.getElementById("player-progress-track");

  if (video.currentTime > 0.05) {
    hidePlayerLoader();
  }

  if (video.duration) {
    const pct = (video.currentTime / video.duration) * 100;
    fill.style.width = `${pct}%`;
    current.innerText = formatTime(video.currentTime);
    if (track) {
      track.setAttribute("aria-valuenow", String(Math.round(pct)));
      track.setAttribute("aria-valuetext", `${formatTime(video.currentTime)} of ${formatTime(video.duration)}`);
    }
    saveCurrentProgress(false);
  }
}

function handlePlayerShortcut(event) {
  const overlay = document.getElementById("player-overlay");
  if (!overlay || overlay.classList.contains("pointer-events-none")) return;
  showPlayerChrome();
  const tag = event.target && event.target.tagName;
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

  switch (event.key.toLowerCase()) {
    case " ":
    case "k":
      event.preventDefault();
      togglePlay();
      break;
    case "arrowright":
      event.preventDefault();
      skipForward();
      break;
    case "arrowleft":
      event.preventDefault();
      skipBackward();
      break;
    case "arrowup":
      event.preventDefault();
      setPlayerVolume(Math.min(1, document.getElementById("video-element").volume + 0.1));
      break;
    case "arrowdown":
      event.preventDefault();
      setPlayerVolume(Math.max(0, document.getElementById("video-element").volume - 0.1));
      break;
    case "m":
      toggleMute();
      break;
    case "f":
      toggleFullScreen();
      break;
  }
}

function setPlayerVolume(volume) {
  const video = document.getElementById("video-element");
  const vol = Math.max(0, Math.min(1, Number(volume) || 0));
  video.volume = vol;
  video.muted = vol === 0;
  updateVolumeUI(vol, video.muted);
}

function seekVideo(event) {
  const video = document.getElementById("video-element");
  const track = document.getElementById("player-progress-track");
  if (!video.duration) return;
  const rect = track.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const pct = Math.min(1, Math.max(0, clickX / rect.width));
  video.currentTime = pct * video.duration;
}

function seekVideoByKeyboard(event) {
  const video = document.getElementById("video-element");
  if (!video.duration) return;
  const step = event.shiftKey ? 30 : 5;
  let next = video.currentTime;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") next += step;
  else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next -= step;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = video.duration;
  else return;
  event.preventDefault();
  video.currentTime = Math.min(video.duration, Math.max(0, next));
  updatePlayerProgress();
}

// --- Fullscreen helpers -----------------------------------------------------
// Safari/iOS specifics:
//  * macOS Safari < 16.4 / iPadOS expose webkit-prefixed APIs.
//  * iPhone Safari has NO element fullscreen API at all — only the <video>
//    element can enter native fullscreen via webkitEnterFullscreen(), and it
//    must be called synchronously inside the tap to keep user activation.
function getFullscreenElement() {
  return document.fullscreenElement
    || document.webkitFullscreenElement
    || document.webkitFullScreenElement
    || null;
}

function isAnyFullscreen() {
  if (getFullscreenElement()) return true;
  const video = document.getElementById("video-element");
  return !!(video && video.webkitDisplayingFullscreen);
}

function exitPlayerFullscreen() {
  const video = document.getElementById("video-element");
  if (video && video.webkitDisplayingFullscreen && typeof video.webkitExitFullscreen === "function") {
    try { video.webkitExitFullscreen(); } catch (e) { /* ignore */ }
    return;
  }
  try {
    if (document.exitFullscreen) { document.exitFullscreen(); return; }
    if (document.webkitExitFullscreen) { document.webkitExitFullscreen(); return; }
    if (document.webkitCancelFullScreen) { document.webkitCancelFullScreen(); return; }
  } catch (e) { /* ignore */ }
}

function enterVideoFullscreen(video) {
  if (!video || typeof video.webkitEnterFullscreen !== "function") return false;
  try {
    video.webkitEnterFullscreen();
    return true;
  } catch (e) {
    console.warn("webkitEnterFullscreen failed:", e);
    return false;
  }
}

function reportFullscreenFailure(video) {
  const container = document.getElementById("player-overlay");
  console.warn("Fullscreen unavailable", {
    userAgent: navigator.userAgent,
    fullscreenEnabled: document.fullscreenEnabled,
    hasRequestFullscreen: !!(container && container.requestFullscreen),
    hasWebkitRequestFullscreen: !!(container && container.webkitRequestFullscreen),
    hasVideoEnterFullscreen: !!(video && video.webkitEnterFullscreen),
    videoReadyState: video ? video.readyState : null,
    videoSupportsFullscreen: video ? video.webkitSupportsFullscreen : null
  });
  if (video && video.readyState < 1) {
    showToast("Video is still loading — tap fullscreen again once playback starts.");
  } else {
    showToast("Fullscreen is blocked by this browser.");
  }
}

function toggleFullScreen() {
  if (isAnyFullscreen()) {
    exitPlayerFullscreen();
    return;
  }

  const container = document.getElementById("player-overlay");
  const video = document.getElementById("video-element");
  const isIPhone = /iPhone|iPod/i.test(navigator.userAgent || "");

  // iPhone Safari: only the native video player can go fullscreen. Do this
  // synchronously — any async hop loses the user-gesture requirement.
  if (isIPhone || !container) {
    if (!enterVideoFullscreen(video)) reportFullscreenFailure(video);
    return;
  }

  const request = container.requestFullscreen
    || container.webkitRequestFullscreen
    || container.webkitRequestFullScreen;

  if (request) {
    try {
      const result = request.call(container);
      if (result && typeof result.catch === "function") {
        result.catch(err => {
          console.warn("Fullscreen request failed:", err);
          if (!enterVideoFullscreen(video)) reportFullscreenFailure(video);
        });
        return;
      }
    } catch (e) {
      console.warn("Fullscreen request threw:", e);
      if (!enterVideoFullscreen(video)) reportFullscreenFailure(video);
      return;
    }
    // A few Safari builds silently ignore a non-video fullscreen request.
    setTimeout(() => {
      if (!isAnyFullscreen() && !enterVideoFullscreen(video)) {
        reportFullscreenFailure(video);
      }
    }, 400);
    return;
  }

  if (!enterVideoFullscreen(video)) reportFullscreenFailure(video);
}

function syncFullscreenButton() {
  const btn = document.getElementById("fullscreen-btn");
  if (!btn) return;
  const active = isAnyFullscreen();
  const icon = btn.querySelector("i");
  if (icon) {
    icon.classList.toggle("fa-expand", !active);
    icon.classList.toggle("fa-compress", active);
  }
  const label = active ? "Exit fullscreen" : "Enter fullscreen";
  btn.title = label;
  btn.setAttribute("aria-label", label);
}

function closePlayer() {
  const video = document.getElementById("video-element");
  saveCurrentProgress(true);
  hidePlayerLoader();
  streamSessionId += 1;
  clearCineruvRefreshTimer();
  cineruvRefreshPromise = null;
  lastCineruvRefreshAt = 0;
  pendingRefreshSeek = null;
  pendingRefreshWasPaused = false;
  video.pause();
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }

  // Clear the video element on exit
  video.classList.remove("hidden");

  const overlay = document.getElementById("player-overlay");
  overlay.classList.add("opacity-0", "pointer-events-none");
  syncPageScrollLock();
  resetPlayerChrome();
  document.getElementById("resume-prompt").classList.add("hidden");
  currentPlayback = null;
  pendingResumeAt = null;
  autoResumePending = false;
  resumeTarget = 0;

  if (isAnyFullscreen()) {
    exitPlayerFullscreen();
  }
}

// Helpers
function formatTime(secs) {
  if (isNaN(secs)) return "00:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
}

function downloadCurrentStream() {
  if (!activeStreamSources || (!activeStreamSources.playlist && activeStreamSources.sources.length === 0)) {
    alert("No active stream source.");
    return;
  }
  const url = activeStreamSources.playlist || activeStreamSources.sources[0].url;
  const kind =
    activeStreamSources.kind ||
    (activeStreamSources.sources[0] && activeStreamSources.sources[0].kind) ||
    "hls";
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${document.getElementById("player-title").innerText}.${kind === "mp4" ? "mp4" : "m3u8"}`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function downloadMasterPlaylist() {
  if (!currentDetailsItem) return;
  alert(`Preparing your video stream. Press OK to download.`);
  const link = document.createElement("a");
  let url = `${BACKEND_API_BASE}/api/stream?tmdbId=${currentDetailsItem.tmdbId}&mediaType=${currentDetailsItem.mediaType}&title=${encodeURIComponent(currentDetailsItem.title)}&year=${currentDetailsItem.year}&imdbId=${currentDetailsItem.imdbId || ""}&originalLanguage=${currentDetailsItem.originalLanguage || ""}`;
  if (currentPlayback && currentPlayback.mediaType === "tv" && currentPlayback.seasonId) {
    url += `&seasonId=${currentPlayback.seasonId}&episodeId=${currentPlayback.episodeId || 1}`;
  }
  link.href = url;
  link.setAttribute("target", "_blank");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Scroll a catalogue row to the top without letting the sticky navbar cover
// its heading. The navbar height changes at mobile breakpoints.
function scrollToCatalogRow(row) {
  if (!row) return;
  const navbar = document.getElementById("navbar");
  const offset = (navbar ? navbar.getBoundingClientRect().height : 0) + 16;
  const top = window.scrollY + row.getBoundingClientRect().top - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

// Category links handler
async function selectNav(type) {
  closeSearch();
  currentNav = type;
  updateTopTenVisibility();

  // Styles for navigation links
  const navLinks = ["nav-all", "nav-movie", "nav-tv", "nav-animation"];
  navLinks.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.setAttribute("aria-pressed", String(id === `nav-${type}`));
    if (id === `nav-${type}`) {
      el.classList.add("text-white");
      el.classList.remove("text-gray-400");
    } else {
      el.classList.remove("text-white");
      el.classList.add("text-gray-400");
    }
  });

  const moviesRow = document.getElementById("movies-row");
  const showsRow = document.getElementById("shows-row");
  const moviesMore = document.getElementById("movies-more");
  const showsMore = document.getElementById("shows-more");
  if (!moviesRow || !showsRow) return;

  if (type === "animation") {
    moviesRow.classList.remove("hidden");
    showsRow.classList.remove("hidden");
    moviesMore?.classList.add("hidden");
    showsMore?.classList.add("hidden");
    setCatalogHeadings("Animated Movies", "Animated Series");

    const shimmer = Array.from({ length: 5 }, () =>
      `<div class="shimmer-loader rounded-xl w-[200px] aspect-[2/3]"></div>`
    ).join("");
    const moviesList = document.getElementById("movies-list");
    const showsList = document.getElementById("shows-list");
    if (moviesList) moviesList.innerHTML = shimmer;
    if (showsList) showsList.innerHTML = shimmer;
    updateLoadMoreButtons();

    const token = ++animationLoadToken;
    const data = await fetchAnimationCatalog();
    if (token !== animationLoadToken || currentNav !== "animation") return;

    populateCarousel(data.movies, "movies-list", "movie");
    populateCarousel(data.shows, "shows-list", "tv");
    updateLoadMoreButtons();
    scrollToCatalogRow(moviesRow);
  } else {
    moviesMore?.classList.toggle("hidden", !moviesMore.children.length);
    showsMore?.classList.toggle("hidden", !showsMore.children.length);
    setCatalogHeadings("Movies", "Premium TV Series");
    renderCatalogRows();
    updateLoadMoreButtons();

    if (type === "movie") {
      moviesRow.classList.remove("hidden");
      showsRow.classList.add("hidden");
      scrollToCatalogRow(moviesRow);
    } else if (type === "tv") {
      moviesRow.classList.add("hidden");
      showsRow.classList.remove("hidden");
      scrollToCatalogRow(showsRow);
    } else {
      moviesRow.classList.remove("hidden");
      showsRow.classList.remove("hidden");
    }
  }

  revealCatalogRows();
}

// Carousel scroll logic
function scrollCarousel(elementId, amt) {
  const el = document.getElementById(elementId);
  el.scrollBy({ left: amt, behavior: "smooth" });
}

// Hero Play Actions
function playHero() {
  startStream(activeHeroItem);
}

function showHeroDetails() {
  openDetails(activeHeroItem.id, activeHeroItem.mediaType);
}
