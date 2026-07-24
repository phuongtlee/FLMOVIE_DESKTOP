export async function fetchMovieList(page = 1) {
  try {
    const response = await fetch(
      `https://phimapi.com/v1/api/home?page=${page}`,
    );
    return await response.json();
  } catch (error) {
    console.error("Lỗi khi gọi fetchMovieList:", error);
    return { status: false, items: [] };
  }
}

export async function fetchMovieDetail(slug) {
  try {
    const response = await fetch(`https://phimapi.com/phim/${slug}`);
    return await response.json();
  } catch (error) {
    console.error(`Lỗi khi gọi fetchMovieDetail cho ${slug}:`, error);
    return { status: false };
  }
}
