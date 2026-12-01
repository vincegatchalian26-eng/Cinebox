// Global Variables and States
// Automatically uses the current host (works on Render, localhost, or any domain!)
const BACKEND_API_BASE = "";

let activeHeroItem = {
  id: 1300968,
  title: "The Hunger Games: Sunrise on the Reaping",
  mediaType: "movie",
  year: 2026,
  imdbId: "tt32558705",
  desc: "Return to the world of Panem 24 years before Katniss Everdeen volunteers, commencing on the morning of the reaping of the 50th Hunger Games, also known as the Second Quarter Quell."
};

let currentDetailsItem = null;
let activeStreamSources = null;
let hlsInstance = null;

// On startup
document.addEventListener("DOMContentLoaded", () => {
  fetchBrowseGrid();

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
  video.addEventListener("loadedmetadata", () => {
    document.getElementById("player-time-total").innerText = formatTime(video.duration);
  });
});

// 1. Fetch Movies and Shows from backend
async function fetchBrowseGrid() {
  try {
    // Movies Grid
    const moviesRes = await fetch(`${BACKEND_API_BASE}/api/browse/movies`);
    if (moviesRes.ok) {
      const movies = await moviesRes.json();
      populateCarousel(movies, "movies-list", "movie");
    }

    // TV Shows Grid
    const showsRes = await fetch(`${BACKEND_API_BASE}/api/browse/shows`);
    if (showsRes.ok) {
      const shows = await showsRes.json();
      populateCarousel(shows, "shows-list", "tv");
    }
  } catch (error) {
    console.error("Failed to load browse grids:", error);
  }
}

