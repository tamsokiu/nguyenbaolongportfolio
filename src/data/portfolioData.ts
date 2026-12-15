import { EducationStage, Hobby, AlbumPhoto } from '../types/portfolio';

export const PERSONAL_INFO = {
  fullName: 'Nguyễn Bảo Long',
  dateOfBirth: '12/05/2005',
  heroHeadline: "HELLO, I'M NGUYỄN BẢO LONG",
  heroSubtitle: 'IT STUDENT | HAIPHONG UNIVERSITY',
  bioShort: 'Sinh viên Công nghệ Thông tin tại Trường Đại học Hải Phòng với đam mê lập trình, kiến trúc phần mềm và thiết kế giao diện tối giản. Hướng tới việc phát triển các sản phẩm kỹ thuật số chỉn chu, hiệu năng cao và mang lại giá trị thực tế.',
  email: 'nguyenbaolong1205@gmail.com',
  location: 'Hải Phòng, Việt Nam',
  university: 'Trường Đại học Hải Phòng',
  major: 'Công nghệ thông tin (CNTT)',
  avatarUrl: '/assets/aistudio/public/assets/aistudio/ad3cf99fcd224d7c1433.jpg',
  facebookUrl: 'https://www.facebook.com/hanchaeh/',
  tiktokUrl: 'https://www.tiktok.com/@hanch.aeah?_r=1&_t=ZS-9BHfLtzC7Ay',
  githubUrl: 'https://github.com/tamsokiu',
  motto: 'Kỷ luật tạo nên sự tự do. Mỗi dòng code là một viên gạch kiến tạo tương lai.'
};

export const EDUCATION_STAGES: EducationStage[] = [
  {
    id: 'stage-1-thpt',
    stageBadge: 'GIAI ĐOẠN 1: TRƯỜNG THPT',
    schoolName: 'Trung tâm Giáo dục nghề nghiệp – Giáo dục thường xuyên An Lão (TTGDNN-GDTX An Lão)',
    location: 'An Lão, Hải Phòng',
    description: 'Đây là ngôi trường mình đã theo học trong những năm học phổ thông, nơi giúp mình tích lũy kiến thức, rèn luyện kỹ năng và chuẩn bị hành trang cho con đường học tập tiếp theo.',
    imageUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=85',
    keyHighlights: [
      'Xây dựng nền tảng tư duy toán học và khoa học tự nhiên',
      'Rèn luyện tính tự lập, kỷ luật và tinh thần chủ động trong học tập',
      'Định hình niềm đam mê với công nghệ và máy tính'
    ]
  },
  {
    id: 'stage-2-dai-hoc',
    stageBadge: 'GIAI ĐOẠN 2: ĐẠI HỌC',
    schoolName: 'Trường Đại học Hải Phòng',
    location: 'Hải Phòng, Việt Nam',
    major: 'Công nghệ thông tin (CNTT)',
    description: 'Hiện tại mình đang theo học ngành Công nghệ thông tin tại Trường Đại học Hải Phòng. Mình mong muốn phát triển kiến thức lập trình, công nghệ và kỹ năng chuyên môn để trở thành một người làm việc trong lĩnh vực CNTT.',
    imageUrl: '/assets/aistudio/dhhp_b899dcac.webp',
    keyHighlights: [
      'Chuyên ngành Công nghệ Thông tin (Information Technology)',
      'Tập trung vào phát triển ứng dụng Web, thuật toán và cấu trúc dữ liệu',
      'Nghiên cứu kiến trúc hệ thống, tư duy logic và thiết kế UX/UI tối giản'
    ]
  }
];

