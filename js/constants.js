export const genresList = [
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

export const countriesList = [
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

export const yearsList = Array.from({ length: 17 }, (_, index) =>
  (2026 - index).toString(),
);

/**
 * Hàm chuẩn hóa link ảnh 100% hiển thị tốt trên Electron App
 */
export function convertToWebpUrl(
  originalUrl,
  cdnDomain = "https://phimimg.com",
) {
  if (!originalUrl || typeof originalUrl !== "string") {
    return "https://placehold.co/300x450?text=No+Image";
  }

  let fullUrl = originalUrl.trim();

  // 1. Link đã có đầy đủ domain (như https://phimimg.com/upload/vod/...) -> Trả về trực tiếp
  if (fullUrl.startsWith("http://") || fullUrl.startsWith("https://")) {
    return fullUrl;
  }

  // 2. Link dạng tương đối (ví dụ: upload/vod/...)
  const cleanPath = fullUrl.replace(/^\/+/, "");

  if (cleanPath.startsWith("upload/")) {
    return `https://phimimg.com/${cleanPath}`;
  }

  const domain = cdnDomain
    ? cdnDomain.replace(/\/+$/, "")
    : "https://phimimg.com";
  return `${domain}/${cleanPath}`;
}
