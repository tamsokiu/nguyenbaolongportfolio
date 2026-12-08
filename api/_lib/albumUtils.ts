const VIETNAMESE_DIACRITIC_REGEX =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

export function hasVietnameseDiacritics(input: string): boolean {
  return VIETNAMESE_DIACRITIC_REGEX.test(input);
}

export function normalizeAlbumKey(raw: string): string {
  return raw
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-_\s]+/g, ' ')
    .trim();
}

export function toAlbumSlug(raw: string): string {
  const normalized = normalizeAlbumKey(raw)
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return normalized || 'khoanh-khac';
}

const VIETNAMESE_PLACE_DICTIONARY: Record<string, string> = {
  'ha giang': 'Hà Giang',
  'ha noi': 'Hà Nội',
  'ho chi minh': 'Hồ Chí Minh',
  'tp ho chi minh': 'TP. Hồ Chí Minh',
  'tp hcm': 'TP. Hồ Chí Minh',
  'hcm': 'TP. Hồ Chí Minh',
  'sai gon': 'Sài Gòn',
  'da nang': 'Đà Nẵng',
  'hai phong': 'Hải Phòng',
  'can tho': 'Cần Thơ',
  'da lat': 'Đà Lạt',
  'dalat': 'Đà Lạt',
  'sa pa': 'Sa Pa',
  'sapa': 'Sa Pa',
  'ha long': 'Hạ Long',
  'halong': 'Hạ Long',
  'vinh ha long': 'Vịnh Hạ Long',
  'ninh binh': 'Ninh Bình',
  'trang an': 'Tràng An',
  'tam coc': 'Tam Cốc',
  'phu quoc': 'Phú Quốc',
  'nha trang': 'Nha Trang',
  'hoi an': 'Hội An',
  'hue': 'Huế',
  'co do hue': 'Cố Đô Huế',
  'thua thien hue': 'Thừa Thiên Huế',
  'quang ninh': 'Quảng Ninh',
  'quang nam': 'Quảng Nam',
  'quang ngai': 'Quảng Ngãi',
  'quang binh': 'Quảng Bình',
  'phong nha': 'Phong Nha',
  'quang tri': 'Quảng Trị',
  'lao cai': 'Lào Cai',
  'yen bai': 'Yên Bái',
  'mu cang chai': 'Mù Cang Chải',
  'cao bang': 'Cao Bằng',
  'thac ban gioc': 'Thác Bản Giốc',
  'ban gioc': 'Bản Giốc',
  'bac kan': 'Bắc Kạn',
  'ho ba be': 'Hồ Ba Bể',
  'ba be': 'Ba Bể',
  'lang son': 'Lạng Sơn',
  'tuyen quang': 'Tuyên Quang',
  'thai nguyen': 'Thái Nguyên',
  'phu tho': 'Phú Thọ',
  'vinh phuc': 'Vĩnh Phúc',
  'tam dao': 'Tam Đảo',
  'bac giang': 'Bắc Giang',
  'bac ninh': 'Bắc Ninh',
  'hai duong': 'Hải Dương',
  'hung yen': 'Hưng Yên',
  'thai binh': 'Thái Bình',
  'ha nam': 'Hà Nam',
  'nam dinh': 'Nam Định',
  'hoa binh': 'Hòa Bình',
  'mai chau': 'Mai Châu',
  'son la': 'Sơn La',
  'moc chau': 'Mộc Châu',
  'ta xua': 'Tà Xùa',
  'dien bien': 'Điện Biên',
  'dien bien phu': 'Điện Biên Phủ',
  'lai chau': 'Lai Châu',
  'dong van': 'Đồng Văn',
  'meo vac': 'Mèo Vạc',
  'ma pi leng': 'Mã Pí Lèng',
  'lung cu': 'Lũng Cú',
  'hoang su phi': 'Hoàng Su Phì',
  'thanh hoa': 'Thanh Hóa',
  'pu luong': 'Pù Luông',
  'sam son': 'Sầm Sơn',
  'nghe an': 'Nghệ An',
  'cua lo': 'Cửa Lò',
  'ha tinh': 'Hà Tĩnh',
  'binh dinh': 'Bình Định',
  'quy nhon': 'Quy Nhơn',
  'ky co': 'Kỳ Co',
  'eo gio': 'Eo Gió',
  'phu yen': 'Phú Yên',
  'tuy hoa': 'Tuy Hòa',
  'khanh hoa': 'Khánh Hòa',
  'cam ranh': 'Cam Ranh',
  'ninh thuan': 'Ninh Thuận',
  'phan rang': 'Phan Rang',
  'vinh hy': 'Vĩnh Hy',
  'binh thuan': 'Bình Thuận',
  'phan thiet': 'Phan Thiết',
  'mui ne': 'Mũi Né',
  'phu quy': 'Phú Quý',
  'lam dong': 'Lâm Đồng',
  'bao loc': 'Bảo Lộc',
  'dak lak': 'Đắk Lắk',
  'buon ma thuot': 'Buôn Ma Thuột',
  'dak nong': 'Đắk Nông',
  'ta dung': 'Tà Đùng',
  'gia lai': 'Gia Lai',
  'pleiku': 'Pleiku',
  'kon tum': 'Kon Tum',
  'mang den': 'Măng Đen',
  'binh phuoc': 'Bình Phước',
  'tay ninh': 'Tây Ninh',
  'nui ba den': 'Núi Bà Đen',
  'binh duong': 'Bình Dương',
  'dong nai': 'Đồng Nai',
  'nam cat tien': 'Nam Cát Tiên',
  'ba ria vung tau': 'Bà Rịa - Vũng Tàu',
  'vung tau': 'Vũng Tàu',
  'con dao': 'Côn Đảo',
  'long hai': 'Long Hải',
  'ho tram': 'Hồ Tràm',
  'long an': 'Long An',
  'tien giang': 'Tiền Giang',
  'my tho': 'Mỹ Tho',
  'ben tre': 'Bến Tre',
  'tra vinh': 'Trà Vinh',
  'vinh long': 'Vĩnh Long',
  'dong thap': 'Đồng Tháp',
  'sa dec': 'Sa Đéc',
  'an giang': 'An Giang',
  'chau doc': 'Châu Đốc',
  'long xuyen': 'Long Xuyên',
  'kien giang': 'Kiên Giang',
  'rach gia': 'Rạch Giá',
  'ha tien': 'Hà Tiên',
  'nam du': 'Nam Du',
  'hau giang': 'Hậu Giang',
  'soc trang': 'Sóc Trăng',
  'bac lieu': 'Bạc Liêu',
  'ca mau': 'Cà Mau',
  'dat mui': 'Đất Mũi',
  'cat ba': 'Cát Bà',
  'do son': 'Đồ Sơn',
  'ba vi': 'Ba Vì',
  'soc son': 'Sóc Sơn',
  'ly son': 'Lý Sơn',
  'cu lao cham': 'Cù Lao Chàm',
  'ba na': 'Bà Nà',
  'ba na hills': 'Bà Nà Hills',
  'chua huong': 'Chùa Hương',
  'yen tu': 'Yên Tử',
  'bai dinh': 'Bái Đính',
  'phan xi pang': 'Phan Xi Păng',
  'fansipan': 'Fansipan',
  'ho tay': 'Hồ Tây',
  'ho guom': 'Hồ Gươm',
  'ho hoan kiem': 'Hồ Hoàn Kiếm',
  'pho co': 'Phố Cổ',
  'viet nam': 'Việt Nam',
  'trung quoc': 'Trung Quốc',
  'bac kinh': 'Bắc Kinh',
  'thuong hai': 'Thượng Hải',
  'quang chau': 'Quảng Châu',
  'tham quyen': 'Thâm Quyến',
  'thanh do': 'Thành Đô',
  'le giang': 'Lệ Giang',
  'dai ly': 'Đại Lý',
  'phuong hoang co tran': 'Phượng Hoàng Cổ Trấn',
  'truong gia gioi': 'Trương Gia Giới',
  'hang chau': 'Hàng Châu',
  'to chau': 'Tô Châu',
  'trung khanh': 'Trùng Khánh',
  'tay an': 'Tây An',
  'cuu trai cau': 'Cửu Trại Câu',
  'nhat ban': 'Nhật Bản',
  'han quoc': 'Hàn Quốc',
  'trieu tien': 'Triều Tiên',
  'thai lan': 'Thái Lan',
  'dai loan': 'Đài Loan',
  'dai bac': 'Đài Bắc',
  'cao hung': 'Cao Hùng',
  'hong kong': 'Hồng Kông',
  'ma cao': 'Ma Cao',
  'lao': 'Lào',
  'vieng chan': 'Viêng Chăn',
  'luang prabang': 'Luang Prabang',
  'campuchia': 'Campuchia',
  'phnom penh': 'Phnom Penh',
  'siem reap': 'Siem Reap',
  'an do': 'Ấn Độ',
  'nga': 'Nga',
  'phap': 'Pháp',
  'duc': 'Đức',
  'anh': 'Anh',
  'luan don': 'Luân Đôn',
  'y': 'Ý',
  'tay ban nha': 'Tây Ban Nha',
  'bo dao nha': 'Bồ Đào Nha',
  'thuy si': 'Thụy Sĩ',
  'thuy dien': 'Thụy Điển',
  'na uy': 'Na Uy',
  'phan lan': 'Phần Lan',
  'dan mach': 'Đan Mạch',
  'ha lan': 'Hà Lan',
  'bi': 'Bỉ',
  'ao': 'Áo',
  'hy lap': 'Hy Lạp',
  'tho nhi ky': 'Thổ Nhĩ Kỳ',
  'ai cap': 'Ai Cập',
  'my': 'Mỹ',
  'hoa ky': 'Hoa Kỳ',
  'canada': 'Canada',
  'uc': 'Úc',
  'khoanh khac': 'Khoảnh Khắc',
  'hoc tap': 'Học Tập',
  'thu cung': 'Thú Cưng',
  'cay canh': 'Cây Cảnh',
  'gia dinh': 'Gia Đình',
  'ban be': 'Bạn Bè',
  'ky niem': 'Kỷ Niệm',
  'du lich': 'Du Lịch',
  'que huong': 'Quê Hương',
  'bien': 'Biển',
  'nui': 'Núi'
};