export const HOBBIES_DATA: Hobby[] = [
  {
    id: 'reading-stories',
    index: '01',
    title: 'Đọc truyện',
    category: 'MANGA · MANHWA · MANHUA',
    description: 'Thư giãn và đắm chìm vào các bộ Manga, Manhwa, Manhua đặc sắc cùng những cốt truyện kỳ ảo, hành động và trí tuệ. Đây là nguồn giải trí hấp dẫn giúp giải tỏa áp lực học tập và khơi gợi trí tưởng tượng phong phú.',
    imageUrl: '/assets/aistudio/vimage_2baa12e2.jpg',
    colorImageUrl: '/assets/aistudio/vimage_2baa12e2.jpg',
    longDescription: 'Đọc truyện là một trong những thói quen giúp mình thư giãn tinh thần hiệu quả nhất sau những giờ căng thẳng với code và thuật toán. Mình đặc biệt yêu thích các thể loại kỳ ảo (Fantasy), thăng cấp hành động (Action/Leveling) và các bộ truyện có cốt truyện thông minh, đòi hỏi nhân vật chính phải vận dụng tư duy chiến lược để vượt qua nghịch cảnh.',
    favorites: [
      'Đấu Phá Thương Khung',
      'Võ Luyện Đỉnh Phong',
      'Tower of Word',
      'Conan',
      'Tiên Nghịch'
    ],
    benefits: [
      'Kích thích trí tưởng tượng không gian và tư duy sáng tạo',
      'Giải tỏa stress cực kỳ hiệu quả sau các kỳ thi và đồ án',
      'Mở rộng thế giới quan và cảm xúc đa chiều'
    ]
  },
  {
    id: 'pet-care',
    index: '02',
    title: 'Chăm sóc thú cưng',
    category: 'PET CARE & COMPANION',
    description: 'Dành thời gian chăm sóc, vui chơi cùng những người bạn bốn chân đáng yêu. Sự hồn nhiên và trung thành của thú cưng luôn mang lại niềm vui và cảm giác ấm áp mỗi ngày.',
    imageUrl: '/assets/aistudio/9cfc9640199c99c2c08d_b5336779.jpg',
    colorImageUrl: '/assets/aistudio/9cfc9640199c99c2c08d_b5336779.jpg',
    longDescription: 'Thú cưng không chỉ là vật nuôi mà là những người bạn nhỏ thân thiết và ấm áp nhất. Việc dành thời gian cho thú cưng mỗi ngày giúp cân bằng lại nhịp sống số hóa, mang lại cảm giác bình yên và sự gắn kết chân thành giữa con người với thế giới tự nhiên.',
    favorites: [
      'Những chú mèo con tinh nghịch với đôi mắt to tròn ngơ ngác',
      'Tự tay cho ăn, chăm sóc và theo dõi các bé lớn lên từng ngày',
      'Cảm giác ấm áp, bình yên khi các bé nằm ngoan bên cạnh bàn học',
      'Tiếng kêu meo meo nũng nịu xua tan mọi áp lực sau giờ code'
    ],
    benefits: [
      'Rèn luyện tính kiên nhẫn, sự tỉ mỉ và chu toàn',
      'Tạo thói quen vận động dạo bộ ngoài trời đều đặn',
      'Mang lại nguồn năng lượng tích cực, xua tan căng thẳng'
    ]
  },
  {
    id: 'planting-trees',
    index: '03',
    title: 'Trồng cây',
    category: 'NATURE & GREENERY',
    description: 'Gieo mầm, tưới nước và chăm sóc từng chậu cây xanh trong góc phòng học. Ngắm nhìn màu xanh sinh sôi giúp tâm trí lắng dịu, thanh lọc không gian và tái tạo năng lượng.',
    imageUrl: '/assets/aistudio/0553470fd9d3598d00c2_bbd1fbe8.jpg',
    colorImageUrl: '/assets/aistudio/0553470fd9d3598d00c2_bbd1fbe8.jpg',
    longDescription: 'Góc ban công và bàn học của mình luôn có sự hiện diện của những chậu sen đá và tiểu cảnh xanh. Cảm giác được chạm tay vào đất, tưới từng giọt nước và quan sát từng chồi non vươn mình đón nắng mang lại một sự tĩnh tại hiếm có giữa nhịp sống công nghệ hối hả.',
    favorites: [
      'Sen đá chuỗi ngọc, sen đá nâu và viền hồng',
      'Tiểu cảnh đá rêu tự nhiên phong cách Zen tối giản',
      'Cây lưỡi hổ lọc không khí và bức xạ màn hình',
      'Cây trầu bà xanh mát cạnh bàn làm việc'
    ],
    benefits: [
      'Thanh lọc không khí và làm dịu mắt sau nhiều giờ nhìn màn hình',
      'Tạo không gian làm việc xanh mát, mang phong cách Minimalist',
      'Rèn luyện tính kiên định và phong thái điềm tĩnh'
    ]
  },
  {
    id: 'gaming',
    index: '04',
    title: 'Chơi Game',
    category: 'ESPORTS · LIÊN QUÂN · CHIẾN THUẬT',
    description: 'Đam mê các tựa game MOBA chiến thuật đỉnh cao, đặc biệt là Liên Quân Mobile với thành tích ấn tượng đạt Bậc Thách Đấu (Top 1 máy chủ). Đây là nơi rèn luyện phản xạ nhanh nhạy, tư duy chiến lược và khả năng phối hợp nhóm chuẩn xác.',
    imageUrl: '/assets/aistudio/818cdefee12761793836_6f10d4b1.jpg',
    colorImageUrl: '/assets/aistudio/818cdefee12761793836_6f10d4b1.jpg',
    longDescription: 'Là một sinh viên Công nghệ Thông tin, mình nhìn nhận game dưới cả hai góc độ: vừa là người chơi đam mê tính cạnh tranh và chiến thuật đỉnh cao, vừa là người quan sát cách các nhà phát triển xây dựng cơ chế game, logic cân bằng tướng và tối ưu hóa trải nghiệm người dùng.',
    favorites: [
      'Liên Quân Mobile (Arena of Valor) - Thành tích Bậc Thách Đấu (Top 1 máy chủ)',
      'Kiểm soát tầm nhìn bản đồ, đọc di chuyển và điều tiết nhịp độ trận đấu',
      'Liên Minh Huyền Thoại (League of Legends) - Chiến thuật đồng đội đỉnh cao',
      'Counter-Strike 2 (CS2) - Rèn luyện phản xạ và sự tập trung cao độ'
    ],
    benefits: [
      'Rèn luyện phản xạ nhạy bén và tốc độ xử lý thông tin dưới áp lực',
      'Phát triển tư duy chiến lược và khả năng làm việc nhóm (Teamwork)',
      'Gắn kết tình bạn và giải tỏa căng thẳng hiệu quả sau giờ học tập'
    ]
  }
];

