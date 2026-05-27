export async function fetchMovieList(page) {
  const response = await fetch(
    `https://phimapi.com/danh-sach/phim-moi-cap-nhat?page=${page}`,
  );
  return await response.json();
}

export async function fetchMovieDetail(slug) {
  const response = await fetch(`https://phimapi.com/phim/${slug}`);
  return await response.json();
}