export function formatVietnameseTitle(text: string): string {
  const cleaned = text.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

  return cleaned
    .split(/\s+/)
    .map((word) => {
      if (!word) return '';
      if (word.toUpperCase() === 'TP.' || word.toUpperCase() === 'TP') {
        return word.toUpperCase();
      }
      const first = word.charAt(0).toLocaleUpperCase('vi-VN');
      const rest = word.slice(1).toLocaleLowerCase('vi-VN');
      return `${first}${rest}`;
    })
    .join(' ');
}

export function resolveAlbumDisplayNameServer(rawName: string): { key: string; name: string; slug: string } {
  const trimmed = rawName.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Khoảnh Khắc';
  const key = normalizeAlbumKey(trimmed) || 'khoanh khac';
  const slug = toAlbumSlug(trimmed);

  if (hasVietnameseDiacritics(trimmed)) {
    return { key, name: formatVietnameseTitle(trimmed), slug };
  }

  const dictMatch = VIETNAMESE_PLACE_DICTIONARY[key];
  return {
    key,
    name: dictMatch || formatVietnameseTitle(trimmed),
    slug
  };
}

/**
 * Kiểm tra pathname ảnh hợp lệ nằm trong thư mục albums/<địa-điểm>/<tên-file>
 * và chặn mọi path traversal hoặc ghi đè vùng _meta.
 */
export function isSafeAlbumImagePathname(pathname: string): boolean {
  if (!pathname || typeof pathname !== 'string') return false;
  if (pathname.includes('..') || pathname.includes('\\') || pathname.startsWith('/')) {
    return false;
  }
  if (!pathname.startsWith('albums/') || pathname.startsWith('albums/_meta/')) {
    return false;
  }
  const segments = pathname.split('/');
  if (segments.length !== 3) return false;
  const [, folderSlug, fileName] = segments;
  if (!/^[a-z0-9-]+$/.test(folderSlug)) return false;
  if (!fileName || fileName.startsWith('.')) return false;
  return /\.(jpe?g|png|webp|gif)$/i.test(fileName);
}

/**
 * Chuẩn hóa tên file an toàn để lưu trong Blob path, giữ phần mở rộng hợp lệ.
 */
export function sanitizeBlobFilename(filename: string): string {
  const extMatch = /\.([a-zA-Z0-9]+)$/.exec(filename);
  const rawExt = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(rawExt) ? rawExt : 'jpg';
  const base = filename.replace(/\.[^/.]+$/, '');
  const slugBase = normalizeAlbumKey(base)
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slugBase || 'photo'}.${ext}`;
}
