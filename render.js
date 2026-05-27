// render.js
let currentPage = 1;

const movieGrid = document.getElementById("movie-grid");
const loadingText = document.getElementById("loading-text");
const btnLoadMore = document.getElementById("btn-load-more");
const movieModal = document.getElementById("movie-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalBackBtn = document.getElementById("modal-back-btn");
const categoriesScroll = document.getElementById("categories-scroll");
const historyBtn = document.getElementById("history-btn");

// DOM cho khung popup tìm kiếm nhanh mới
const searchPopup = document.getElementById("search-popup");

let latestMovieId = null;
let globalCdnDomain = "https://phimimg.com";

const genresList = [
  { name: "Hành Động", slug: "hanh-dong" },
  { name: "Miền Tây", slug: "mien-tay" },
  { name: "Trẻ Em", slug: "tre-em" },
  { name: "Lịch Sử", slug: "lich-su" },
  { name: "Cổ Trang", slug: "co-trang" },
  { name: "Chiến Tranh", slug: "chien-tranh" },
  { name: "Viễn Tưởng", slug: "vien-tuong" },
  { name: "Kinh Dị", slug: "kinh-di" },
  { name: "Tài Liệu", slug: "tai-lieu" },
  { name: "Bí Ẩn", slug: "bi-an" },
  { name: "Tình Cảm", slug: "tinh-cam" },
  { name: "Tâm Lý", slug: "tam-ly" },
  { name: "Thể Thao", slug: "the-thao" },
  { name: "Phiêu Lưu", slug: "phieu-luu" },
  { name: "Âm Nhạc", slug: "am-nhac" },
  { name: "Gia Đình", slug: "gia-dinh" },
  { name: "Học Đường", slug: "hoc-duong" },
  { name: "Hài Hước", slug: "hai-huoc" },
  { name: "Hình Sự", slug: "hinh-su" },
  { name: "Võ Thuật", slug: "vo-thuat" },
  { name: "Khoa Học", slug: "khoa-hoc" },
  { name: "Thần Thoại", slug: "than-thoai" },
  { name: "Chính Kịch", slug: "chinh-kich" },
  { name: "Kinh Điển", slug: "kinh-dien" },
  { name: "Phim Ngắn", slug: "phim-ngan" },
];

const countriesList = [
  { name: "Việt Nam", slug: "viet-nam" },
  { name: "Trung Quốc", slug: "trung-quoc" },
  { name: "Thái Lan", slug: "thai-lan" },
  { name: "Hồng Kông", slug: "hong-kong" },
  { name: "Pháp", slug: "phap" },
  { name: "Đức", slug: "duc" },
  { name: "Hà Lan", slug: "ha-lan" },
  { name: "Mexico", slug: "mexico" },
  { name: "Thụy Điển", slug: "thuy-dien" },
  { name: "Philippines", slug: "philippines" },
  { name: "Đan Mạch", slug: "dan-mach" },
  { name: "Thụy Sĩ", slug: "thuy-si" },
  { name: "Ukraina", slug: "ukraina" },
  { name: "Hàn Quốc", slug: "han-quoc" },
  { name: "Âu Mỹ", slug: "au-my" },
  { name: "Ấn Độ", slug: "an-do" },
  { name: "Canada", slug: "canada" },
  { name: "Tây Ban Nha", slug: "tay-ban-nha" },
  { name: "Indonesia", slug: "indonesia" },
  { name: "Ba Lan", slug: "ba-lan" },
  { name: "Malaysia", slug: "malaysia" },
  { name: "Bồ Đào Nha", slug: "bo-dao-nha" },
  { name: "UAE", slug: "uae" },
  { name: "Châu Phi", slug: "chau-phi" },
  { name: "Ả Rập Xê Út", slug: "a-rap-xe-ut" },
  { name: "Nhật Bản", slug: "nhat-ban" },
  { name: "Đài Loan", slug: "dai-loan" },
  { name: "Anh", slug: "anh" },
  { name: "Thổ Nhĩ Kỳ", slug: "tho-nhi-ky" },
  { name: "Nga", slug: "nga" },
  { name: "Úc", slug: "uc" },
  { name: "Brazil", slug: "brazil" },
  { name: "Ý", slug: "y" },
  { name: "Na Uy", slug: "na-uy" },
  { name: "Nam Phi", slug: "nam-phi" },
  { name: "Quốc Gia Khác", slug: "quoc-gia-khac" },
];

const yearsList = [];
for (let y = 2026; y >= 2010; y--) {
  yearsList.push(y.toString());
}

function convertToWebpUrl(originalUrl, cdnDomain) {
  if (!originalUrl) return "";
  let fullUrl = originalUrl;
  if (!fullUrl.startsWith("http")) {
    fullUrl = `${cdnDomain}/${fullUrl.replace(/^\//, "")}`;
  }
  return `https://phimapi.com/image.php?url=${encodeURIComponent(fullUrl)}`;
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
    if (searchPopup) searchPopup.style.display = "none"; // Ẩn popup khi bấm thể loại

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
      showHistoryGrid();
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

  // --- LẮNG NGHE SỰ KIỆN TÌM KIẾM VÀ DROPDOWN POPUP ---
  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");

  if (searchInput && searchBtn) {
    searchBtn.addEventListener("click", () => {
      if (historyBtn) historyBtn.classList.remove("active");
      if (searchPopup) searchPopup.style.display = "none"; // Ẩn popup khi đã nhấn tìm kiếm diện rộng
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

    // THÊM MỚI: Bắt sự kiện đang gõ chữ để gọi API đổ dữ liệu ngầm vào Popup nhanh
    let debounceTimer;
    searchInput.addEventListener("input", (e) => {
      const value = e.target.value.trim();
      clearTimeout(debounceTimer);

      if (value === "") {
        searchPopup.style.display = "none";
        searchPopup.innerHTML = "";
        return;
      }

      // Trì hoãn 300ms đợi người dùng dừng tay rồi mới fetch dữ liệu
      debounceTimer = setTimeout(() => {
        fetchPopupResults(value);
      }, 300);
    });
  }

  // Bấm chuột ra ngoài khu vực thanh tìm kiếm thì tự động ẩn popup gợi ý đi
  document.addEventListener("click", (e) => {
    if (searchPopup && !e.target.closest(".search-box-wrapper")) {
      searchPopup.style.display = "none";
    }
  });

  categoriesScroll.addEventListener("wheel", (e) => {
    e.preventDefault();
    categoriesScroll.scrollLeft += e.deltaY;
  });

  let isDown = false,
    startX,
    scrollLeft;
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

// THÊM MỚI: Hàm gọi dữ liệu và dựng giao diện cho Popup nhỏ phía dưới ô Search
async function fetchPopupResults(keyword) {
  try {
    const url = `https://phimapi.com/v1/api/tim-kiem?keyword=${encodeURIComponent(keyword)}&page=1&limit=8`;
    const response = await fetch(url);
    const res = await response.json();

    searchPopup.innerHTML = ""; // Xóa các kết quả gợi ý cũ

    if (res.status && res.data && res.data.items && res.data.items.length > 0) {
      const cdnDomain = res.data.APP_DOMAIN_CDN_IMAGE || "https://phimimg.com";
      searchPopup.style.display = "block"; // Hiện popup lên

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

        // Khi người dùng click chọn trúng một hàng phim trong Popup gợi ý nhanh
        itemRow.addEventListener("click", () => {
          searchPopup.style.display = "none"; // Ẩn popup gợi ý đi
          openMovieDetail(movie.slug); // Kích hoạt mở thẳng Modal xem tập phim
        });

        searchPopup.appendChild(itemRow);
      });
    } else {
      // Nếu gõ chữ mà không khớp phim nào
      searchPopup.style.display = "block";
      searchPopup.innerHTML = `<div class="search-popup-meta" style="padding: 10px 16px; text-align:center;">Không tìm thấy kết quả phù hợp</div>`;
    }
  } catch (error) {
    console.error("Lỗi lấy dữ liệu gợi ý search:", error);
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

    const keyword = document.getElementById("search-input").value.trim();

    let url = "";
    const pageToFetch = isRealtimeCheck ? 1 : currentPage;

    if (keyword !== "") {
      url = `https://phimapi.com/v1/api/tim-kiem?keyword=${encodeURIComponent(keyword)}&page=${pageToFetch}&limit=10`;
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
            handleRealtimeUpdate(res.items);
          } else {
            if (currentPage === 1) latestMovieId = res.items[0]._id;
            renderMovies(res.items, "https://phimimg.com");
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
        handleRealtimeUpdate(res.data.items);
      } else {
        if (currentPage === 1) latestMovieId = res.data.items[0]._id;
        renderMovies(res.data.items, globalCdnDomain);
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

function handleRealtimeUpdate(newMovies) {
  const newMoviesDetected = [];
  for (let movie of newMovies) {
    if (movie._id === latestMovieId) break;
    newMoviesDetected.push(movie);
  }

  if (newMoviesDetected.length > 0) {
    latestMovieId = newMoviesDetected[0]._id;
    const tempContainer = document.createElement("div");

    newMoviesDetected.forEach((movie) => {
      const movieCard = document.createElement("div");
      movieCard.className = "movie-card realtime-fade-in";
      movieCard.dataset.slug = movie.slug;

      const webpPosterUrl = convertToWebpUrl(movie.poster_url, globalCdnDomain);
      const vote =
        movie.tmdb && movie.tmdb.vote_average ? movie.tmdb.vote_average : null;
      const ratingHTML =
        vote && vote > 0
          ? `<div class="rating-badge">★ ${vote.toFixed(1)}</div>`
          : "";

      movieCard.innerHTML = `
            <div class="poster-wrapper">
                <img class="movie-poster" src="${webpPosterUrl}" alt="${movie.name}" loading="lazy">
                ${ratingHTML}
            </div>
            <div class="movie-info">
                <h3 class="movie-title" title="${movie.name}">${movie.name}</h3>
                <div class="movie-meta">
                    <span>${movie.year}</span>
                    <span style="max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                        ${movie.origin_name}
                    </span>
                </div>
            </div>
        `;

      movieCard.addEventListener("click", () => openMovieDetail(movie.slug));
      tempContainer.appendChild(movieCard);
    });

    while (tempContainer.firstChild) {
      movieGrid.insertBefore(tempContainer.firstChild, movieGrid.firstChild);
    }
  }
}

function renderMovies(movies, cdnDomain) {
  movies.forEach((movie) => {
    const movieCard = document.createElement("div");
    movieCard.className = "movie-card";
    movieCard.dataset.slug = movie.slug;

    const webpPosterUrl = convertToWebpUrl(movie.poster_url, cdnDomain);
    const vote =
      movie.tmdb && movie.tmdb.vote_average ? movie.tmdb.vote_average : null;
    const ratingHTML =
      vote && vote > 0
        ? `<div class="rating-badge">★ ${vote.toFixed(1)}</div>`
        : "";

    movieCard.innerHTML = `
            <div class="poster-wrapper">
                <img class="movie-poster" src="${webpPosterUrl}" alt="${movie.name}" loading="lazy">
                ${ratingHTML}
            </div>
            <div class="movie-info">
                <h3 class="movie-title" title="${movie.name}">${movie.name}</h3>
                <div class="movie-meta">
                    <span>${movie.year}</span>
                    <span style="max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                        ${movie.origin_name}
                    </span>
                </div>
            </div>
        `;

    movieCard.addEventListener("click", () => openMovieDetail(movie.slug));
    movieGrid.appendChild(movieCard);
  });
}

function saveToHistory(movie) {
  let history = JSON.parse(localStorage.getItem("movie_history")) || [];
  history = history.filter((item) => item.slug !== movie.slug);
  history.unshift({
    name: movie.name,
    slug: movie.slug,
    poster_url: movie.poster_url,
    year: movie.year,
    origin_name: movie.origin_name,
    tmdb: movie.tmdb,
  });
  if (history.length > 50) history.pop();
  localStorage.setItem("movie_history", JSON.stringify(history));
}

function showHistoryGrid() {
  const history = JSON.parse(localStorage.getItem("movie_history")) || [];
  btnLoadMore.style.display = "none";
  if (history.length === 0) {
    movieGrid.innerHTML = `<div class="loading" style="grid-column: 1/-1;">Bạn chưa xem bộ phim nào gần đây!</div>`;
    return;
  }
  renderMovies(history, globalCdnDomain);
}

async function openMovieDetail(slug) {
  try {
    movieModal.style.display = "block";
    document.body.style.overflow = "hidden";
    document.getElementById("player-container").style.display = "none";
    document.getElementById("video-iframe").src = "";

    const data = await fetchMovieDetail(slug);

    if (data.status) {
      const movie = data.movie;
      const episodes = data.episodes;

      saveToHistory(movie);

      const modalWebpPosterUrl = convertToWebpUrl(
        movie.poster_url,
        globalCdnDomain,
      );

      document.getElementById("detail-poster").src = modalWebpPosterUrl;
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
      document.getElementById("info-categories").textContent = movie.category
        ? movie.category.map((c) => c.name).join(", ")
        : "Đang cập nhật";
      document.getElementById("info-country").textContent = movie.country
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
    }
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
    showHistoryGrid();
  }
}

btnLoadMore.addEventListener("click", loadMovies);
if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if (modalBackBtn) modalBackBtn.addEventListener("click", closeModal);

setInterval(() => {
  const keyword = document.getElementById("search-input")
    ? document.getElementById("search-input").value.trim()
    : "";
  if (movieModal.style.display !== "block" && keyword === "") {
    loadMovies(true);
  }
}, 30000);

const themeToggleBtn = document.getElementById("theme-toggle-btn");
if (themeToggleBtn) {
  const sunIcon = themeToggleBtn.querySelector(".sun-icon");
  const moonIcon = themeToggleBtn.querySelector(".moon-icon");

  if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light-mode");
    sunIcon.style.display = "none";
    moonIcon.style.display = "block";
  }

  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    if (document.body.classList.contains("light-mode")) {
      sunIcon.style.display = "none";
      moonIcon.style.display = "block";
      localStorage.setItem("theme", "light");
    } else {
      sunIcon.style.display = "block";
      moonIcon.style.display = "none";
      localStorage.setItem("theme", "dark");
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  initCategories();
  loadMovies();
});
