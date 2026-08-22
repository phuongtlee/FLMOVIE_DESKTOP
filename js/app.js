import { fetchMovieList, fetchMovieDetail } from "./api.js";
import {
  genresList,
  countriesList,
  yearsList,
  convertToWebpUrl,
} from "./constants.js";
import {
  renderMovies,
  handleRealtimeUpdate,
  saveToHistory,
  showHistoryGrid,
} from "./ui.js";

let currentPage = 1;
let latestMovieId = null;
let globalCdnDomain = "https://img.phimapi.com";

const movieGrid = document.getElementById("movie-grid");
const loadingText = document.getElementById("loading-text");
const btnLoadMore = document.getElementById("btn-load-more");
const movieModal = document.getElementById("movie-modal");
const modalLoading = document.getElementById("modal-loading");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalBackBtn = document.getElementById("modal-back-btn") || closeModalBtn;
const genreSelect = document.getElementById("genre-select");
const pinGenreBtn = document.getElementById("pin-genre-btn");
const favoriteGenreList = document.getElementById("favorite-genre-list");
const historyBtn = document.getElementById("history-btn");
const searchPopup = document.getElementById("search-popup");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const ratingSelect = document.getElementById("rating-select");

/* ==========================================
   HÀM BỔ TRỢ & QUẢN LÝ THỂ LOẠI YÊU THÍCH
   ========================================== */

function getSearchInputValue() {
  const searchInput = document.getElementById("search-input");
  return searchInput ? searchInput.value.trim() : "";
}

