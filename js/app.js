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
let globalCdnDomain = "https://phimimg.com";

const movieGrid = document.getElementById("movie-grid");
const loadingText = document.getElementById("loading-text");
const btnLoadMore = document.getElementById("btn-load-more");
const movieModal = document.getElementById("movie-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalBackBtn = document.getElementById("modal-back-btn");
const categoriesScroll = document.getElementById("categories-scroll");
const historyBtn = document.getElementById("history-btn");
const searchPopup = document.getElementById("search-popup");
const themeToggleBtn = document.getElementById("theme-toggle-btn");

function getSearchInputValue() {
  const searchInput = document.getElementById("search-input");
  return searchInput ? searchInput.value.trim() : "";
}

async function openMovieDetail(slug) {
  try {
    movieModal.style.display = "block";
    document.body.style.overflow = "hidden";
    document.getElementById("player-container").style.display = "none";
    document.getElementById("video-iframe").src = "";

    const data = await fetchMovieDetail(slug);
    if (!data.status) {
      throw new Error("Lỗi dữ liệu phim");
    }

    const movie = data.movie;
    const episodes = data.episodes;
    saveToHistory(movie);

    document.getElementById("detail-poster").src = convertToWebpUrl(
      movie.poster_url,
      globalCdnDomain,
    );
    document.getElementById("detail-title").textContent = movie.name;
    document.getElementById("detail-origin-title").textContent =
      movie.origin_name;
    document.getElementById("detail-content").textContent =
      movie.content || "Nội dung phim đang cập nhật.";
    document.getElementById("detail-tags").innerHTML = `
      <span class="tag accent">${movie.year}</span>
      <span class="tag">${movie.quality}</span>
      <span class="tag">${movie.episode_current}</span>
    `;
    document.getElementById("info-director").textContent = movie.director
      ? movie.director.join(", ")
      : "Đang cập nhật";
    document.getElementById("info-actors").textContent =
      movie.actor && movie.actor.length > 0
        ? movie.actor.join(", ")
        : "Đang cập nhật";
    document.getElementById("info-categories").textContent =
      movie.category && movie.category.length > 0
        ? movie.category.map((c) => c.name).join(", ")
        : "Đang cập nhật";
    document.getElementById("info-country").textContent =
      movie.country && movie.country.length > 0
        ? movie.country.map((c) => c.name).join(", ")
        : "Đang cập nhật";
    document.getElementById("info-time").textContent =
      movie.time || "Đang cập nhật";

    const serversWrapper = document.getElementById("servers-wrapper");
    serversWrapper.innerHTML = "";

    episodes.forEach((server) => {
      const serverTitle = document.createElement("div");
      serverTitle.className = "server-title";
      serverTitle.textContent = server.server_name;
      serversWrapper.appendChild(serverTitle);

      const episodeList = document.createElement("div");
      episodeList.className = "episode-list";

      server.server_data.forEach((ep) => {
        const btnEp = document.createElement("button");
        btnEp.className = "btn-episode";
        btnEp.textContent = ep.name;

        btnEp.addEventListener("click", () => {
          document
            .querySelectorAll(".btn-episode")
            .forEach((b) => b.classList.remove("active"));
          btnEp.classList.add("active");
          document.getElementById("player-container").style.display = "block";
          document.getElementById("video-iframe").src = ep.link_embed;
          movieModal.scrollTo({ top: 0, behavior: "smooth" });
        });

        episodeList.appendChild(btnEp);
      });

      serversWrapper.appendChild(episodeList);
    });
  } catch (error) {
    console.error("Lỗi lấy chi tiết phim:", error);
    alert("Không thể tải thông tin bộ phim này!");
    closeModal();
  }
}

function closeModal() {
  movieModal.style.display = "none";
  document.body.style.overflow = "auto";
  document.getElementById("video-iframe").src = "";

  if (historyBtn && historyBtn.classList.contains("active")) {
    movieGrid.innerHTML = "";
    showHistoryGrid(movieGrid, globalCdnDomain, btnLoadMore, openMovieDetail);
  }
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

    const activeGenreBtn = categoriesScroll.querySelector(
      ".category-item.active",
    );
    const currentGenre = activeGenreBtn ? activeGenreBtn.dataset.slug : "all";
    const countrySelect = document.getElementById("country-select");
    const currentCountry = countrySelect ? countrySelect.value : "all";
    const yearSelect = document.getElementById("year-select");
    const currentYear = yearSelect ? yearSelect.value : "all";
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
    } else {
      if (
        currentGenre === "all" &&
        currentCountry === "all" &&
        currentYear === "all"
      ) {
        const res = await fetchMovieList(pageToFetch);
        if (res.status && res.items && res.items.length > 0) {
          if (isRealtimeCheck) {
            latestMovieId = handleRealtimeUpdate(
              res.items,
              movieGrid,
              latestMovieId,
              "https://phimimg.com",
              openMovieDetail,
            );
          } else {
            if (currentPage === 1) latestMovieId = res.items[0]._id;
            renderMovies(
              res.items,
              "https://phimimg.com",
              movieGrid,
              openMovieDetail,
            );
            currentPage++;
          }
        }
        return;
      }

      if (currentYear !== "all") {
        url = `https://phimapi.com/v1/api/nam/${currentYear}?page=${pageToFetch}&limit=10`;
        if (currentGenre !== "all") url += `&category=${currentGenre}`;
        if (currentCountry !== "all") url += `&country=${currentCountry}`;
      } else if (currentCountry !== "all") {
        url = `https://phimapi.com/v1/api/quoc-gia/${currentCountry}?page=${pageToFetch}&limit=10`;
        if (currentGenre !== "all") url += `&category=${currentGenre}`;
      } else {
        url = `https://phimapi.com/v1/api/the-loai/${currentGenre}?page=${pageToFetch}&limit=10`;
      }
    }

    const response = await fetch(url);
    const res = await response.json();

    if (
      !isRealtimeCheck &&
      currentPage === 1 &&
      (!res.data || !res.data.items || res.data.items.length === 0)
    ) {
      movieGrid.innerHTML = `<div class="loading" style="grid-column: 1/-1;">Không tìm thấy bộ phim nào phù hợp với yêu cầu!</div>`;
      btnLoadMore.style.display = "none";
      return;
    }

    if (res.status && res.data && res.data.items && res.data.items.length > 0) {
      globalCdnDomain = res.data.APP_DOMAIN_CDN_IMAGE || "https://phimimg.com";

      if (isRealtimeCheck) {
        latestMovieId = handleRealtimeUpdate(
          res.data.items,
          movieGrid,
          latestMovieId,
          globalCdnDomain,
          openMovieDetail,
        );
      } else {
        if (currentPage === 1) latestMovieId = res.data.items[0]._id;
        renderMovies(
          res.data.items,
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

function initCategories() {
  genresList.forEach((genre) => {
    const btn = document.createElement("button");
    btn.className = "category-item";
    btn.textContent = genre.name;
    btn.dataset.slug = genre.slug;
    categoriesScroll.appendChild(btn);
  });

  categoriesScroll.addEventListener("click", (e) => {
    const btn = e.target.closest(".category-item");
    if (!btn) return;

    if (historyBtn) historyBtn.classList.remove("active");
    document
      .querySelectorAll(".category-item")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    document.getElementById("search-input").value = "";
    if (searchPopup) searchPopup.style.display = "none";

    currentPage = 1;
    movieGrid.innerHTML = "";
    loadMovies();
  });

  if (historyBtn) {
    historyBtn.addEventListener("click", () => {
      document
        .querySelectorAll(".category-item")
        .forEach((b) => b.classList.remove("active"));
      const countrySelect = document.getElementById("country-select");
      const yearSelect = document.getElementById("year-select");
      if (countrySelect) countrySelect.value = "all";
      if (yearSelect) yearSelect.value = "all";
      document.getElementById("search-input").value = "";
      if (searchPopup) searchPopup.style.display = "none";

      historyBtn.classList.add("active");
      movieGrid.innerHTML = "";
      showHistoryGrid(movieGrid, globalCdnDomain, btnLoadMore, openMovieDetail);
    });
  }

  const btnPrev = document.getElementById("scroll-prev-btn");
  const btnNext = document.getElementById("scroll-next-btn");
  if (btnPrev && btnNext) {
    btnNext.addEventListener(
      "click",
      () => (categoriesScroll.scrollLeft += 200),
    );
    btnPrev.addEventListener(
      "click",
      () => (categoriesScroll.scrollLeft -= 200),
    );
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

  categoriesScroll.addEventListener("wheel", (e) => {
    e.preventDefault();
    categoriesScroll.scrollLeft += e.deltaY;
  });

  let isDown = false;
  let startX;
  let scrollLeft;

  categoriesScroll.addEventListener("mousedown", (e) => {
    isDown = true;
    categoriesScroll.style.cursor = "grabbing";
    startX = e.pageX - categoriesScroll.offsetLeft;
    scrollLeft = categoriesScroll.scrollLeft;
  });

  categoriesScroll.addEventListener("mouseleave", () => {
    isDown = false;
    categoriesScroll.style.cursor = "pointer";
  });

  categoriesScroll.addEventListener("mouseup", () => {
    isDown = false;
    categoriesScroll.style.cursor = "pointer";
  });

  categoriesScroll.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - categoriesScroll.offsetLeft;
    const walk = (x - startX) * 2;
    categoriesScroll.scrollLeft = scrollLeft - walk;
  });
}

async function fetchPopupResults(keyword) {
  try {
    const url = `https://phimapi.com/v1/api/tim-kiem?keyword=${encodeURIComponent(
      keyword,
    )}&page=1&limit=8`;
    const response = await fetch(url);
    const res = await response.json();

    searchPopup.innerHTML = "";

    if (res.status && res.data && res.data.items && res.data.items.length > 0) {
      const cdnDomain = res.data.APP_DOMAIN_CDN_IMAGE || "https://phimimg.com";
      searchPopup.style.display = "block";

      res.data.items.forEach((movie) => {
        const itemRow = document.createElement("div");
        itemRow.className = "search-popup-item";

        const webpThumb = convertToWebpUrl(movie.poster_url, cdnDomain);
        itemRow.innerHTML = `
          <img class="search-popup-poster" src="${webpThumb}" alt="${movie.name}">
          <div class="search-popup-info">
            <p class="search-popup-title" title="${movie.name}">${movie.name}</p>
            <span class="search-popup-meta">${movie.year} • ${movie.quality}</span>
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
