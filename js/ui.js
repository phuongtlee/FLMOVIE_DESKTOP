import { convertToWebpUrl } from "./constants.js";

export function createMovieCard(movie, cdnDomain, onClick, onContinue) {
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

  const episodeLabel = movie.lastEpisodeName
    ? `<div class="movie-subtitle">Tập đang xem: ${movie.lastEpisodeName}</div>`
    : "";

  const continueButton =
    movie.lastEpisodeLink && typeof onContinue === "function"
      ? `<button class="continue-btn">Xem tiếp</button>`
      : "";

  movieCard.innerHTML = `
    <div class="poster-wrapper">
      <img class="movie-poster" src="${webpPosterUrl}" alt="${movie.name}" loading="lazy">
      ${ratingHTML}
    </div>
    <div class="movie-info">
      <h3 class="movie-title" title="${movie.name}">${movie.name}</h3>
      ${episodeLabel}
      <div class="movie-meta">
        <span>${movie.year || ""}</span>
        <span style="max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
          ${movie.origin_name || ""}
        </span>
      </div>
      ${continueButton}
    </div>
  `;

  movieCard.classList.add("fade-in-up");
  movieCard.addEventListener("click", () => onClick(movie.slug));

  if (movie.lastEpisodeLink && typeof onContinue === "function") {
    const continueBtn = movieCard.querySelector(".continue-btn");
    if (continueBtn) {
      continueBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        onContinue(movie);
      });
    }
  }

  return movieCard;
}

export function renderMovies(
  movies,
  cdnDomain,
  movieGrid,
  onClick,
  onContinue,
) {
  movies.forEach((movie) => {
    movieGrid.appendChild(
      createMovieCard(movie, cdnDomain, onClick, onContinue),
    );
  });
}

export function handleRealtimeUpdate(
  newMovies,
  movieGrid,
  latestMovieId,
  globalCdnDomain,
  onClick,
) {
  const newMoviesDetected = [];
  for (let movie of newMovies) {
    if (movie._id === latestMovieId) break;
    newMoviesDetected.push(movie);
  }

  if (newMoviesDetected.length === 0) {
    return latestMovieId;
  }

  const tempContainer = document.createElement("div");
  newMoviesDetected.forEach((movie) => {
    const movieCard = createMovieCard(movie, globalCdnDomain, onClick);
    movieCard.classList.add("realtime-fade-in");
    tempContainer.appendChild(movieCard);
  });

  while (tempContainer.firstChild) {
    movieGrid.insertBefore(tempContainer.firstChild, movieGrid.firstChild);
  }

  return newMoviesDetected[0]._id;
}

export function saveToHistory(movie, episode = null) {
  let history = JSON.parse(localStorage.getItem("movie_history")) || [];
  const existing = history.find((item) => item.slug === movie.slug);

  const entry = {
    name: movie.name,
    slug: movie.slug,
    poster_url: movie.poster_url,
    year: movie.year,
    origin_name: movie.origin_name,
    tmdb: movie.tmdb,
    lastEpisodeName: episode ? episode.name : existing?.lastEpisodeName || null,
    lastEpisodeLink: episode ? episode.link : existing?.lastEpisodeLink || null,
    lastWatchedAt: Date.now(),
  };

  history = history.filter((item) => item.slug !== movie.slug);
  history.unshift(entry);

  if (history.length > 50) history.pop();
  localStorage.setItem("movie_history", JSON.stringify(history));
}

export function showHistoryGrid(
  movieGrid,
  globalCdnDomain,
  btnLoadMore,
  openMovieDetail,
  continueWatching,
) {
  const history = JSON.parse(localStorage.getItem("movie_history")) || [];
  btnLoadMore.style.display = "none";

  if (history.length === 0) {
    movieGrid.innerHTML = `<div class="loading" style="grid-column: 1/-1;">Bạn chưa xem bộ phim nào gần đây!</div>`;
    return;
  }

  movieGrid.innerHTML = "";
  renderMovies(
    history,
    globalCdnDomain,
    movieGrid,
    openMovieDetail,
    continueWatching,
  );
}