function populateCarousel(gridData, elementId, mediaType) {
  const container = document.getElementById(elementId);
  container.innerHTML = "";

  const items = Object.values(gridData);
  if (items.length === 0) {
    container.innerHTML = `<p class="text-gray-500 text-sm py-4">No titles available.</p>`;
    return;
  }

  items.forEach(item => {
    if (!item.id) return;
    const card = document.createElement("div");
    card.className = "movie-card bg-brand-gray border border-white/[0.04] rounded-xl overflow-hidden cursor-pointer flex-shrink-0 w-[140px] md:w-[200px]";
    card.onclick = () => openDetails(item.id, item.mediaType || mediaType);

    const posterUrl = item.poster ? `https://wsrv.nl/?url=https://image.tmdb.org/t/p/w342${item.poster.replace('/img/w342', '')}&output=webp` : 'https://placehold.co/342x513/141416/ffffff?text=No+Poster';
    const ratingVal = item.rating ? item.rating.toFixed(1) : "7.5";

    card.innerHTML = `
      <div class="relative aspect-[2/3] w-full overflow-hidden bg-[#151518]">
        <img src="${posterUrl}" alt="${item.title}" class="w-full h-full object-cover transition duration-500 hover:scale-105" loading="lazy">
        <div class="absolute top-2.5 right-2.5 bg-black/75 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-extrabold text-green-500 flex items-center gap-1 shadow">
          <i class="fa-solid fa-star text-[9px]"></i> ${ratingVal}
        </div>
        <div class="absolute bottom-2.5 left-2.5 bg-brand-red/90 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded tracking-widest uppercase shadow">
          ${mediaType === "movie" ? "4K" : "HD"}
        </div>
      </div>
      <div class="p-3.5">
        <h3 class="text-xs md:text-sm font-bold text-white truncate hover:text-brand-red transition">${item.title}</h3>
        <div class="flex items-center gap-1.5 mt-1.5">
          <span class="text-[10px] text-gray-400 font-semibold uppercase">${item.mediaType || mediaType}</span>
          <span class="text-[10px] text-gray-600 font-bold">&bull;</span>
          <span class="text-[10px] text-gray-400 font-semibold">${item.release_date ? item.release_date.split('-')[0] : '2026'}</span>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// 2. Open Details Modal Panel
async function openDetails(tmdbId, mediaType) {
  const modal = document.getElementById("detail-modal");
  const modalContainer = document.getElementById("modal-container");
  
  modal.classList.remove("opacity-0", "pointer-events-none");
  modalContainer.classList.remove("scale-95");
  modalContainer.classList.add("scale-100");

  document.getElementById("modal-title").innerText = "Loading details...";
  document.getElementById("modal-desc").innerText = "";
  document.getElementById("modal-cast").innerText = "Loading...";
  document.getElementById("modal-directors").innerText = "Loading...";
  document.getElementById("modal-genres").innerText = "Loading...";
  document.getElementById("modal-backdrop").src = "";
  document.getElementById("tv-selector-section").classList.add("hidden");

  try {
    const res = await fetch(`/api/details?tmdbId=${tmdbId}&mediaType=${mediaType}`);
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
    const actors = details.actors ? details.actors.slice(0, 4).map(a => a.name).join(", ") : "N/A";
    document.getElementById("modal-cast").innerText = actors;
    document.getElementById("modal-directors").innerText = details.directors ? details.directors.join(", ") : "N/A";
    document.getElementById("modal-genres").innerText = details.categories ? details.categories.join(", ") : "N/A";

    // Play & Download Listeners
    document.getElementById("modal-play-btn").onclick = () => startStream(currentDetailsItem);
    document.getElementById("modal-download-btn").onclick = () => downloadMasterPlaylist();

    // TV Season/Episode rendering
    if (mediaType === "tv" && details.seasons && details.seasons.length > 0) {
      document.getElementById("tv-selector-section").classList.remove("hidden");
      populateSeasons(details.seasons);
    }
  } catch (error) {
    console.error("Error loading details:", error);
    document.getElementById("modal-title").innerText = "Whoops, failed to load details.";
  }
}

function closeModal() {
  const modal = document.getElementById("detail-modal");
  const modalContainer = document.getElementById("modal-container");
  modal.classList.add("opacity-0", "pointer-events-none");
  modalContainer.classList.add("scale-95");
  modalContainer.classList.remove("scale-100");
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

function loadEpisodesForSeason() {
  const select = document.getElementById("season-select");
  const seasonIdx = select.value;
  const season = currentDetailsItem.seasons[seasonIdx];
  const listContainer = document.getElementById("episodes-list");
  listContainer.innerHTML = "";

  if (!season || !season.episodes || season.episodes.length === 0) {
    listContainer.innerHTML = `<p class="text-gray-500 text-xs py-2">No episodes listed for this season.</p>`;
    return;
  }

  season.episodes.forEach(episode => {
    const epBtn = document.createElement("button");
    epBtn.className = "bg-brand-lightGray hover:bg-white/[0.04] text-left text-xs p-4 rounded-xl border border-white/[0.03] transition flex items-center justify-between group";
    epBtn.onclick = () => startStream(currentDetailsItem, season.seasonId, episode.episodeId, `S${seasonIdx + 1}E${episode.episodeId}: ${episode.episodeName}`);

    epBtn.innerHTML = `
      <div class="truncate mr-2">
        <span class="font-bold block text-white group-hover:text-brand-red transition">Episode ${episode.episodeId}</span>
        <span class="text-gray-400 block truncate text-[11px] mt-1 font-light">${episode.episodeName || "No Title"}</span>
      </div>
      <div class="w-8 h-8 rounded-full bg-white/5 group-hover:bg-brand-red flex items-center justify-center transition">
        <i class="fa-solid fa-play text-gray-300 group-hover:text-white text-[10px] ml-0.5"></i>
      </div>
    `;
    listContainer.appendChild(epBtn);
  });
}

// 4. Search dynamic query
async function handleSearch(event) {
  const query = event.target.value.trim();
  const searchSection = document.getElementById("search-section");
  const searchGrid = document.getElementById("search-grid");
  const clearBtn = document.getElementById("search-clear-btn");

  if (!query) {
    searchSection.classList.add("hidden");
    clearBtn.classList.add("hidden");
    return;
  }

  clearBtn.classList.remove("hidden");

  if (event.key === "Enter" || query.length >= 3) {
    searchSection.classList.remove("hidden");
    searchGrid.innerHTML = `
      <div class="col-span-full py-16 flex flex-col items-center gap-3">
        <div class="w-10 h-10 border-4 border-t-brand-red border-white/20 rounded-full animate-spin"></div>
        <p class="text-gray-400 text-sm font-medium">Searching Cinebox database...</p>
      </div>
    `;

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Search failed");
      const items = await res.json();
      populateSearchGrid(items);
    } catch (error) {
      console.error(error);
      searchGrid.innerHTML = `<p class="col-span-full text-red-500 text-center py-6">Failed to retrieve search results. Please try again.</p>`;
    }
  }
}

function populateSearchGrid(items) {
  const searchGrid = document.getElementById("search-grid");
  searchGrid.innerHTML = "";

  if (!items || items.length === 0) {
    searchGrid.innerHTML = `
      <div class="col-span-full py-16 text-center bg-brand-gray border border-white/[0.04] rounded-2xl">
        <i class="fa-solid fa-face-frown text-gray-500 text-3xl mb-3"></i>
        <p class="text-gray-300 font-semibold mb-1">No matching titles found.</p>
        <p class="text-gray-500 text-xs">Try adjusting spelling or search for "Nemo", "Fighter", "Star Wars".</p>
      </div>
    `;
    return;
  }

  items.slice(0, 18).forEach(item => {
    const card = document.createElement("div");
    card.className = "movie-card bg-brand-gray border border-white/[0.04] rounded-xl overflow-hidden cursor-pointer";
    card.onclick = () => openDetails(item.id, item.type);

    const posterUrl = `https://wsrv.nl/?url=https://image.tmdb.org/t/p/w342/img/w342&output=webp&error=https://placehold.co/342x513/141416/ffffff?text=${encodeURIComponent(item.name)}`;

    card.innerHTML = `
      <div class="relative aspect-[2/3] w-full overflow-hidden bg-[#151518]">
        <img src="${posterUrl}" alt="${item.name}" class="w-full h-full object-cover transition duration-500 hover:scale-105" loading="lazy">
        <div class="absolute top-2 right-2 bg-brand-red text-white font-extrabold text-[8px] px-2 py-0.5 rounded tracking-widest uppercase shadow">
          ${item.type}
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
  document.getElementById("searchInput").value = "";
  document.getElementById("search-section").classList.add("hidden");
  document.getElementById("search-clear-btn").classList.add("hidden");
}

// 5. Streaming and HLS Player logic
async function startStream(item, seasonId = null, episodeId = null, titleSuffix = "") {
  closeModal();

  const overlay = document.getElementById("player-overlay");
  overlay.classList.remove("opacity-0", "pointer-events-none");

  const title = item.title || item.titleEnglish;
  document.getElementById("player-title").innerText = title;
  document.getElementById("player-subtitle").innerText = titleSuffix ? titleSuffix : `${item.mediaType === "movie" ? "Movie" : "TV Show"} - Connecting secure proxy stream...`;

  try {
    const params = new URLSearchParams({
      tmdbId: item.tmdbId,
      mediaType: item.mediaType,
      title: title,
      year: item.year,
      imdbId: item.imdbId || ""
    });
    if (seasonId) params.append("seasonId", seasonId);
    if (episodeId) params.append("episodeId", episodeId);

    const res = await fetch(`/api/stream?${params.toString()}`);
    if (!res.ok) throw new Error("Could not decrypt stream links");
    const payload = await res.json();
    activeStreamSources = payload;

    // Load native HLS stream
    showVideoPlayer();
    loadHlsStream(payload.playlist || payload.sources[0]?.url);
    populateQualitySelector(payload.sources);
    document.getElementById("player-subtitle").innerText = titleSuffix ? titleSuffix : `${item.mediaType === "movie" ? "Movie" : "TV Show"} - Decryption complete! Playback started.`;
  } catch (error) {
    console.error("Streaming error:", error);
    document.getElementById("player-subtitle").innerText = "Connection failed. Please try another title or season.";
  }
}

function showVideoPlayer() {
  const video = document.getElementById("video-element");
  if (video) video.classList.remove("hidden");
  const iframe = document.getElementById("iframe-element");
  if (iframe) {
    iframe.classList.add("hidden");
    iframe.src = "";
  }
}

function loadHlsStream(m3u8Url) {
  const video = document.getElementById("video-element");

  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }

  if (Hls.isSupported()) {
    hlsInstance = new Hls();
    hlsInstance.loadSource(m3u8Url);
    hlsInstance.attachMedia(video);
    hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
      video.play();
    });
  } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
    video.src = m3u8Url;
    video.addEventListener("loadedmetadata", () => {
      video.play();
    });
  } else {
    alert("HLS streaming is not supported in this browser. Try Chrome/Edge.");
  }
}

function populateQualitySelector(sources) {
  const select = document.getElementById("player-quality");
  select.innerHTML = "";

  const autoOpt = document.createElement("option");
  autoOpt.value = "auto";
  autoOpt.innerText = "Auto Quality";
  select.appendChild(autoOpt);

  sources.forEach(src => {
    const opt = document.createElement("option");
    opt.value = src.url;
    opt.innerText = `${src.quality}`;
    select.appendChild(opt);
  });
}

function changeQuality() {
  const select = document.getElementById("player-quality");
  const url = select.value;
  if (url === "auto") {
    loadHlsStream(activeStreamSources.playlist);
  } else {
    loadHlsStream(url);
  }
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
  } else {
    video.pause();
    btn.innerHTML = `<i class="fa-solid fa-play"></i>`;
  }
}

function skipForward() {
  const video = document.getElementById("video-element");
  video.currentTime = Math.min(video.duration, video.currentTime + 10);
}

function skipBackward() {
  const video = document.getElementById("video-element");
  video.currentTime = Math.max(0, video.currentTime - 10);
}

function toggleMute() {
  const video = document.getElementById("video-element");
  const btn = document.getElementById("player-mute-btn");
  const slider = document.getElementById("volume-slider");

  if (video.muted) {
    video.muted = false;
    btn.innerHTML = `<i class="fa-solid fa-volume-high"></i>`;
    slider.value = video.volume;
  } else {
    video.muted = true;
    btn.innerHTML = `<i class="fa-solid fa-volume-xmark"></i>`;
    slider.value = 0;
  }
}

function changeVolume(event) {
  const video = document.getElementById("video-element");
  const btn = document.getElementById("player-mute-btn");
  const vol = parseFloat(event.target.value);
  video.volume = vol;
  video.muted = (vol === 0);

  if (vol === 0) {
    btn.innerHTML = `<i class="fa-solid fa-volume-xmark"></i>`;
  } else if (vol < 0.5) {
    btn.innerHTML = `<i class="fa-solid fa-volume-low"></i>`;
  } else {
    btn.innerHTML = `<i class="fa-solid fa-volume-high"></i>`;
  }
}

function updatePlayerProgress() {
  const video = document.getElementById("video-element");
  const fill = document.getElementById("player-progress-fill");
  const current = document.getElementById("player-time-current");

  if (video.duration) {
    const pct = (video.currentTime / video.duration) * 100;
    fill.style.width = `${pct}%`;
    current.innerText = formatTime(video.currentTime);
  }
}

function seekVideo(event) {
  const video = document.getElementById("video-element");
  const track = document.getElementById("player-progress-track");
  const rect = track.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const pct = clickX / rect.width;
  video.currentTime = pct * video.duration;
}

function toggleFullScreen() {
  const container = document.getElementById("player-overlay");
  if (!document.fullscreenElement) {
    container.requestFullscreen().catch(err => {
      console.error(err);
    });
  } else {
    document.exitFullscreen();
  }
}

function closePlayer() {
  const video = document.getElementById("video-element");
  video.pause();
  if (hlsInstance) {
    hlsInstance.destroy();
    hlsInstance = null;
  }

  // Clear iframe on exit
  const iframe = document.getElementById("iframe-element");
  iframe.src = "";
  iframe.classList.add("hidden");
  video.classList.remove("hidden");

  const overlay = document.getElementById("player-overlay");
  overlay.classList.add("opacity-0", "pointer-events-none");

  if (document.fullscreenElement) {
    document.exitFullscreen();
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
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${document.getElementById("player-title").innerText}.m3u8`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function downloadMasterPlaylist() {
  if (!currentDetailsItem) return;
  alert(`Preparing your decrypted HLS stream. Press OK to download.`);
  const link = document.createElement("a");
  link.href = `/api/stream?tmdbId=${currentDetailsItem.tmdbId}&mediaType=${currentDetailsItem.mediaType}&title=${encodeURIComponent(currentDetailsItem.title)}&year=${currentDetailsItem.year}&imdbId=${currentDetailsItem.imdbId || ""}`;
  link.setAttribute("target", "_blank");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Category links handler
function selectNav(type) {
  // Styles for navigation links
  const navLinks = ["nav-all", "nav-movie", "nav-tv"];
  navLinks.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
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
  
  if (type === "movie") {
    moviesRow.classList.remove("hidden");
    showsRow.classList.add("hidden");
  } else if (type === "tv") {
    moviesRow.classList.add("hidden");
    showsRow.classList.remove("hidden");
  } else {
    moviesRow.classList.remove("hidden");
    showsRow.classList.remove("hidden");
  }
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