export const SPORTS_DATA = {
  sportName: 'BÓNG ĐÁ (FOOTBALL)',
  role: 'Tiền vệ trung tâm / Tiền đạo cánh',
  quote: 'Thể thao rèn luyện sức bền và ý chí kiên định – tương tự như việc kiên trì giải quyết những bài toán hóc búa trong công nghệ.',
  description: 'Bóng đá là môn thể thao tôi yêu thích và gắn bó lâu nhất. Trên sân cỏ, sự phối hợp đồng đội, khả năng phán đoán tình huống và tinh thần không bỏ cuộc cho đến phút cuối cùng là những giá trị mà tôi luôn áp dụng vào học tập và cuộc sống.',
  heroImage: '/assets/aistudio/c4d1a1237efafea4a7eb_82b7a47d.jpg',
  stats: [
    { label: 'Tinh thần thi đấu', value: '100%', sub: 'Cháy hết mình trên sân' },
    { label: 'Thói quen thể thao', value: '3-4 Buổi', sub: 'Mỗi tuần đều đặn' },
    { label: 'Giá trị cốt lõi', value: 'Teamwork', sub: 'Gắn kết và kỷ luật' },
    { label: 'Vị trí ưa thích', value: 'Playmaker', sub: 'Kiến tạo và điều tiết' }
  ]
};

export const SKILLS_LIST = [
  { name: 'C / C++', level: 'Nền tảng vững chắc', category: 'Lập trình cốt lõi' },
  { name: 'HTML5, CSS3, JavaScript / TypeScript', level: 'Thành thạo', category: 'Phát triển Web' },
  { name: 'React.js, Tailwind CSS', level: 'Thực hành dự án', category: 'Frontend' },
  { name: 'Cấu trúc dữ liệu & Giải thuật', level: 'Đang trau dồi sâu', category: 'Khoa học máy tính' },
  { name: 'Git & GitHub Workflow', level: 'Quản lý phiên bản', category: 'Công cụ lập trình' },
  { name: 'Tư duy UI/UX Minimalist', level: 'Định hình phong cách', category: 'Thiết kế giao diện' }
];

export const DEFAULT_ALBUM_PHOTOS: AlbumPhoto[] = [];