function getFavoriteGenres() {
  try {
    const stored = localStorage.getItem("favoriteGenres");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
}

function setFavoriteGenres(genres) {
  localStorage.setItem("favoriteGenres", JSON.stringify(genres));
  renderFavoriteGenreChips();
}

function isGenreFavorited(slug) {
  return getFavoriteGenres().includes(slug);
}

function updatePinGenreButton() {
  if (!pinGenreBtn || !genreSelect) return;
  const slug = genreSelect.value;
  if (slug === "all") {
    pinGenreBtn.disabled = true;
    pinGenreBtn.classList.remove("active");
    pinGenreBtn.textContent = "☆";
    pinGenreBtn.title = "Chọn thể loại để ghim";
    return;
  }
  pinGenreBtn.disabled = false;
  const favorited = isGenreFavorited(slug);
  pinGenreBtn.classList.toggle("active", favorited);
  pinGenreBtn.textContent = favorited ? "★" : "☆";
  pinGenreBtn.title = favorited ? "Bỏ ghim thể loại này" : "Ghim thể loại này";
}

function renderFavoriteGenreChips() {
  if (!favoriteGenreList) return;
  const favorites = getFavoriteGenres();
  favoriteGenreList.innerHTML = "";

  if (!favorites.length) {
    favoriteGenreList.innerHTML = `<span class="favorite-empty">Chưa ghim thể loại</span>`;
    return;
  }

  favorites.forEach((slug) => {
    const genre = genresList.find((item) => item.slug === slug);
    if (!genre) return;

    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "favorite-genre-chip";
    chip.textContent = genre.name;
    chip.dataset.slug = slug;

    chip.addEventListener("click", () => {
      if (genreSelect) genreSelect.value = slug;
      updatePinGenreButton();
      if (historyBtn) historyBtn.classList.remove("active");
      const searchInput = document.getElementById("search-input");
      if (searchInput) searchInput.value = "";
      if (searchPopup) searchPopup.style.display = "none";
      currentPage = 1;
      movieGrid.innerHTML = "";
      loadMovies();
    });

    const remove = document.createElement("span");
    remove.className = "favorite-genre-unpin";
    remove.title = "Bỏ ghim";
    remove.textContent = "×";
    remove.addEventListener("click", (event) => {
      event.stopPropagation();
      setFavoriteGenres(getFavoriteGenres().filter((item) => item !== slug));
      if (genreSelect && genreSelect.value === slug) updatePinGenreButton();
    });

    chip.appendChild(remove);
    favoriteGenreList.appendChild(chip);
  });
}

function toggleGenreFavorite() {
  if (!genreSelect) return;
  const slug = genreSelect.value;
  if (slug === "all") return;

  const favorites = getFavoriteGenres();
  const nextFavorites = favorites.includes(slug)
    ? favorites.filter((item) => item !== slug)
    : [...favorites, slug];

  setFavoriteGenres(nextFavorites);
  updatePinGenreButton();
}

/* ==========================================
   HÀM PHÁT VIDEO CHUẨN CHO THẺ IFRAME
   ========================================== */

function playVideo(embedUrl) {
  const playerContainer = document.getElementById("player-container");
  const videoIframe = document.getElementById("video-iframe");

  if (!playerContainer || !videoIframe) {
    console.error("Không tìm thấy player-container hoặc video-iframe!");
    return;
  }

  // 1. Ép hiển thị khung player
  playerContainer.style.display = "block";

  // 2. Nạp link embed vào Iframe
  videoIframe.src = embedUrl;

  // 3. Cuộn mượt modal lên đầu để xem phim
  if (movieModal) {
    movieModal.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    playerContainer.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* ==========================================
   HÀM HIỂN THỊ CHI TIẾT PHIM & TẬP PHIM
   ========================================== */

async function openMovieDetail(slug, continueEpisode = null) {
  try {
    movieModal.style.display = "block";
    movieModal.classList.add("active");
    document.body.style.overflow = "hidden";

    // Reset Iframe ban đầu
    const playerContainer = document.getElementById("player-container");
    const videoIframe = document.getElementById("video-iframe");
    if (playerContainer) playerContainer.style.display = "none";
    if (videoIframe) videoIframe.src = "";

    if (modalLoading) modalLoading.style.display = "flex";

    const data = await fetchMovieDetail(slug);
    if (!data || (!data.status && data.status !== "success")) {
      throw new Error("Lỗi dữ liệu phim");
    }

    const movie = (data.data && data.data.item) || data.movie || data.item;
    const episodes =
      data.episodes ||
      (data.data && data.data.item && data.data.item.episodes) ||
      [];

    if (!movie) {
      throw new Error("Không tìm thấy thông tin chi tiết phim");
    }

    // Cập nhật CDN domain nếu API có trả về
    if (data.data && data.data.APP_DOMAIN_CDN_IMAGE) {
      globalCdnDomain = data.data.APP_DOMAIN_CDN_IMAGE;
    }

    saveToHistory(movie, continueEpisode);

    // Xử lý nạp ảnh Poster trong Chi Tiết Phim
    const rawPosterUrl = movie.poster_url || movie.thumb_url;
    const detailPosterElem = document.getElementById("detail-poster");
    if (detailPosterElem) {
      detailPosterElem.src = convertToWebpUrl(rawPosterUrl, globalCdnDomain);
    }

    document.getElementById("detail-title").textContent =
      movie.name || "Đang cập nhật";
    document.getElementById("detail-origin-title").textContent =
      movie.origin_name || "";
    document.getElementById("detail-content").textContent = movie.content
      ? movie.content.replace(/<[^>]*>?/gm, "")
      : "Nội dung phim đang cập nhật.";

    document.getElementById("detail-tags").innerHTML = `
      <span class="tag accent">${movie.year || "N/A"}</span>
      <span class="tag">${movie.quality || "HD"}</span>
      <span class="tag">${movie.episode_current || "Full"}</span>
    `;

    const formatPeopleList = (list) => {
      if (Array.isArray(list))
        return list.length > 0 ? list.join(", ") : "Đang cập nhật";
      if (typeof list === "string" && list.trim() !== "") return list;
      return "Đang cập nhật";
    };

    document.getElementById("info-director").textContent = formatPeopleList(
      movie.director,
    );
    document.getElementById("info-actors").textContent = formatPeopleList(
      movie.actor,
    );

    document.getElementById("info-categories").textContent =
      Array.isArray(movie.category) && movie.category.length > 0
        ? movie.category.map((c) => c.name).join(", ")
        : "Đang cập nhật";

    document.getElementById("info-country").textContent =
      Array.isArray(movie.country) && movie.country.length > 0
        ? movie.country.map((c) => c.name).join(", ")
        : "Đang cập nhật";

    document.getElementById("info-time").textContent =
      movie.time || "Đang cập nhật";

    // Tạo danh sách Tập phim
    const serversWrapper = document.getElementById("servers-wrapper");
    serversWrapper.innerHTML = "";

    if (Array.isArray(episodes)) {
      episodes.forEach((server) => {
        const serverTitle = document.createElement("div");
        serverTitle.className = "server-title";
        serverTitle.textContent = server.server_name || "Server 1";
        serversWrapper.appendChild(serverTitle);

        const episodeList = document.createElement("div");
        episodeList.className = "episode-list";

        if (Array.isArray(server.server_data)) {
          server.server_data.forEach((ep) => {
            const btnEp = document.createElement("button");
            btnEp.className = "btn-episode";
            btnEp.textContent = ep.name;

            btnEp.addEventListener("click", () => {
              document
                .querySelectorAll(".btn-episode")
                .forEach((b) => b.classList.remove("active"));
              btnEp.classList.add("active");

              playVideo(ep.link_embed);

              saveToHistory(movie, {
                name: ep.name,
                link: ep.link_embed,
              });
            });

            episodeList.appendChild(btnEp);
          });
        }

        serversWrapper.appendChild(episodeList);
      });
    }

    if (continueEpisode && continueEpisode.link) {
      playVideo(continueEpisode.link);

      const continueButton = Array.from(
        document.querySelectorAll(".btn-episode"),
      ).find((button) => button.textContent === continueEpisode.name);

      if (continueButton) {
        continueButton.classList.add("active");
      }
    }
  } catch (error) {
    console.error("Lỗi lấy chi tiết phim:", error);
    alert("Không thể tải thông tin bộ phim này!");
    closeModal();
  } finally {
    if (modalLoading) modalLoading.style.display = "none";
  }
}

function closeModal() {
  movieModal.classList.remove("active");
  document.body.style.overflow = "auto";

  const videoIframe = document.getElementById("video-iframe");
  if (videoIframe) videoIframe.src = "";

  setTimeout(() => {
    if (!movieModal.classList.contains("active")) {
      movieModal.style.display = "none";
    }
  }, 260);

  if (historyBtn && historyBtn.classList.contains("active")) {
    movieGrid.innerHTML = "";
    showHistoryGrid(
      movieGrid,
      globalCdnDomain,
      btnLoadMore,
      openMovieDetail,
      continueWatching,
    );
  }
}

function continueWatching(movie) {
  if (!movie || !movie.slug) return;
  openMovieDetail(movie.slug, {
    name: movie.lastEpisodeName,
    link: movie.lastEpisodeLink,
  });
}

/* ==========================================
   TẢI DANH SÁCH PHIM & LỌC DỮ LIỆU
   ========================================== */

function filterMoviesByRating(items, targetRating) {
  if (!items || !Array.isArray(items)) return [];
  if (!targetRating || targetRating === "all") return items;

  const minScore = parseFloat(targetRating);
  return items.filter((item) => {
    const score =
      item.tmdb && item.tmdb.vote_average
        ? parseFloat(item.tmdb.vote_average)
        : 0;
    return score >= minScore;
  });
}

async function loadMovies(isRealtimeCheck = false) {
  if (historyBtn && historyBtn.classList.contains("active")) {
    if (!isRealtimeCheck) btnLoadMore.style.display = "none";
    return;
  }

  try {
    if (!isRealtimeCheck) {
      loadingText.style.display = "block";
      btnLoadMore.disabled = true;
      btnLoadMore.style.display = "inline-block";
    }

    const currentGenre = genreSelect ? genreSelect.value : "all";
    const countrySelect = document.getElementById("country-select");
    const currentCountry = countrySelect ? countrySelect.value : "all";
    const yearSelect = document.getElementById("year-select");
    const currentYear = yearSelect ? yearSelect.value : "all";
    const targetRating = ratingSelect ? ratingSelect.value : "all";

    const keyword = getSearchInputValue();
    let url = "";
    const pageToFetch = isRealtimeCheck ? 1 : currentPage;

    if (keyword !== "") {
      url = `https://phimapi.com/v1/api/tim-kiem?keyword=${encodeURIComponent(
        keyword,
      )}&page=${pageToFetch}&limit=10`;
      if (currentGenre !== "all") url += `&category=${currentGenre}`;
      if (currentCountry !== "all") url += `&country=${currentCountry}`;
      if (currentYear !== "all") url += `&year=${currentYear}`;
    } else if (
      currentGenre === "all" &&
      currentCountry === "all" &&
      currentYear === "all"
    ) {
      url = `https://phimapi.com/v1/api/home?page=${pageToFetch}`;
    } else if (currentYear !== "all") {
      url = `https://phimapi.com/v1/api/nam/${currentYear}?page=${pageToFetch}&limit=10`;
      if (currentGenre !== "all") url += `&category=${currentGenre}`;
      if (currentCountry !== "all") url += `&country=${currentCountry}`;
    } else if (currentCountry !== "all") {
      url = `https://phimapi.com/v1/api/quoc-gia/${currentCountry}?page=${pageToFetch}&limit=10`;
      if (currentGenre !== "all") url += `&category=${currentGenre}`;
    } else {
      url = `https://phimapi.com/v1/api/the-loai/${currentGenre}?page=${pageToFetch}&limit=10`;
    }

    const response = await fetch(url);
    const res = await response.json();

    let rawItems = [];
    if (res.status) {
      if (res.data && res.data.items) {
        rawItems = res.data.items;
        globalCdnDomain =
          res.data.APP_DOMAIN_CDN_IMAGE || "https://img.phimapi.com";
      } else if (res.items) {
        rawItems = res.items;
      }
    }

    const filteredItems = filterMoviesByRating(rawItems, targetRating);

    if (!isRealtimeCheck && currentPage === 1 && filteredItems.length === 0) {
      movieGrid.innerHTML = `<div class="loading" style="grid-column: 1/-1; text-align: center; padding: 40px 0;">Không tìm thấy bộ phim nào đạt số điểm này! Vui lòng tải thêm hoặc thử lại.</div>`;
      btnLoadMore.style.display = "none";
      return;
    }

    if (filteredItems.length > 0) {
      if (isRealtimeCheck) {
        latestMovieId = handleRealtimeUpdate(
          filteredItems,
          movieGrid,
          latestMovieId,
          globalCdnDomain,
          openMovieDetail,
        );
      } else {
        if (currentPage === 1) latestMovieId = filteredItems[0]._id;

        renderMovies(
          filteredItems,
          globalCdnDomain,
          movieGrid,
          openMovieDetail,
        );
        currentPage++;
      }
    }
  } catch (error) {
    console.error("Lỗi khi load danh sách phim:", error);
  } finally {
    if (!isRealtimeCheck) {
      loadingText.style.display = "none";
      btnLoadMore.disabled = false;
    }
  }
}

/* ==========================================
   RESET LỌC & KHỞI TẠO BỘ LỌC GIAO DIỆN
   ========================================== */

function resetFilters() {
  const countrySelect = document.getElementById("country-select");
  const yearSelect = document.getElementById("year-select");
  const searchInput = document.getElementById("search-input");

  if (genreSelect) genreSelect.value = "all";
  if (countrySelect) countrySelect.value = "all";
  if (yearSelect) yearSelect.value = "all";
  if (ratingSelect) ratingSelect.value = "all";
  if (searchInput) searchInput.value = "";
  if (searchPopup) searchPopup.style.display = "none";
  if (historyBtn) historyBtn.classList.remove("active");
  currentPage = 1;
  movieGrid.innerHTML = "";
  loadMovies();
  updatePinGenreButton();
}

function initCategories() {
  if (genreSelect) {
    genresList.forEach((genre) => {
      const option = document.createElement("option");
      option.value = genre.slug;
      option.textContent = genre.name;
      genreSelect.appendChild(option);
    });

    genreSelect.addEventListener("change", () => {
      if (historyBtn) historyBtn.classList.remove("active");
      if (searchPopup) searchPopup.style.display = "none";
      currentPage = 1;
      movieGrid.innerHTML = "";
      loadMovies();
      updatePinGenreButton();
    });

    if (pinGenreBtn) {
      pinGenreBtn.addEventListener("click", toggleGenreFavorite);
    }

    renderFavoriteGenreChips();
    updatePinGenreButton();
  }

  if (historyBtn) {
    historyBtn.addEventListener("click", () => {
      const isActive = historyBtn.classList.contains("active");
      const countrySelect = document.getElementById("country-select");
      const yearSelect = document.getElementById("year-select");

      if (genreSelect) genreSelect.value = "all";
      if (countrySelect) countrySelect.value = "all";
      if (yearSelect) yearSelect.value = "all";
      if (ratingSelect) ratingSelect.value = "all";
      const searchInput = document.getElementById("search-input");
      if (searchInput) searchInput.value = "";
      if (searchPopup) searchPopup.style.display = "none";

      if (isActive) {
        historyBtn.classList.remove("active");
        currentPage = 1;
        movieGrid.innerHTML = "";
        loadMovies();
        return;
      }

      historyBtn.classList.add("active");
      movieGrid.innerHTML = "";
      showHistoryGrid(
        movieGrid,
        globalCdnDomain,
        btnLoadMore,
        openMovieDetail,
        continueWatching,
      );
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", resetFilters);
  }

  const countrySelect = document.getElementById("country-select");
  if (countrySelect) {
    countriesList.forEach((country) => {
      const option = document.createElement("option");
      option.value = country.slug;
      option.textContent = country.name;
      countrySelect.appendChild(option);
    });
    countrySelect.addEventListener("change", () => {
      if (historyBtn) historyBtn.classList.remove("active");
      if (searchPopup) searchPopup.style.display = "none";
      currentPage = 1;
      movieGrid.innerHTML = "";
      loadMovies();
    });
  }

  const yearSelect = document.getElementById("year-select");
  if (yearSelect) {
    yearsList.forEach((year) => {
      const option = document.createElement("option");
      option.value = year;
      option.textContent = year;
      yearSelect.appendChild(option);
    });
    yearSelect.addEventListener("change", () => {
      if (historyBtn) historyBtn.classList.remove("active");
      if (searchPopup) searchPopup.style.display = "none";
      currentPage = 1;
      movieGrid.innerHTML = "";
      loadMovies();
    });
  }

  if (ratingSelect) {
    ratingSelect.addEventListener("change", () => {
      if (historyBtn) historyBtn.classList.remove("active");
      if (searchPopup) searchPopup.style.display = "none";
      currentPage = 1;
      movieGrid.innerHTML = "";
      loadMovies();
    });
  }

  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  if (searchInput && searchBtn) {
    searchBtn.addEventListener("click", () => {
      if (historyBtn) historyBtn.classList.remove("active");
      if (searchPopup) searchPopup.style.display = "none";
      currentPage = 1;
      movieGrid.innerHTML = "";
      loadMovies();
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        if (historyBtn) historyBtn.classList.remove("active");
        if (searchPopup) searchPopup.style.display = "none";
        currentPage = 1;
        movieGrid.innerHTML = "";
        loadMovies();
      }
    });

    let debounceTimer;
    searchInput.addEventListener("input", (e) => {
      const value = e.target.value.trim();
      clearTimeout(debounceTimer);

      if (value === "") {
        searchPopup.style.display = "none";
        searchPopup.innerHTML = "";
        return;
      }

      debounceTimer = setTimeout(() => {
        fetchPopupResults(value);
      }, 300);
    });
  }

  document.addEventListener("click", (e) => {
    if (searchPopup && !e.target.closest(".search-box-wrapper")) {
      searchPopup.style.display = "none";
    }
  });
}

/* ==========================================
   POPUP TÌM KIẾM
   ========================================== */

async function fetchPopupResults(keyword) {
  try {
    const url = `https://phimapi.com/v1/api/tim-kiem?keyword=${encodeURIComponent(
      keyword,
    )}&page=1&limit=8`;
    const response = await fetch(url);
    const res = await response.json();

    searchPopup.innerHTML = "";

    if (res.status && res.data && res.data.items && res.data.items.length > 0) {
      const cdnDomain = res.data.APP_DOMAIN_CDN_IMAGE || globalCdnDomain;
      searchPopup.style.display = "block";

      res.data.items.forEach((movie) => {
        const itemRow = document.createElement("div");
        itemRow.className = "search-popup-item";

        const rawThumb = movie.poster_url || movie.thumb_url;
        const validThumbUrl = convertToWebpUrl(rawThumb, cdnDomain);

        itemRow.innerHTML = `
          <img class="search-popup-poster" src="${validThumbUrl}" alt="${movie.name}">
          <div class="search-popup-info">
            <p class="search-popup-title" title="${movie.name}">${movie.name}</p>
            <span class="search-popup-meta">${movie.year || "N/A"} • ${movie.quality || "HD"}</span>
          </div>
        `;

        itemRow.addEventListener("click", () => {
          searchPopup.style.display = "none";
          openMovieDetail(movie.slug);
        });

        searchPopup.appendChild(itemRow);
      });
    } else {
      searchPopup.style.display = "block";
      searchPopup.innerHTML = `<div class="search-popup-meta" style="padding: 10px 16px; text-align:center;">Không tìm thấy kết quả phù hợp</div>`;
    }
  } catch (error) {
    console.error("Lỗi lấy dữ liệu gợi ý search:", error);
  }
}

/* ==========================================
   EVENT LISTENERS & LẬP LỊCH TỰ ĐỘNG
   ========================================== */

if (btnLoadMore) {
  btnLoadMore.addEventListener("click", () => loadMovies());
}
if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if (modalBackBtn) modalBackBtn.addEventListener("click", closeModal);

if (themeToggleBtn) {
  const sunIcon = themeToggleBtn.querySelector(".sun-icon");
  const moonIcon = themeToggleBtn.querySelector(".moon-icon");

  if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light-mode");
    if (sunIcon) sunIcon.style.display = "none";
    if (moonIcon) moonIcon.style.display = "block";
  }

  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    if (document.body.classList.contains("light-mode")) {
      if (sunIcon) sunIcon.style.display = "none";
      if (moonIcon) moonIcon.style.display = "block";
      localStorage.setItem("theme", "light");
    } else {
      if (sunIcon) sunIcon.style.display = "block";
      if (moonIcon) moonIcon.style.display = "none";
      localStorage.setItem("theme", "dark");
    }
  });
}

// Kiểm tra phim mới tự động mỗi 30 giây
setInterval(() => {
  const keyword = getSearchInputValue();
  if (movieModal.style.display !== "block" && keyword === "") {
    loadMovies(true);
  }
}, 30000);

window.addEventListener("DOMContentLoaded", () => {
  initCategories();
  loadMovies();
});
/* ==========================================
   TỰ ĐỘNG ẨN THANH CONTROL / CON TRỎ CHUỘT
   ========================================== */
const playerBox = document.getElementById("player-container");
let idleTimer = null;

if (playerBox) {
  playerBox.addEventListener("mousemove", () => {
    // Khi có di chuột: hiện lại thanh điều khiển và con trỏ
    playerBox.classList.remove("hide-controls");
    clearTimeout(idleTimer);

    // Sau 2.5 giây không cử động chuột, ẩn đi để không che sub
    idleTimer = setTimeout(() => {
      playerBox.classList.add("hide-controls");
    }, 2500);
  });

  playerBox.addEventListener("mouseleave", () => {
    clearTimeout(idleTimer);
    playerBox.classList.add("hide-controls");
  });
}
