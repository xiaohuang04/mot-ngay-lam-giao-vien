// js/data.js - Dữ liệu game Giáo viên Toán THPT (kèm hoạt cảnh 3D & thoại nhân vật tương tác)
window.GameData = (function () {
  const WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

  const LESSON_LEVELS = [
    { level: 0, name: 'Chưa soạn', color: '#D9432B', bg: '#FDE8E2', icon: 'cross' },
    { level: 1, name: 'Sơ sài', color: '#B86E14', bg: '#FFF3D6', icon: 'lesson' },
    { level: 2, name: 'Chuẩn chỉnh', color: '#1F5D4A', bg: '#DCF5E7', icon: 'sparkle' }
  ];

  const SHOP_ITEMS = {
    consumables: [
      {
        id: 'coffee',
        name: 'Cà phê sữa đá',
        icon: 'coffee',
        price: 35000,
        desc: 'Hồi ngay +25 Thể lực, nhưng đêm nay ngủ hồi ít hơn 10 Thể lực.'
      },
      {
        id: 'tea',
        name: 'Trà hoa cúc',
        icon: 'tea',
        price: 45000,
        desc: 'Hồi ngay +20 Tinh thần, ngủ sâu hơn (+12 Thể lực) & trung hòa cà phê.'
      },
      {
        id: 'lozenge',
        name: 'Viên ngậm bảo vệ giọng',
        icon: 'lozenge',
        price: 30000,
        desc: 'Giảm 50% thể lực tiêu hao trong buổi giảng Toán kế tiếp.'
      },
      {
        id: 'bread',
        name: 'Bánh mì ốp la đầy đủ',
        icon: 'bread',
        price: 40000,
        desc: 'Nạp năng lượng chắc bụng: +22 Thể lực, +8 Tinh thần ngay.'
      },
      {
        id: 'drink',
        name: 'Nước tăng lực thảo mộc',
        icon: 'drink',
        price: 55000,
        desc: 'Hồi mạnh +30 Thể lực, +10 Tinh thần mà không gây mất ngủ.'
      },
      {
        id: 'chalk',
        name: 'Hộp phấn không bụi cao cấp',
        icon: 'chalkboard',
        price: 65000,
        desc: 'Trình bày bảng siêu nét: +4% Chất lượng & +4 Uy tín cho tiết dạy kế tiếp.'
      }
    ],
    upgrades: [
      {
        id: 'redPen',
        name: 'Bút đỏ ngòi trơn Nhật',
        icon: 'penRed',
        price: 850000,
        desc: 'Vĩnh viễn: +10 giây mỗi lượt chấm bài Toán & viết siêu mượt.'
      },
      {
        id: 'deskLamp',
        name: 'Đèn bàn chống cận ánh sáng vàng',
        icon: 'lamp',
        price: 1200000,
        desc: 'Vĩnh viễn: Giảm 50% phạt Thiếu ngủ & hồi thêm +6 Thể lực mỗi đêm.'
      },
      {
        id: 'ergoChair',
        name: 'Ghế công thái học cao cấp',
        icon: 'chair',
        price: 1800000,
        desc: 'Vĩnh viễn: Giảm 35% thể lực tiêu hao cho mọi hoạt động buổi tối.'
      },
      {
        id: 'proMic',
        name: 'Micro trợ giảng không dây Pro',
        icon: 'mic',
        price: 2200000,
        desc: 'Vĩnh viễn: Giảm 30% thể lực mỗi tiết giảng & +2 Uy tín mỗi buổi dạy.'
      },
      {
        id: 'smartBoard',
        name: 'Loa & Bảng tương tác thông minh',
        icon: 'speaker',
        price: 2800000,
        desc: 'Vĩnh viễn: Giảm 50% học sinh ngủ gật & +3% Chất lượng mỗi tiết.'
      },
      {
        id: 'ipadPro',
        name: 'iPad & Bút cảm ứng soạn giảng',
        icon: 'tablet',
        price: 3500000,
        desc: 'Vĩnh viễn: Tự động +15% Độ khớp khi soạn Kế hoạch dạy học Toán & +2 Uy tín/ngày.'
      }
    ]
  };

  // 24 sự kiện ngẫu nhiên có hoạt cảnh 3D (cue) + nhân vật thoại trực tiếp trên màn hình 3D (speaker, dialogue)
  const RANDOM_EVENTS = [
    {
      id: 'quen_so_dau_bai',
      title: 'Truy tìm Sổ Đầu Bài',
      icon: 'book',
      cue: 'monitor_walk',
      speaker: 'Lớp trưởng',
      dialogue: 'Thưa thầy/cô! Em tìm khắp bàn giáo viên lẫn ngăn kéo rồi mà không thấy Sổ Đầu Bài đâu ạ!',
      text: 'Lớp trưởng hớt hải đi từ dưới lớp lên báo mất Sổ Đầu Bài ngay đầu tiết Toán.',
      choices: [
        {
          label: 'Trấn an lớp trưởng: "Cứ vào học Toán trước, cuối giờ tìm sau!"',
          effect: { morale: 5, quality: 2, reputation: 2 },
          result: 'Hóa ra thầy tiết trước cầm nhầm xuống phòng hội đồng. Cả lớp thở phào nhẹ nhõm!'
        },
        {
          label: 'Nhắc nhở nghiêm tổ trực nhật rút kinh nghiệm bảo quản sổ',
          effect: { morale: -3, reputation: 4 },
          result: 'Từ hôm sau Sổ Đầu Bài luôn nằm ngay ngắn giữa bàn giáo viên.'
        }
      ]
    },
    {
      id: 'banh_trang',
      title: 'Hương thơm "bí ẩn" dãy bàn cuối',
      icon: 'warning',
      cue: 'aroma_back',
      speaker: 'Học sinh bàn cuối',
      dialogue: 'Ê giấu nhanh bịch bánh tráng trộn xuống ngăn bàn, mùi hành phi bay lên tới bục giảng rồi kìa!',
      text: 'Khói mùi bánh tráng trộn bốc lên nghi ngút từ dãy bàn cuối khiến cả lớp liếc nhau cười khúc khích.',
      choices: [
        {
          label: 'Nhắc khéo: "Giải xong câu cực trị này rồi ra chơi ăn nhé!"',
          effect: { morale: 6, quality: 2, reputation: 2 },
          result: 'Cả lớp cười ồ lên, bạn bàn cuối ngại ngùng cất ngay vào cặp và chép bài siêu chăm chỉ.'
        },
        {
          label: 'Thu giữ tại chỗ và ghi nhắc nhở vào sổ theo dõi',
          effect: { morale: -4, quality: 3, reputation: 4 },
          outcomeCue: 'submit_snack',
          outcomeSpeaker: 'Học sinh bàn cuối',
          outcomeDialogue: 'Dạ em xin lỗi thầy/cô, em xin nộp gói bánh tráng lên bàn giáo viên và hứa không ăn trong giờ nữa ạ!',
          result: 'Trật tự lập tức được lập lại, không khí lớp nghiêm túc hơn hẳn.'
        }
      ]
    },
    {
      id: 'mat_dien',
      title: 'Cúp điện giữa trời 38 độ',
      icon: 'noon',
      cue: 'power_outage',
      speaker: 'Cả lớp',
      dialogue: 'Ối trời ơi mất điện rồi! Quạt trần dừng quay rồi thầy/cô ơi, nóng quá phải lôi quạt mini ra quạt ạ!',
      text: 'Hai chiếc quạt trần đột ngột tắt lịm, học sinh đồng loạt lấy quạt giấy, quạt cầm tay mini ra quạt và than nóng.',
      choices: [
        {
          label: 'Chuyển sang đố tính nhẩm nhanh cho dịu không khí',
          effect: { energy: -8, morale: 5, quality: 2 },
          result: 'Cả lớp hào hứng giơ tay tính nhẩm, quên luôn cái nóng oi bức.'
        },
        {
          label: 'Cố gắng giảng tiếp thật nhanh cho kịp tiến độ',
          effect: { energy: -14, morale: -5, quality: 4 },
          result: 'Mồ hôi nhễ nhại nhưng cuối cùng vẫn hoàn thành trọn vẹn bài giảng.'
        }
      ]
    },
    {
      id: 'hieu_pho_ngang_qua',
      title: 'Thầy Hiệu phó ghé cửa lớp',
      icon: 'reputation',
      cue: 'vp_walk_hallway',
      speaker: 'Thầy Hiệu phó',
      dialogue: 'Chào thầy/cô, tôi đi kiểm tra nề nếp hành lang một chút. Lớp học hôm nay tập trung chứ?',
      text: 'Thầy Hiệu phó bước dọc hành lang ngang qua cửa lớp và dừng lại quan sát tiết dạy của bạn.',
      choices: [
        {
          label: 'Bình tĩnh gật đầu chào & tương tác tự nhiên với cả lớp',
          effect: { energy: -5, quality: 3, reputation: 6 },
          outcomeCue: 'vp_greet',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Em chào thầy Hiệu phó ạ! Lớp 11A hôm nay học rất tập trung, mời thầy ghé xem lớp ạ!',
          result: 'Thầy Hiệu phó mỉm cười gật đầu hài lòng trước khi bước tiếp!'
        },
        {
          label: 'Gọi ngay học sinh giỏi lên bảng trình bày bài mẫu',
          effect: { morale: -2, reputation: 5, quality: 2 },
          outcomeCue: 'student_board_write',
          outcomeSpeaker: '',
          outcomeDialogue: '',
          silentOutcome: true,
          result: 'Tiết dạy diễn ra trơn tru, phong thái rất chuyên nghiệp.'
        }
      ]
    },
    {
      id: 'tra_sua_cong',
      title: 'Đơn trà sữa giao trễ ngoài cổng',
      icon: 'coffee',
      cue: 'milktea_ask',
      speaker: 'Học sinh bàn đầu',
      dialogue: 'Thưa thầy/cô, đơn 5 ly trà sữa tụi em đặt từ giờ ra chơi shipper mới giao tới cổng, cho em xin 1 phút ra lấy mang vào được không ạ?',
      text: 'Một bạn đứng lên xin phép ra cổng nhận đơn trà sữa giao trễ rồi mang vào lớp.',
      choices: [
        {
          label: 'Cho lớp nhận cất góc cuối lớp, hết tiết Toán mới được uống',
          effect: { morale: 7, quality: 2 },
          outcomeCue: 'milktea_back',
          outcomeSpeaker: 'Học sinh',
          outcomeDialogue: 'Em đã mang cả 5 ly trà sữa xếp gọn ở bàn cuối lớp rồi về chỗ học nghiêm túc ạ!',
          result: 'Học sinh vui hẳn lên, tập trung giải bài tập cực kỳ ngoan.'
        },
        {
          label: 'Nhắc nhở nghiêm quy định không đặt đồ ăn giờ học',
          effect: { morale: -4, reputation: 4 },
          result: 'Kỷ luật lớp được giữ vững, bác bảo vệ gật gù tán thành.'
        }
      ]
    },
    {
      id: 'mua_rao',
      title: 'Cơn mưa rào bất chợt ngoài sân',
      icon: 'afternoon',
      cue: 'rain_storm',
      speaker: 'Tổ gần cửa sổ',
      dialogue: 'Mưa tạt ướt hết vở Toán rồi thầy/cô ơi! Cho tụi em đóng cửa sổ với ạ!',
      text: 'Mưa rào đổ xuống trắng xóa ngoài dãy cửa sổ bên trái, gió tạt mạnh vào dãy bàn đầu.',
      choices: [
        {
          label: 'Tạm dừng 2 phút cho lớp đóng cửa sổ, lau khô bàn ghế',
          effect: { morale: 6, quality: 1 },
          outcomeCue: 'rain_close_wipe',
          outcomeSpeaker: 'Tổ dãy sát cửa sổ',
          outcomeDialogue: 'Tụi em đã đóng kín cửa sổ và lau khô mặt bàn xong hết rồi ạ! Lớp mát dịu hẳn luôn!',
          result: 'Không khí mát dịu mùi mưa, cả lớp vui vẻ quay lại bài học.'
        },
        {
          label: 'Mượn quỹ đạo hạt mưa xiên làm ví dụ mở đầu đồ thị Parabol',
          effect: { morale: 7, quality: 4 },
          outcomeCue: 'teacher_parabola',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Các em nhìn hạt mưa rơi xiên ngoài cửa sổ kìa — nó vẽ đúng đường cong Parabol y = ax² + bx + c có hệ số a < 0 đấy!',
          result: 'Ví dụ trực quan sinh động khiến học sinh nhớ bài cực lâu!'
        }
      ]
    },
    {
      id: 'ca_biet_xung_phong',
      title: 'Cú bất ngờ từ bàn chót',
      icon: 'sparkle',
      cue: 'student_walk',
      speaker: 'Nam — Học sinh bàn cuối',
      dialogue: 'Thưa thầy/cô! Em nghĩ ra cách kẻ thêm đường phụ cho bài Hình học không gian này rồi, cho em lên giải ạ!',
      text: 'Cậu học trò hay nghịch nhất lớp bất ngờ đứng dậy bước thẳng lên bục giảng xung phong giải bài khó!',
      choices: [
        {
          label: 'Tặng ngay điểm 9 miệng và cho cả lớp vỗ tay khích lệ',
          effect: { morale: 10, quality: 4, reputation: 4 },
          outcomeCue: 'student_board_write',
          outcomeSpeaker: 'Nam — Học sinh bàn cuối',
          outcomeDialogue: 'Em cảm ơn thầy/cô nhiều lắm! Em trình bày đầy đủ lên bảng cho cả lớp cùng xem ạ!',
          result: 'Ánh mắt em ấy sáng rực tự hào! Cả lớp có thêm động lực học Toán.'
        },
        {
          label: 'Khen ngợi và mời em giảng lại ý tưởng cho các bạn cùng hiểu',
          effect: { morale: 6, quality: 5, reputation: 3 },
          outcomeCue: 'student_board_write',
          outcomeSpeaker: 'Nam — Học sinh bàn cuối',
          outcomeDialogue: 'Các bạn nhìn bước đạo hàm này nhé, tách nhân tử ra là thấy ngay hai nghiệm cực trị!',
          result: 'Cả lớp hiểu bài rõ hơn hẳn nhờ cách giải thích gần gũi.'
        }
      ]
    },
    {
      id: 'hoc_sinh_cu',
      title: 'Học sinh khóa cũ ghé thăm',
      icon: 'trophy',
      cue: 'alumni_walk',
      speaker: 'Cựu học sinh',
      dialogue: 'Em chào thầy/cô ạ! Tụi em vừa đậu Đại học 9.4 điểm Toán, ghé qua biếu thầy/cô hộp bánh tự làm!',
      text: 'Cựu học sinh mang hộp bánh bước lên tận bục giảng thăm bạn trước ánh mắt ngưỡng mộ của cả lớp.',
      choices: [
        {
          label: 'Trò chuyện ấm áp hỏi thăm chuyện giảng đường đại học',
          effect: { energy: 8, morale: 14, reputation: 4 },
          result: 'Mọi mệt mỏi tan biến hết! Ngọn lửa yêu nghề lại bùng cháy.'
        },
        {
          label: 'Mời đàn anh chia sẻ bí kíp đạt 9+ Toán cho lớp 5 phút',
          effect: { morale: 10, quality: 4, reputation: 5 },
          outcomeCue: 'alumni_present',
          outcomeSpeaker: 'Cựu học sinh',
          outcomeDialogue: 'Kinh nghiệm ôn Toán mới là nắm chắc bản chất để ăn trọn 12 câu trắc nghiệm và 4 câu Đúng/Sai, còn 6 câu trả lời ngắn thì tập vẽ hình và bấm Casio kiểm tra thật kỹ nhé các em!',
          result: 'Cả lớp được tiếp thêm động lực học tập mạnh mẽ!'
        }
      ]
    },
    {
      id: 'het_phan',
      title: 'Hộp phấn trắng trống rỗng',
      icon: 'chalkboard',
      cue: 'empty_chalk',
      speaker: 'Lớp phó học tập',
      dialogue: 'Thầy/cô ơi hộp phấn hết sạch rồi, chỉ còn 2 mẩu vụn thôi ạ! Em chạy sang lớp 11B xin nhé?',
      text: 'Hộp phấn trên bục giảng trống trơn đúng lúc sắp ghi công thức tích phân.',
      choices: [
        {
          label: 'Nhờ lớp phó chạy sang lớp kế bên xin viện trợ phấn',
          effect: { morale: 4, quality: 2 },
          outcomeCue: 'borrow_chalk',
          outcomeSpeaker: 'Lớp phó',
          outcomeDialogue: 'Em xin được nửa hộp phấn không bụi bên lớp 11B đặt lên bàn giáo viên rồi ạ!',
          result: 'Lớp bên hào phóng chia ngay nửa hộp phấn không bụi!'
        },
        {
          label: 'Lấy hộp phấn màu dự phòng luôn để sẵn trong cặp',
          effect: { reputation: 4, quality: 3 },
          outcomeCue: 'bag_chalk',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'May quá lúc nào thầy/cô cũng mang sẵn hộp phấn màu dự phòng trong cặp, vào bài thôi!',
          result: 'Chuẩn bị chu đáo đúng tác phong giáo viên chuyên nghiệp!'
        }
      ]
    },
    {
      id: 'hoc_sinh_buon',
      title: 'Giọt nước mắt bàn gần cửa sổ',
      icon: 'morale',
      cue: 'window_focus',
      speaker: 'Lan',
      dialogue: 'Em xin lỗi thầy/cô... nhà em sáng nay có chuyện buồn nên em chưa tập trung chép bài được ạ...',
      text: 'Bạn nhận thấy Lan ngồi sát cửa sổ mắt đỏ hoe, gục mặt xuống bàn.',
      choices: [
        {
          label: 'Nhẹ nhàng đến vỗ vai, hỏi thăm riêng vào giờ ra chơi',
          effect: { energy: -5, morale: 8, reputation: 6 },
          result: 'Lan lau nước mắt và cảm ơn bạn rất nhiều. Nghề giáo ý nghĩa nhất là lúc này.'
        },
        {
          label: 'Cho em ra ngoài rửa mặt uống nước cho bình tĩnh lại',
          effect: { morale: 5, reputation: 3 },
          result: 'Vài phút sau Lan quay lại bàn với tâm trạng ổn định hơn.'
        }
      ]
    },
    {
      id: 'day_thay',
      title: 'Đồng nghiệp tổ Toán nhờ dạy thay',
      icon: 'group',
      cue: 'hallway_peek',
      speaker: 'Cô Hoa — Tổ Toán',
      dialogue: 'Thầy/cô ơi nhà mình có việc đột xuất, nhờ bạn trông và phát đề ôn giúp lớp 11C bên cạnh 15 phút được không?',
      text: 'Cô Hoa ở tổ Toán vội vã ghé cửa lớp nhờ bạn hỗ trợ trông lớp kế bên.',
      choices: [
        {
          label: 'Nhận lời hỗ trợ đồng nghiệp ngay lập tức',
          effect: { energy: -10, morale: 4, reputation: 7 },
          result: 'Cô Hoa cảm kích vô cùng, tình cảm tổ Toán thêm gắn kết.'
        },
        {
          label: 'Khéo léo cáo lỗi vì lớp mình đang ôn sát kiểm tra',
          effect: { energy: 2, morale: -2 },
          result: 'Cô Hoa thông cảm và nhờ thầy khác hỗ trợ.'
        }
      ]
    },
    {
      id: 'cau_hoi_hack_nao',
      title: 'Câu hỏi nâng cao ngoài sách giáo khoa',
      icon: 'math',
      cue: 'student_walk',
      speaker: 'Minh Khôi',
      dialogue: 'Thưa thầy/cô, đạo hàm và ma trận hôm nay học có phải dùng để huấn luyện AI như ChatGPT không ạ?',
      text: 'Một học sinh đam mê công nghệ tiến lên đặt câu hỏi thực tế cực thú vị.',
      choices: [
        {
          label: 'Khen câu hỏi hay và giải thích ngắn gọn cho cả lớp cùng nghe',
          effect: { energy: -6, quality: 5, reputation: 5 },
          result: 'Cả lớp mắt sáng rực khi thấy Toán học gắn liền công nghệ hiện đại!'
        },
        {
          label: 'Ghi nhận làm câu hỏi thưởng cộng điểm tìm hiểu tiết sau',
          effect: { morale: 4, quality: 3, reputation: 3 },
          result: 'Nhiều học sinh hào hứng về nhà tự nghiên cứu thêm.'
        }
      ]
    },
    {
      id: 'zalo_dem',
      title: 'Tin nhắn Zalo phụ huynh lúc sáng sớm',
      icon: 'chat',
      cue: 'phone_buzz',
      requirePhoneTap: true,
      phonePreview: 'Zalo • Phụ huynh bé Minh (1 tin nhắn mới)',
      speaker: 'Thông báo Zalo — Phụ huynh bé Minh',
      dialogue: 'Thầy/cô ơi sao bài Toán 15 phút vừa rồi cháu chỉ được 7.5 vậy ạ? Ở nhà cháu làm bài tập đầy đủ lắm!',
      text: 'Điện thoại trên bàn giáo viên rung lên, nhảy thông báo tin nhắn Zalo mới từ phụ huynh.',
      choices: [
        {
          label: 'Giải thích cặn kẽ lỗi sai dấu đạo hàm & hẹn gửi ảnh bài',
          effect: { energy: -6, morale: -5, reputation: 7 },
          result: 'Phụ huynh hiểu ra ngay và cảm ơn sự tận tâm của bạn.'
        },
        {
          label: 'Nhắn ngắn gọn hẹn cuối tuần trao đổi trực tiếp (Thêm lịch T7)',
          effect: { morale: 2, reputation: 2 },
          scheduleWeekendTask: {
            id: 'parent_minh',
            title: 'Lịch hẹn cuối tuần: Gặp phụ huynh bé Minh',
            speaker: 'Phụ huynh bé Minh',
            dialogue: 'Chào thầy/cô, cuối tuần tôi lên trường trao đổi trực tiếp về bài kiểm tra Toán 7.5 của cháu Minh như đã hẹn ạ!'
          },
          result: 'Đã chốt lịch hẹn phụ huynh vào Thứ 7! (Sáng T7 trống sẽ gặp sáng, nếu sáng T7 họp sẽ dời sang Chiều T7).'
        }
      ]
    },
    {
      id: 'het_pin_mic',
      title: 'Loa trợ giảng hết pin đột ngột',
      icon: 'speaker',
      cue: 'mic_spark',
      speaker: 'Lớp trưởng',
      dialogue: 'Thầy/cô ơi micro nhấp nháy đèn đỏ tắt tiếng rồi ạ, bàn dưới nghe hơi nhỏ!',
      text: 'Đèn báo đỏ trên micro không dây chớp tắt liên tục đúng lúc lớp hơn 40 học sinh đang hơi ồn.',
      choices: [
        {
          label: 'Dùng giọng thật giảng to rõ suốt tiết học',
          effect: { energy: -12, quality: 3, reputation: 3 },
          result: 'Hơi khàn cổ một chút nhưng cả lớp nể phục sự nhiệt huyết của bạn.'
        },
        {
          label: 'Ra hiệu im lặng, viết sơ đồ công thức thật to trên bảng',
          effect: { energy: -5, morale: 2, quality: 2 },
          outcomeCue: 'big_formula_board',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Cả lớp giữ trật tự theo dõi sơ đồ công thức trọng tâm thầy/cô ghi thật to trên bảng nhé!',
          result: 'Học sinh tự giác tập trung nhìn bảng, giữ được giọng khỏe.'
        }
      ]
    },
    {
      id: 've_sinh_lau',
      title: 'Học sinh xin ra ngoài hơi lâu',
      icon: 'warning',
      cue: 'monitor_walk',
      speaker: 'Lớp trưởng',
      dialogue: 'Thưa thầy/cô, bạn Tuấn Anh xin đi vệ sinh 20 phút rồi mà vẫn chưa thấy quay lại bàn ạ!',
      text: 'Chỗ ngồi bàn 3 trống không đã gần nửa tiết Toán.',
      choices: [
        {
          label: 'Nhờ lớp trưởng ra hành lang gọi bạn vào lớp ngay',
          effect: { morale: -2, quality: 2, reputation: 3 },
          outcomeCue: 'call_hallway_student',
          outcomeSpeaker: 'Lớp trưởng',
          outcomeDialogue: 'Tuấn Anh ơi mau vào lớp đi, thầy/cô đang gọi kìa!',
          result: 'Hóa ra anh chàng đang đứng ngắm sân trường. Về bàn bị nhắc nhở nhẹ.'
        },
        {
          label: 'Đợi em về rồi hỏi thăm xem có bị đau bụng hay mệt không',
          effect: { morale: 5, reputation: 3 },
          result: 'Em ấy thật sự hơi chóng mặt, rất cảm động trước sự quan tâm của bạn.'
        }
      ]
    },
    {
      id: 'bang_uot',
      title: 'Bảng phấn vừa lau còn ướt nhẹp',
      icon: 'chalkboard',
      cue: 'wet_board',
      speaker: 'Bạn trực nhật',
      dialogue: 'Dạ em xin lỗi thầy/cô, em vắt khăn chưa kỹ nên bảng còn ướt quá viết phấn chưa ăn ạ!',
      text: 'Mặt bảng phấn xanh còn ướt bóng loáng, viết phương trình lên chưa bám nét được.',
      choices: [
        {
          label: 'Kiểm tra miệng công thức cũ trong lúc chờ bảng khô',
          effect: { quality: 4, morale: 2 },
          outcomeCue: 'oral_quiz_wait',
          outcomeSpeaker: 'Học sinh',
          outcomeDialogue: 'Dạ thưa thầy/cô, đạo hàm của sin x bằng cos x, đạo hàm của cos x bằng trừ sin x ạ!',
          result: 'Một công đôi việc! Cả lớp ôn thuộc công thức trong lúc gió thổi khô bảng.'
        },
        {
          label: 'Lấy khăn khô tự lau lại nhanh cho kịp giờ',
          effect: { energy: -4, morale: -2, quality: 2 },
          outcomeCue: 'wipe_board_dry',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Lau khô một lượt là mặt bảng xanh sạch bóng ngay, giờ mới vẽ hình không gian thật nét được!',
          result: 'Tay dính đầy bụi phấn nhưng kịp vẽ hình không gian thật nét.'
        }
      ]
    },
    {
      id: 'biem_hoa',
      title: 'Họa sĩ ẩn danh bàn ba',
      icon: 'ruler',
      cue: 'sketch_focus',
      speaker: 'Bàn ba',
      dialogue: 'Thầy/cô ơi bức vẽ chibi cầm thước ê-ke này em vẽ thần tượng thầy/cô thôi, đừng tịch thu nha!',
      text: 'Bạn phát hiện một bức tranh chibi vẽ chính mình cực có thần thái trong góc vở nháp.',
      choices: [
        {
          label: 'Khen vẽ đẹp, hẹn cuối kỳ vẽ minh họa báo tường Toán',
          effect: { morale: 9, reputation: 3 },
          result: 'Cậu học trò cười tít mắt, từ đó chăm giải Toán hơn hẳn!'
        },
        {
          label: 'Nhắc khéo tập trung hoàn thành bài giải trước đã',
          effect: { morale: 2, quality: 3 },
          result: 'Em ấy vội lật sang trang mới trình bày bài giải ngay ngắn.'
        }
      ]
    },
    {
      id: 'may_chieu_loi',
      title: 'Máy chiếu báo "No Signal"',
      icon: 'graph',
      cue: 'projector_no_signal',
      speaker: 'Cậu bạn "IT lớp"',
      dialogue: 'Máy chiếu trên trần báo "No Signal" mất tín hiệu rồi thầy/cô ơi! Để em kiểm tra cổng HDMI 1 phút hay thầy/cô vẽ bảng luôn ạ?',
      text: 'Màn chiếu kéo xuống chỉ hiện màn hình xanh "NO SIGNAL", file mô phỏng hình không gian chưa lên được.',
      choices: [
        {
          label: 'Ứng biến cầm thước kẻ vẽ hình chóp trực tiếp lên bảng phấn',
          effect: { energy: -8, quality: 4, reputation: 4 },
          outcomeCue: 'teacher_board_pyramid',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Không sao, cuộn màn chiếu lên — thầy/cô vẽ trực tiếp khối chóp S.ABCD bằng phấn màu cho cả lớp dễ theo dõi!',
          result: 'Hình vẽ phấn màu nét căng, học sinh trầm trồ thán phục!'
        },
        {
          label: 'Để chuyên gia kỹ thuật của lớp chỉnh cổng HDMI 2 phút',
          effect: { morale: 6, quality: 2 },
          outcomeCue: 'hdmi_fixed',
          outcomeSpeaker: 'Cậu bạn "IT lớp"',
          outcomeDialogue: 'Lên hình rồi thầy/cô ơi! Slide mô phỏng khối chóp hiển thị nét căng rồi ạ!',
          result: 'Cắm lại đúng cổng là chạy mượt ngay! Cả lớp vỗ tay rần rần.'
        }
      ]
    },
    {
      id: 'van_nghe_2011',
      title: 'Loa tập văn nghệ lớp kế bên',
      icon: 'soundOn',
      cue: 'music_waves',
      speaker: 'Tiếng loa & xì xào vọng từ lớp 11B',
      dialogue: 'Một, hai, ba, bước đều lên nào các bạn ơi!!',
      text: 'Lớp bên cạnh tập nhảy cổ động ầm ĩ, từng đợt âm nhạc và tiếng xì xào vọng vào đúng lúc lớp đang giải dạng bài khó.',
      choices: [
        {
          label: 'Nhờ HS đóng kín cửa lớp & cửa sổ rồi tiếp tục giảng bài',
          effect: { energy: -10, morale: -4, quality: 2 },
          outcomeCue: 'close_door_quiet',
          outcomeSpeaker: 'Học sinh bàn gần cửa',
          outcomeDialogue: 'Em đã đóng chặt cửa ra vào và cửa sổ rồi ạ! Trong lớp đỡ tiếng nhạc ồn hơn hẳn!',
          result: 'Khá tốn sức nhưng cả lớp vẫn theo kịp toàn bộ kiến thức.'
        },
        {
          label: 'Cho các bàn thảo luận giải phiếu bài tập theo cặp',
          effect: { energy: -4, morale: 3, quality: 3 },
          result: 'Học sinh hợp tác làm bài rất tập trung, không bị phân tâm.'
        }
      ]
    },
    {
      id: 'phao_thi_mini',
      title: 'Tờ công thức mini rơi dưới chân bàn',
      icon: 'paper',
      cue: 'mini_cheatsheet',
      speaker: 'Học sinh bàn đầu',
      dialogue: 'Dạ... tờ bảng công thức lượng giác in siêu nhỏ gấp tư này là em ghi để học thuộc trước giờ chứ không quay cóp đâu ạ!',
      text: 'Bạn nhặt lên một tờ giấy gấp tư in bảng công thức lượng giác cỡ siêu nhỏ, kẻ ô chi chít rơi ngay lối đi.',
      choices: [
        {
          label: 'Hướng dẫn mẹo nhớ nhanh công thức lượng giác không cần học vẹt',
          effect: { energy: -4, morale: 3, quality: 3, reputation: 4 },
          result: 'Học sinh nhận lỗi chân thành và nắm được cách nhớ nhanh.'
        },
        {
          label: 'Nhắc nhở chung cả lớp về tính trung thực khi làm bài',
          effect: { morale: -2, quality: 2, reputation: 5 },
          result: 'Cả lớp nghiêm túc hẳn lên trước kỳ kiểm tra sắp tới.'
        }
      ]
    },
    {
      id: 'nhap_diem_lag',
      title: 'Cổng nhập điểm điện tử bị nghẽn',
      icon: 'settings',
      cue: 'laptop_lag',
      speaker: 'Laptop trên bục — Sổ Điểm Điện Tử',
      dialogue: 'Máy chủ Sổ Điểm Điện Tử đang quá tải do nhiều giáo viên truy cập cùng lúc...',
      text: 'Laptop trên bàn giáo viên xoay vòng tải mãi không vào được bảng điểm.',
      choices: [
        {
          label: 'Ghi tạm vào bảng tính máy cá nhân rồi tối đồng bộ lại',
          effect: { energy: -4, morale: 2, reputation: 3 },
          result: 'Cẩn thận sao lưu nên không mất chút công sức nào.'
        },
        {
          label: 'Ngồi bấm tải lại liên tục mong vào được',
          effect: { energy: -6, morale: -7 },
          result: 'Mạng vẫn đứng yên làm hơi tụt tinh thần...'
        }
      ]
    },
    {
      id: 'cau_gio_ke_chuyen',
      title: 'Cả lớp xin nghe chuyện giải trí cuối tiết',
      icon: 'chat',
      cue: 'monitor_walk',
      speaker: 'Lớp trưởng',
      dialogue: 'Thầy/cô ơi còn 10 phút nữa hết tiết, thầy/cô kể chuyện thời sinh viên Sư phạm Toán đi ạ!',
      text: 'Cả lớp đồng thanh mắt long lanh tìm cách "câu giờ" sau phần bài tập dài.',
      choices: [
        {
          label: 'Kể 3 phút chuyện hài rồi chốt gọn 1 ví dụ tổng hợp',
          effect: { morale: 8, quality: 2, reputation: 2 },
          result: 'Vừa vui cả lớp vừa đủ kiến thức — nghệ thuật sư phạm đỉnh cao!'
        },
        {
          label: 'Cười hiền: "Làm xong 2 câu trắc nghiệm này rồi kể chuyện!"',
          effect: { morale: 4, quality: 4 },
          result: 'Cả lớp bấm máy giải với tốc độ ánh sáng để được nghe kể chuyện.'
        }
      ]
    },
    {
      id: 'ngu_gat_cham_hoc',
      title: 'Tiến bộ đáng mừng ở bàn cuối',
      icon: 'sparkle',
      cue: 'back_star',
      speaker: 'Học sinh bàn cuối',
      dialogue: 'Thưa thầy/cô, câu này em bấm Casio thử nghiệm thấy ra đúng đáp án B rồi ạ!',
      text: 'Cậu bạn bình thường hay gục đầu ngủ gật hôm nay ngồi thẳng lưng giải bài cực chăm.',
      choices: [
        {
          label: 'Gọi em trả lời câu cơ bản để khen khích lệ trước lớp',
          effect: { morale: 8, quality: 4, reputation: 3 },
          result: 'Em ấy trả lời đúng và cười rất tươi — bước ngoặt đầy hy vọng!'
        },
        {
          label: 'Ghi lời khen nhỏ vào sổ theo dõi để gửi phụ huynh',
          effect: { morale: 5, quality: 3, reputation: 4 },
          result: 'Phụ huynh nhận được tin vui chắc chắn sẽ rất phấn khởi.'
        }
      ]
    },
    {
      id: 'tong_ve_sinh',
      title: 'Thông báo tổng vệ sinh sân trường',
      icon: 'broom',
      cue: 'hallway_peek',
      speaker: 'Cán bộ Đoàn trường',
      dialogue: 'Nhờ lớp 11A xuống sân bóng 15 phút quét lá và nhổ cỏ chuẩn bị đón đoàn kiểm tra nhé!',
      text: 'Cán bộ Đoàn trường ghé cửa lớp đề nghị cả lớp xuống sân tổng vệ sinh.',
      choices: [
        {
          label: 'Dẫn cả lớp xuống sân quét lá & nhổ cỏ (Vào mini-game sân trường!)',
          effect: { energy: -6 },
          triggerYardGame: true,
          result: 'Cả lớp hào hứng cầm chổi và giỏ rác ùa xuống sân trường!'
        },
        {
          label: 'Phân công trực nhanh rồi tranh thủ ôn bài trên lớp',
          effect: { energy: -4, reputation: 2, quality: 2 },
          result: 'Nhóm trực xuống sân làm gọn gàng, cả lớp kịp xem lại công thức.'
        }
      ]
    },
    // ===== 35 TÌNH HUỐNG ĐẦU GIỜ MỚI (TH26 – TH60 -> ĐỦ TRÒN 60 TÌNH HUỐNG!) =====
    {
      id: 'di_tre_thung_lop',
      title: 'Đi trễ vì thủng lốp xe',
      icon: 'bell',
      cue: 'th26_late_door',
      speaker: 'Học sinh đi trễ',
      dialogue: 'Thưa thầy/cô cho em vào lớp ạ! Sáng nay xe đạp em bị thủng lốp phải dắt bộ vào tiệm vá...',
      text: 'Sau hồi trống 5 phút, một học sinh hớt hải đứng thở dốc ngoài cửa hành lang xin vào lớp.',
      choices: [
        {
          label: 'Cho vào lớp ngay, nhắc nhẹ nhớ kiểm tra xe sớm từ tối',
          effect: { morale: 4, reputation: 2 },
          outcomeCue: 'th26_walk_in',
          outcomeSpeaker: 'Học sinh',
          outcomeDialogue: 'Em cảm ơn thầy/cô ạ, em vào bàn ngồi học ngay!',
          result: 'Học sinh thở phào vào chỗ ngồi học rất nghiêm túc.'
        },
        {
          label: 'Ghi tên nhắc nhở nhẹ vào sổ theo dõi rồi cho về chỗ',
          effect: { reputation: 4, quality: 1, morale: -2 },
          outcomeCue: 'th26_walk_in',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Lần này thầy/cô ghi nhận nhắc nhở, em vào chỗ mở vở chép bài đi.',
          result: 'Cả lớp thấy rõ kỷ luật đi học đúng giờ được giữ nghiêm.'
        }
      ]
    },
    {
      id: 'quen_dong_phuc',
      title: 'Quên mặc áo đồng phục',
      icon: 'warning',
      cue: 'th27_pe_shirt',
      speaker: 'Học sinh mặc áo thể dục',
      dialogue: 'Thầy/cô ơi hôm qua mưa to áo sơ mi chưa kịp khô nên em mặc tạm áo thể dục, em sợ Sao Đỏ trừ điểm lớp...',
      text: 'Giữa lớp toàn áo sơ mi trắng, một bạn nổi bật hẳn vì mặc chiếc áo thể dục xanh.',
      choices: [
        {
          label: 'Nhắc nhẹ và cho mượn áo khoác đồng phục dự phòng của lớp',
          effect: { morale: 5, reputation: 3 },
          result: 'Bạn ấy mừng rỡ khoác áo vào, lớp không bị trừ điểm thi đua.'
        },
        {
          label: 'Ghi nhận lỗi tác phong đầu giờ để rèn nề nếp',
          effect: { reputation: 4, morale: -2 },
          result: 'Bạn ấy nghiêm túc nhận lỗi và hứa chuẩn bị đủ đồng phục từ mai.'
        }
      ]
    },
    {
      id: 'chua_thuoc_bai_cu',
      title: 'Chưa thuộc bài cũ đồng loạt',
      icon: 'book',
      cue: 'th28_dodge_eyes',
      speaker: 'Cả lớp',
      dialogue: 'Dạ... hôm qua tụi em ôn kiểm tra Sử nên chưa kịp học thuộc bảng công thức mới ạ...',
      text: 'Vừa hỏi lại công thức tiết trước, cả lớp đồng loạt cúi gằm mặt tránh ánh mắt giáo viên.',
      choices: [
        {
          label: 'Dành 3 phút ôn nhanh công thức bằng trò chơi hỏi đáp',
          effect: { energy: -4, quality: 4, morale: 4 },
          outcomeCue: 'big_formula_board',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Nào cùng nhắc lại nhanh 3 công thức cốt lõi trên bảng rồi vào bài mới!',
          result: 'Cả lớp sôi nổi đọc lại công thức và nhớ bài ngay tại lớp.'
        },
        {
          label: 'Gọi 2 bạn bất kỳ lên bảng kiểm tra miệng lấy điểm',
          effect: { reputation: 4, quality: 3, morale: -4 },
          outcomeCue: 'student_board_write',
          outcomeSpeaker: '',
          outcomeDialogue: '',
          result: 'Không khí hơi căng nhưng các em rút kinh nghiệm học bài kỹ hơn.'
        }
      ]
    },
    {
      id: 'quen_sach_toan',
      title: 'Quên mang sách giáo khoa Toán',
      icon: 'book',
      cue: 'th29_share_book',
      speaker: 'Học sinh bàn giữa',
      dialogue: 'Thầy/cô ơi cả em với bạn cùng bàn đều soạn nhầm sách Lý, giờ trên bàn không có sách Toán ạ!',
      text: 'Hai bạn ngồi chung một bàn đôi lúng túng nhìn nhau vì đều quên sách giáo khoa Toán.',
      choices: [
        {
          label: 'Cho mượn sách từ bàn sau xem chung và chiếu đề lên bảng',
          effect: { quality: 3, morale: 3 },
          result: 'Hai bạn theo kịp bài giảng trôi chảy nhờ bàn sau chia sẻ sách.'
        },
        {
          label: 'Yêu cầu hai bạn chép đủ bài và chụp vở nộp cuối tiết',
          effect: { reputation: 3, quality: 2, morale: -2 },
          result: 'Hai bạn tập trung ghi chép cẩn thận gấp đôi bình thường.'
        }
      ]
    },
    {
      id: 'ngoi_nham_cho',
      title: 'Tự ý đổi chỗ xuống bàn cuối',
      icon: 'group',
      cue: 'th30_swap_seats',
      speaker: 'Lớp trưởng',
      dialogue: 'Thưa thầy/cô, hai nhóm bạn ở tổ 2 và tổ 3 vừa tự ý đổi chỗ xuống bàn cuối để nói chuyện ạ!',
      text: 'Đầu giờ bạn phát hiện hai đôi học sinh ngồi sai hẳn so với sơ đồ chỗ ngồi của lớp.',
      choices: [
        {
          label: 'Yêu cầu đổi ngay về đúng sơ đồ lớp trước khi giảng',
          effect: { reputation: 4, quality: 3 },
          result: 'Hai đôi lập tức ôm cặp đổi về đúng chỗ, lớp vào nề nếp ngay.'
        },
        {
          label: 'Cho thử ngồi 1 tiết với cam kết giữ trật tự tuyệt đối',
          effect: { morale: 4, quality: 1 },
          result: 'Các em vui vẻ cam kết và giữ im lặng suốt cả tiết.'
        }
      ]
    },
    {
      id: 'truc_nhat_chua_xong',
      title: 'Trực nhật chưa quét xong đầu giờ',
      icon: 'broom',
      cue: 'th31_broom_podium',
      speaker: 'Tổ trưởng trực nhật',
      dialogue: 'Thầy/cô chờ tụi em 1 phút ạ, sáng nay gió thổi lá bay vào nhiều quá tụi em quét chưa kịp!',
      text: 'Trống vào tiết đã điểm nhưng chổi và xô rác vẫn còn đặt ngay trên bục giảng.',
      choices: [
        {
          label: 'Cho 2 bạn 2 phút dọn gọn và nhờ cả lớp phụ nhặt rác quanh bàn',
          effect: { morale: 4, reputation: 2 },
          result: 'Chỉ 2 phút sau lớp học sạch bóng tinh tươm.'
        },
        {
          label: 'Phê bình tổ trực nhật đi trễ và yêu cầu trực bù ngày mai',
          effect: { reputation: 4, morale: -3 },
          result: 'Tổ trực nhật vội vã dọn dẹp và cam kết đi sớm hơn từ hôm sau.'
        }
      ]
    },
    {
      id: 'doi_tiet_bat_ngo',
      title: 'Đổi tiết bất ngờ vì thầy Lý ốm',
      icon: 'bell',
      cue: 'th32_flip_books',
      speaker: 'Cả lớp',
      dialogue: 'Ủa tiết này đổi sang Toán hả thầy/cô?! Chết rồi tụi em đang mở sẵn vở Vật Lý!',
      text: 'Phòng đào tạo vừa đổi lịch đột xuất nên cả lớp nháo nhào lục cặp tìm sách vở Toán.',
      choices: [
        {
          label: 'Vui vẻ cho lớp 2 phút đổi sách vở và ổn định tâm lý',
          effect: { morale: 5, quality: 2 },
          result: 'Không khí lớp thoải mái hẳn lên, các em nhanh chóng sẵn sàng học Toán.'
        },
        {
          label: 'Vào thẳng bài giảng luôn để kịp tiến độ chương trình',
          effect: { quality: 3, energy: -4, morale: -3 },
          result: 'Kịp tiến độ nhưng vài phút đầu lớp vẫn hơi lúng túng.'
        }
      ]
    },
    {
      id: 'khan_lau_ban',
      title: 'Khăn lau bảng bẩn nhem bụi phấn',
      icon: 'chalkboard',
      cue: 'th33_dirty_board',
      speaker: 'Học sinh bàn đầu',
      dialogue: 'Thầy/cô ơi khăn lau bảng dính đầy phấn lau ra toàn vệt trắng xóa khó nhìn quá ạ!',
      text: 'Mặt bảng xanh bị mờ loang lổ một mảng bụi phấn dày đặc.',
      choices: [
        {
          label: 'Nhờ trực nhật mang khăn ra vòi hành lang giặt sạch vắt khô',
          effect: { quality: 3, reputation: 2 },
          outcomeCue: 'borrow_chalk',
          outcomeSpeaker: 'Học sinh trực nhật',
          outcomeDialogue: 'Em giặt sạch vắt ráo rồi ạ, giờ lau bảng đen bóng luôn!',
          result: 'Mặt bảng sạch bong, chữ phấn trắng hiện lên cực sắc nét.'
        },
        {
          label: 'Dùng khăn giấy ẩm của GV lau tạm một góc bảng để viết',
          effect: { energy: -4, quality: 2 },
          outcomeCue: 'wipe_board_dry',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Lau gọn vùng giữa bảng là đủ viết trọn bài hôm nay rồi.',
          result: 'Không mất thời gian chờ đợi, tiết học bắt đầu đúng giờ.'
        }
      ]
    },
    {
      id: 'gay_chan_ghe',
      title: 'Gãy chân ghế bàn đầu',
      icon: 'warning',
      cue: 'th34_wobbly_chair',
      speaker: 'Học sinh bàn đầu',
      dialogue: 'Á! Ghế của em bị lỏng chân nghiêng cọt kẹt, ngồi chút nữa chắc gãy mất thầy/cô ơi!',
      text: 'Chiếc ghế gỗ ở dãy bàn đầu nghiêng hẳn sang một bên phát tiếng kêu lớn.',
      choices: [
        {
          label: 'Cho HS lấy chiếc ghế dự phòng ở góc cuối lớp lên thay ngay',
          effect: { morale: 4, reputation: 3 },
          result: 'Bạn học sinh bê ghế chắc chắn lên thay, cả lớp yên tâm học tiếp.'
        },
        {
          label: 'Báo bác bảo vệ cuối giờ sửa, tạm cho bạn ngồi ghép bàn bên',
          effect: { quality: 2, reputation: 2 },
          result: 'Xử lý gọn gàng an toàn mà không làm gián đoạn tiết dạy.'
        }
      ]
    },
    {
      id: 'nang_choi_bang',
      title: 'Nắng gắt chiếu chói lóa mặt bảng',
      icon: 'morning',
      cue: 'th35_sun_glare',
      speaker: 'Học sinh dãy trong',
      dialogue: 'Thầy/cô ơi nắng xiên từ cửa sổ hắt thẳng lên bảng chói quá, dãy tụi em không thấy số ạ!',
      text: 'Luồng nắng gắt chiếu xiên từ khung cửa sổ trái làm lóa nửa mặt bảng phấn.',
      choices: [
        {
          label: 'Cho dãy sát cửa sổ khép bớt cánh cửa chắn nắng chói',
          effect: { quality: 4, morale: 3 },
          outcomeCue: 'close_windows',
          outcomeSpeaker: 'Học sinh dãy cửa sổ',
          outcomeDialogue: 'Tụi em khép bớt cánh cửa chắn nắng rồi ạ, bảng hết lóa hẳn!',
          result: 'Ánh sáng dịu hẳn xuống, cả lớp nhìn bảng rõ mồn một.'
        },
        {
          label: 'Viết chữ thật đậm bằng phấn vàng ở vùng không bị lóa',
          effect: { energy: -4, quality: 3 },
          outcomeCue: 'big_formula_board',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Thầy/cô viết phấn vàng đậm ở nửa bảng này cho cả lớp dễ nhìn nhé!',
          result: 'Phấn vàng nổi bật rõ ràng, vẫn giữ được gió mát từ cửa sổ.'
        }
      ]
    },
    {
      id: 'o_cam_long_pin_yeu',
      title: 'Ổ cắm lỏng, laptop báo pin đỏ 5%',
      icon: 'settings',
      cue: 'th36_low_battery',
      speaker: 'Giáo viên',
      dialogue: 'Ổ cắm bàn giáo viên bị lỏng rồi, máy tính báo còn đúng 5% pin là tắt nguồn...',
      text: 'Màn hình laptop trên bàn giáo viên nhấp nháy cảnh báo pin yếu liên tục.',
      choices: [
        {
          label: 'Chủ động tắt máy chuyển sang giảng trực tiếp bằng phấn bảng',
          effect: { energy: -5, quality: 4, reputation: 3 },
          result: 'Bạn xử lý điềm tĩnh, trình bày bảng mạch lạc không phụ thuộc máy móc.'
        },
        {
          label: 'Nhờ lớp phó chạy sang phòng thiết bị mượn dây sạc nối dài',
          effect: { energy: -2, quality: 3 },
          outcomeCue: 'borrow_chalk',
          outcomeSpeaker: 'Lớp phó',
          outcomeDialogue: 'Em mượn được ổ cắm nối dài rồi ạ, cắm vào là sạc ngay!',
          result: 'Laptop được sạc đầy kịp lúc, bài giảng slide chạy mượt mà.'
        }
      ]
    },
    {
      id: 'thuoc_go_gay',
      title: 'Thước thẳng gỗ trên bảng bị gãy đôi',
      icon: 'math',
      cue: 'th37_broken_ruler',
      speaker: 'Giáo viên',
      dialogue: 'Ủa cây thước mét gỗ vẽ bảng bị gãy làm đôi rồi, hôm nay lại dạy Hình học không gian!',
      text: 'Trên khay bảng, cây thước gỗ dài đã tách thành hai mảnh rời nhau.',
      choices: [
        {
          label: 'Mượn tạm thước kẻ dài của học sinh bàn đầu để vẽ hình',
          effect: { quality: 3, morale: 2 },
          result: 'Hình vẽ vẫn thẳng đẹp chuẩn chỉnh, học sinh bàn đầu rất vui vì được giúp.'
        },
        {
          label: 'Trổ tài vẽ tay đường thẳng siêu nét khiến cả lớp trầm trồ',
          effect: { energy: -3, morale: 6, reputation: 4, quality: 3 },
          outcomeCue: 'th37_straight_line',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Xem thầy/cô vẽ tay hình không gian thẳng tắp không cần thước đây!',
          result: 'Cả lớp vỗ tay rần rần trầm trồ trước tay nghề vẽ bảng điêu luyện!'
        }
      ]
    },
    {
      id: 'ong_bay_vao_lop',
      title: 'Con ong vàng bay lạc vào lớp',
      icon: 'warning',
      cue: 'th38_bee_fly',
      speaker: 'Học sinh dãy cửa sổ',
      dialogue: 'Á! Có con ong bay vù vù ngay dãy cửa sổ thầy/cô ơi, đừng để nó đốt!',
      text: 'Một chú ong vàng bay vòng vèo gần cửa sổ làm cả dãy bàn nghiêng ngả né tránh.',
      choices: [
        {
          label: 'Bình tĩnh mở rộng cửa sổ và dùng quyển sổ lùa nhẹ ra ngoài',
          effect: { morale: 5, reputation: 4 },
          outcomeCue: 'th38_bee_out',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Các em cứ ngồi yên đừng xua tay, để thầy/cô lùa nhẹ ra cửa sổ nhé!',
          result: 'Chú ong bay vút ra sân trường, cả lớp thở phào khen thầy/cô cực bình tĩnh.'
        },
        {
          label: 'Cho dãy cửa sổ đứng dạt sang lối giữa 1 phút chờ ong tự bay ra',
          effect: { morale: 2, quality: 1 },
          result: 'Một lát sau ong tự bay ra ngoài, không ai bị làm sao.'
        }
      ]
    },
    {
      id: 'tieng_khoan_tang_tren',
      title: 'Tiếng khoan sửa phòng tầng trên',
      icon: 'soundOn',
      cue: 'th39_drill_noise',
      speaker: 'Học sinh bàn giữa',
      dialogue: 'Phòng trên đang khoan sửa quạt kêu rè rè to quá tụi em khó nghe thầy/cô giảng ạ!',
      text: 'Tiếng máy khoan rung ầm ầm từ trần nhà vọng xuống át cả giọng nói.',
      choices: [
        {
          label: 'Đóng kín cửa lớp, bật loa trợ giảng và viết sơ đồ chi tiết lên bảng',
          effect: { energy: -5, quality: 4, reputation: 2 },
          outcomeCue: 'close_windows',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Đóng kín cửa giảm ồn rồi nhìn theo sơ đồ trên bảng nhé các em!',
          result: 'Tiếng ồn giảm đáng kể, cả lớp vẫn chép bài đầy đủ.'
        },
        {
          label: 'Chuyển sang làm phiếu bài tập theo nhóm nhỏ để đỡ phải nói to',
          effect: { energy: -2, quality: 3, morale: 3 },
          result: 'Các nhóm tự trao đổi giải bài cực tập trung mặc kệ tiếng ồn.'
        }
      ]
    },
    {
      id: 'cua_gio_dap_ram',
      title: 'Cửa lớp bị gió hành lang đập rầm',
      icon: 'warning',
      cue: 'th40_door_slam',
      speaker: 'Học sinh bàn đầu',
      dialogue: 'Giật cả mình! Gió hành lang thổi mạnh đập cánh cửa rầm một cái thầy/cô ơi!',
      text: 'Cánh cửa chính hành lang bị gió lùa va đập mạnh liên hồi.',
      choices: [
        {
          label: 'Đặt khối gỗ chặn cửa cố định chắc chắn để vẫn thông thoáng',
          effect: { morale: 3, reputation: 2 },
          outcomeCue: 'th40_door_stop',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Chêm cục gỗ chắc chắn rồi, vừa thoáng gió vừa không đập cửa nữa.',
          result: 'Cánh cửa đứng im phăng phắc, lớp học vừa mát vừa yên tĩnh.'
        },
        {
          label: 'Đóng chốt cửa chính luôn cho yên tĩnh suốt tiết',
          effect: { quality: 2, morale: 1 },
          result: 'Hết hẳn tiếng đập cửa, cả lớp tập trung ngay vào bài học.'
        }
      ]
    },
    {
      id: 'tranh_luan_dap_an',
      title: 'Tranh luận sôi nổi 2 đáp án BTVN',
      icon: 'chat',
      cue: 'th41_debate_ab',
      speaker: 'Hai nhóm học sinh',
      dialogue: 'Bài 4 về nhà chắc chắn ra đáp án A mà! Không, bấm lại đi đáp án B mới đúng chứ!',
      text: 'Nửa lớp bên trái chọn đáp án A, nửa lớp bên phải khăng khăng đáp án B tranh luận rôm rả.',
      choices: [
        {
          label: 'Mời đại diện 2 phe lên bảng giải song song để cùng tìm chỗ sai',
          effect: { quality: 5, morale: 4, reputation: 3 },
          outcomeCue: 'th41_two_students_board',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Nhìn hai nửa bảng kìa: Bạn A giải đúng x = 3, còn bạn B chuyển vế −6 bị sai dấu!',
          result: 'Cả lớp vỡ òa khi thấy lỗi sai dấu ngay trên bảng — nhớ bài sâu sắc!'
        },
        {
          label: 'GV tự giải mẫu nhanh trên bảng để chốt đáp án tiết kiệm giờ',
          effect: { energy: -4, quality: 3 },
          outcomeCue: 'big_formula_board',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Nhìn kỹ bước đổi dấu ở dòng thứ hai này, đáp án chuẩn là A nhé!',
          result: 'Tranh luận được giải tỏa nhanh gọn trong 2 phút.'
        }
      ]
    },
    {
      id: 'phat_hien_loi_in_de',
      title: 'Học sinh phát hiện lỗi in đề phiếu bài tập',
      icon: 'sparkle',
      cue: 'th42_typo_fix',
      speaker: 'Học sinh bàn 2',
      dialogue: 'Thưa thầy/cô, câu 3 trong tờ phiếu photo hình như bị in thiếu dấu trừ trước hệ số x ạ!',
      text: 'Một học sinh giơ tờ bài tập lên chỉ ra lỗi đánh máy bị thiếu dấu trừ.',
      choices: [
        {
          label: 'Khen em tinh mắt cộng điểm khuyến khích và đính chính lên bảng',
          effect: { morale: 6, reputation: 4, quality: 3 },
          outcomeCue: 'th42_board_fix',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Rất tinh mắt! Cả lớp thêm dấu trừ màu vàng ở câu 3 giống trên bảng nhé!',
          result: 'Học sinh vui ra mặt, cả lớp sửa đề chuẩn xác 100%.'
        },
        {
          label: 'Cảm ơn nhẹ nhàng rồi nhanh chóng sửa đề trên bảng',
          effect: { quality: 3, reputation: 2 },
          outcomeCue: 'th42_board_fix',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Cảm ơn em đã báo kịp, cả lớp sửa dấu trừ ở câu 3 nhé.',
          result: 'Đề bài được chỉnh lại kịp thời trước khi lớp bắt đầu làm.'
        }
      ]
    },
    {
      id: 'quen_may_casio',
      title: 'Nhiều bạn quên máy tính Casio',
      icon: 'math',
      cue: 'th43_share_casio',
      speaker: 'Học sinh tổ 3',
      dialogue: 'Thầy/cô ơi hôm nay có mấy bạn bỏ quên máy Casio ở nhà mà tiết này cần bấm nghiệm!',
      text: 'Vài bàn trống trơn không có máy tính cầm tay trước giờ luyện bấm phương trình.',
      choices: [
        {
          label: 'Cho ngồi ghép đôi dùng chung máy và dạy thêm mẹo nhẩm nhanh',
          effect: { quality: 4, morale: 3 },
          result: 'Các bạn chia sẻ máy nhịp nhàng và còn học thêm kỹ năng nhẩm siêu nhanh!'
        },
        {
          label: 'Nhờ lớp trưởng chạy sang phòng bộ môn mượn máy dự phòng',
          effect: { energy: -2, quality: 3, reputation: 2 },
          outcomeCue: 'borrow_chalk',
          outcomeSpeaker: 'Lớp trưởng',
          outcomeDialogue: 'Em mượn được 4 chiếc máy Casio dự phòng cho các bạn rồi ạ!',
          result: 'Mọi bàn đều có đủ máy tính để thực hành trơn tru.'
        }
      ]
    },
    {
      id: 'chua_cau_thi_thu',
      title: 'Xin chữa câu vận dụng cao đề thi thử',
      icon: 'trophy',
      cue: 'th44_exam_sheet',
      speaker: 'Lớp trưởng',
      dialogue: 'Thầy/cô ơi tụi em vừa làm thử đề trường chuyên có 1 câu cực trị hay quá mà nghĩ mãi chưa ra!',
      text: 'Lớp trưởng mang tờ đề thi thử in sẵn lên bàn giáo viên nhờ gợi ý hướng giải.',
      choices: [
        {
          label: 'Chữa nhanh hướng tư duy cốt lõi 4 phút mở đầu tạo hứng thú',
          effect: { energy: -5, quality: 5, reputation: 4 },
          outcomeCue: 'th47_short_sol',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Mấu chốt chỉ nằm ở phép đặt ẩn phụ 2 dòng trên bảng này thôi!',
          result: 'Cả lớp mắt sáng rực vì hiểu ra chìa khóa bài toán khó!'
        },
        {
          label: 'Hẹn cuối tiết chụp lời giải chi tiết gửi nhóm lớp để giữ tiến độ',
          effect: { quality: 3, reputation: 3 },
          result: 'Tiết học chính khóa giữ nguyên tiến độ, tối các em vẫn có lời giải chuẩn.'
        }
      ]
    },
    {
      id: 'nham_dao_ham_nguyen_ham',
      title: 'Nhầm lẫn giữa Đạo hàm và Nguyên hàm',
      icon: 'chalkboard',
      cue: 'th45_deriv_int_table',
      speaker: 'Học sinh bàn 3',
      dialogue: 'Ủa nguyên hàm của sin x là cos x hay trừ cos x vậy ta... em toàn bị lộn ngược với đạo hàm!',
      text: 'Nhiều học sinh bối rối lộn dấu giữa bảng Đạo hàm và Nguyên hàm.',
      choices: [
        {
          label: 'Kẻ ngay bảng 2 cột so sánh trực quan Đạo hàm – Nguyên hàm',
          effect: { energy: -3, quality: 5, reputation: 3 },
          result: 'Bảng đối chiếu 2 màu trắng – vàng giúp cả lớp hết nhầm dấu ngay lập tức!'
        },
        {
          label: 'Đặt câu vần điệu vui dễ thuộc rồi gọi lớp đọc đồng thanh',
          effect: { morale: 5, quality: 4 },
          result: 'Cả lớp vừa cười vừa đọc thuộc làu quy tắc đổi dấu.'
        }
      ]
    },
    {
      id: 'vo_mau_sach_dep',
      title: 'Một bàn làm BTVN trình bày như sách mẫu',
      icon: 'sparkle',
      cue: 'th46_neat_notebook',
      speaker: 'Giáo viên',
      dialogue: 'Ồ, hai quyển vở bài tập của bàn này trình bày sạch đẹp, vẽ hình chuẩn từng nét một!',
      text: 'Khi kiểm tra vở đầu giờ, bạn bắt gặp một bàn làm đầy đủ mọi câu cực kỳ chỉn chu.',
      choices: [
        {
          label: 'Giơ vở mẫu khen ngợi trước cả lớp để lan tỏa phong trào',
          effect: { morale: 6, quality: 4, reputation: 3 },
          result: 'Cả lớp trầm trồ noi gương, tinh thần trình bày bài sạch đẹp tăng rõ rệt.'
        },
        {
          label: 'Chấm điểm cộng trực tiếp vào sổ điểm miệng cho cả bàn',
          effect: { morale: 5, reputation: 4 },
          result: 'Hai học sinh vỡ òa vui sướng vì công sức được ghi nhận xứng đáng.'
        }
      ]
    },
    {
      id: 'cach_giai_sieu_ngan',
      title: 'Học sinh tìm ra cách giải chỉ mất 2 dòng',
      icon: 'trophy',
      cue: 'th47_short_sol',
      speaker: 'Học sinh xung phong',
      dialogue: 'Thầy/cô ơi bài này em dùng tọa độ hóa chỉ giải đúng 2 dòng là ra kết quả luôn ạ!',
      text: 'Một học sinh hào hứng xin chia sẻ cách giải siêu gọn ngắn hơn hẳn sách giáo khoa.',
      choices: [
        {
          label: 'Mời em lên bảng viết 2 dòng giải nhanh cho cả lớp học hỏi',
          effect: { quality: 5, morale: 6, reputation: 4 },
          result: 'Cả lớp vỗ tay rào rào, tiết học bùng nổ tư duy sáng tạo!'
        },
        {
          label: 'Kiểm tra kỹ điều kiện áp dụng rồi tặng em điểm cộng',
          effect: { quality: 4, reputation: 4 },
          result: 'Em ấy rất tự hào, cả lớp cũng nắm rõ khi nào dùng được mẹo giải nhanh.'
        }
      ]
    },
    {
      id: 'xin_doi_lich_ktra',
      title: 'Trùng lịch kiểm tra Văn — Cả lớp xin dời',
      icon: 'paper',
      cue: 'th48_beg_postpone',
      speaker: 'Cả lớp',
      dialogue: 'Thầy/cô ơi tiết trước tụi em vừa kiểm tra Văn 45 phút mệt rã rời, cho tụi em dời ôn tập sang mai được không ạ?',
      text: 'Cả lớp đồng thanh chắp tay xin khất bài kiểm tra nhỏ vì vừa thi môn Ngữ Văn xong.',
      choices: [
        {
          label: 'Đồng ý dời sang ngày mai để các em đạt kết quả tốt cả hai môn',
          effect: { morale: 7, reputation: 2, quality: 2 },
          result: 'Cả lớp reo hò cảm ơn và học tiết lý thuyết hôm nay cực kỳ hợp tác.'
        },
        {
          label: 'Giữ nguyên kế hoạch nhưng chuyển sang dạng câu cơ bản nhẹ nhàng',
          effect: { quality: 4, reputation: 3, morale: 1 },
          result: 'Các em làm bài nhẹ nhàng tự tin, vẫn đảm bảo đúng tiến độ ôn tập.'
        }
      ]
    },
    {
      id: 'sinh_nhat_bi_mat',
      title: 'Sinh nhật bí mật trong lớp',
      icon: 'sparkle',
      cue: 'th49_birthday_cake',
      speaker: 'Nhóm bạn bàn 2',
      dialogue: 'Thầy/cô ơi hôm nay sinh nhật bạn Minh Anh, tụi em có mua chiếc bánh nhỏ xin hát chúc mừng 1 phút được không ạ?',
      text: 'Dưới ngăn bàn hé lộ một chiếc bánh kem nhỏ xinh với cây nến lung linh.',
      choices: [
        {
          label: 'Dành 2 phút cùng cả lớp hát chúc mừng ngắn gọn rồi vào bài',
          effect: { morale: 8, reputation: 3, quality: 1 },
          result: 'Tiếng hát và tiếng vỗ tay rộn ràng — cả lớp học tiết Toán sau đó vui chưa từng thấy!'
        },
        {
          label: 'Chúc mừng bằng lời rồi dặn giữ bánh đến giờ ra chơi mới cắt',
          effect: { reputation: 4, morale: 3, quality: 2 },
          result: 'Vừa ấm áp tình cảm vừa giữ đúng nội quy lớp học.'
        }
      ]
    },
    {
      id: 'hs_dau_bung_y_te',
      title: 'Học sinh đau bụng xin xuống phòng Y tế',
      icon: 'sick',
      cue: 'th50_sick_escort',
      speaker: 'Học sinh',
      dialogue: 'Thầy/cô ơi bụng em đau quặn quá, em xin phép xuống phòng Y tế một lát được không ạ...',
      text: 'Một bạn học sinh mặt tái nhợt ôm bụng gục nhẹ lên bàn.',
      choices: [
        {
          label: 'Cho bạn cùng bàn dìu ngay xuống phòng Y tế và nhắn phụ huynh',
          effect: { reputation: 6, morale: 3 },
          outcomeCue: 'th50_escort_out',
          outcomeSpeaker: 'Bạn cùng bàn',
          outcomeDialogue: 'Để em dìu bạn ấy xuống phòng Y tế cẩn thận ạ!',
          result: 'Phụ huynh gửi lời cảm ơn sâu sắc vì sự quan tâm kịp thời của bạn.'
        },
        {
          label: 'Cho uống nước ấm nghỉ tại chỗ 5 phút theo dõi thêm',
          effect: { morale: 1, reputation: 2 },
          result: 'Sau khi uống nước ấm bạn ấy đỡ đau hơn và tiếp tục ngồi nghe giảng.'
        }
      ]
    },
    {
      id: 'mau_thuan_hai_to',
      title: 'Mâu thuẫn nhỏ giữa hai tổ trước giờ học',
      icon: 'warning',
      cue: 'th51_team_tension',
      speaker: 'Tổ trưởng Tổ 1',
      dialogue: 'Hồi sáng bên Tổ 4 quên đóng cửa sổ mà lại đổ lỗi cho tổ tụi em trước mặt Sao Đỏ!',
      text: 'Bầu không khí lớp học căng thẳng khi hai tổ nhìn nhau không vui.',
      choices: [
        {
          label: 'Dành 3 phút lắng nghe hai bên, hòa giải nhẹ nhàng rồi bắt tay nhau',
          effect: { energy: -4, morale: 6, reputation: 5 },
          result: 'Hiểu lầm được hóa giải ngay tại chỗ, cả lớp lại đoàn kết vui vẻ.'
        },
        {
          label: 'Tạm gác sang giờ Sinh hoạt Thứ 6, yêu cầu tập trung học Toán trước',
          effect: { quality: 3, reputation: 2, morale: -2 },
          result: 'Lớp giữ được tiến độ bài học, hai tổ tạm hạ nhiệt.'
        }
      ]
    },
    {
      id: 'tang_hoa_ban_gv',
      title: 'Cành hoa nhỏ đặt lặng lẽ trên bàn GV',
      icon: 'morale',
      cue: 'th52_desk_flower',
      speaker: 'Bàn giáo viên',
      dialogue: 'Kèm tấm giấy nhớ nhỏ: "Chúc thầy/cô một tuần mới giảng dạy thật nhiều niềm vui!"',
      text: 'Ngay cạnh hộp phấn trên bàn giáo viên xuất hiện một bông hoa tươi thắm.',
      choices: [
        {
          label: 'Cắm ngay vào cốc nước trên bàn và gửi lời cảm ơn ấm áp tới lớp',
          effect: { morale: 9, reputation: 3 },
          result: 'Nụ cười rạng rỡ lan tỏa khắp lớp — liều vitamin tinh thần tuyệt vời!'
        },
        {
          label: 'Mỉm cười trân trọng cất gọn và thưởng lớp 1 câu đố Toán vui',
          effect: { morale: 6, quality: 3 },
          result: 'Tiết học mở đầu nhẹ nhàng đầy cảm hứng.'
        }
      ]
    },
    {
      id: 'thua_tran_bong_da',
      title: 'Lớp vừa thua trận bóng đá giao hữu',
      icon: 'morale',
      cue: 'th53_lost_match',
      speaker: 'Nhóm nam sinh',
      dialogue: 'Tiếc quá thầy/cô ơi, phút cuối sút trúng xà ngang nên lớp mình thua 1-2...',
      text: 'Mấy bạn nam vừa đá giải trường giờ ra chơi về mặt ỉu xìu hết tinh thần.',
      choices: [
        {
          label: 'Động viên tinh thần thể thao và kể chuyện vui kéo mood cả lớp lên',
          effect: { morale: 7, reputation: 3 },
          result: 'Các bạn bật cười lấy lại khí thế, hứa trận sau phục thù và học Toán thật tốt!'
        },
        {
          label: 'Khởi động tiết học bằng câu hỏi nhanh tặng điểm cộng sốc lại tinh thần',
          effect: { quality: 4, morale: 4 },
          result: 'Không khí cạnh tranh tích cực quay lại ngay trong bài học.'
        }
      ]
    },
    {
      id: 'gay_gong_kinh',
      title: 'Học sinh gãy gọng kính không nhìn rõ bảng',
      icon: 'chat',
      cue: 'th54_glasses_front',
      speaker: 'Học sinh bàn cuối',
      dialogue: 'Thầy/cô ơi kính cận em vừa bị gãy gọng ở nhà xe, ngồi bàn cuối em nhìn bảng mờ lắm ạ!',
      text: 'Một bạn cận nặng ngồi tận hàng ghế cuối cứ nheo mắt cố đọc dòng chữ trên bảng.',
      choices: [
        {
          label: 'Sắp xếp cho bạn lên ngồi tạm dãy bàn đầu gần bảng hôm nay',
          effect: { morale: 5, reputation: 4, quality: 3 },
          result: 'Bạn ấy bước lên bàn đầu chép bài rõ ràng không bỏ sót chữ nào.'
        },
        {
          label: 'Chụp lại toàn bộ bảng phấn & slide gửi cho bạn xem thêm ở nhà',
          effect: { quality: 3, reputation: 3 },
          result: 'Bạn ấy rất cảm kích trước sự chu đáo của giáo viên.'
        }
      ]
    },
    {
      id: 'vinh_danh_hsg',
      title: 'Học sinh lớp vừa đạt giải HSG Thành phố',
      icon: 'trophy',
      cue: 'th55_hsg_award',
      speaker: 'Loa thông báo nhà trường',
      dialogue: 'Chúc mừng học sinh lớp 11A vừa xuất sắc giành giải Nhì kỳ thi Học sinh giỏi Toán cấp Thành phố!',
      text: 'Loa trường vừa đọc tên tuyên dương một thành viên của lớp ngay đầu tiết.',
      choices: [
        {
          label: 'Tổ chức tràng pháo tay tuyên dương rộn ràng trước khi vào bài',
          effect: { morale: 8, reputation: 6, quality: 3 },
          result: 'Cả lớp vỗ tay vang dội, niềm tự hào lan tỏa khắp phòng học!'
        },
        {
          label: 'Tặng bạn quyển sổ tay công thức nhỏ khích lệ cả lớp noi gương',
          effect: { money: -20000, morale: 8, reputation: 8, quality: 4 },
          result: 'Món quà nhỏ đầy ý nghĩa khiến cả lớp có thêm động lực học Toán.'
        }
      ]
    },
    {
      id: 'bao_ve_giao_phieu',
      title: 'Bác bảo vệ giao tập phiếu khảo sát của Sở',
      icon: 'paper',
      cue: 'th56_guard_survey',
      speaker: 'Bác bảo vệ',
      dialogue: 'Chào thầy/cô, văn phòng gửi lớp tập phiếu khảo sát chất lượng của Sở, nhờ thầy/cô phát giúp nhé!',
      text: 'Bác bảo vệ gõ cửa mang tập phiếu khảo sát dày đặt lên bàn đầu.',
      choices: [
        {
          label: 'Cảm ơn bác bảo vệ, đặt gọn lên bàn GV để cuối giờ phát',
          effect: { quality: 3, reputation: 2 },
          result: 'Tiết học Toán không bị cắt ngang, cuối giờ lớp vẫn điền đủ phiếu.'
        },
        {
          label: 'Dành 3 phút cho lớp điền nhanh đầu giờ rồi thu nộp ngay cho gọn',
          effect: { reputation: 5, energy: -3 },
          result: 'Văn phòng khen lớp nộp phiếu khảo sát nhanh và đủ nhất khối.'
        }
      ]
    },
    {
      id: 'y_te_nhac_lich_kham',
      title: 'Cô Y tế ghé nhắc lịch khám sức khỏe',
      icon: 'calendar',
      cue: 'th57_nurse_visit',
      speaker: 'Nhân viên Y tế trường',
      dialogue: 'Chào thầy/cô, sáng mai lớp 11A khám sức khỏe định kỳ lúc 8 giờ, nhờ lớp mang đủ sổ theo dõi nhé!',
      text: 'Cô Y tế mặc áo blouse trắng đứng ngoài cửa hành lang phổ biến nhanh lịch khám.',
      choices: [
        {
          label: 'Ghi ngay lịch khám lên góc phải bảng phấn cho cả lớp chép',
          effect: { reputation: 4, quality: 2 },
          outcomeCue: 'th57_board_note',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Các em ghi chú lịch khám sáng mai ở góc bảng vào vở nhé!',
          result: 'Cả lớp nhớ rõ lịch khám, hôm sau không ai quên mang sổ.'
        },
        {
          label: 'Giao lớp trưởng ghi lại và nhắn lên nhóm lớp cuối buổi',
          effect: { reputation: 3, morale: 2 },
          result: 'Lớp trưởng xử lý gọn gàng giúp tiết học tiếp tục liền mạch.'
        }
      ]
    },
    {
      id: 'loa_phat_thanh_truong',
      title: 'Loa phát thanh toàn trường thông báo thi đua',
      icon: 'soundOn',
      cue: 'th58_school_pa',
      speaker: 'Loa phát thanh nhà trường',
      dialogue: 'Thông báo từ Ban Thi đua: Các lớp thực hiện nghiêm túc nề nếp ra vào cổng và giữ gìn vệ sinh hành lang...',
      text: 'Loa treo góc tường phát thông báo chung của toàn trường kéo dài gần 3 phút.',
      choices: [
        {
          label: 'Tranh thủ viết sẵn đề bài & vẽ hình lên bảng trong lúc chờ loa tắt',
          effect: { energy: -3, quality: 5, reputation: 3 },
          outcomeCue: 'big_formula_board',
          outcomeSpeaker: 'Giáo viên',
          outcomeDialogue: 'Loa vừa dứt là đề bài trên bảng cũng đã sẵn sàng rồi nhé!',
          result: 'Tận dụng từng giây cực hiệu quả, tiết giảng mượt mà hẳn!'
        },
        {
          label: 'Cho cả lớp tự đọc trước mục 1 trong SGK trong lúc lắng nghe loa',
          effect: { quality: 3, morale: 2 },
          result: 'Học sinh nắm sẵn khái niệm mới nên vào bài tiếp thu rất nhanh.'
        }
      ]
    },
    {
      id: 'gui_quen_hop_com',
      title: 'Phụ huynh gửi quên hộp cơm ngoài cổng',
      icon: 'bag',
      cue: 'th59_lunchbox_door',
      speaker: 'Lớp phó',
      dialogue: 'Thầy/cô ơi mẹ bạn Huy gửi quên hộp cơm trưa ở phòng bảo vệ nhờ chuyển lên cửa lớp ạ!',
      text: 'Một chiếc túi đựng hộp cơm xinh xắn vừa được gửi tới ngay cửa hành lang.',
      choices: [
        {
          label: 'Nhờ lớp phó ra cửa nhận giúp đưa về bàn cho bạn',
          effect: { morale: 4, reputation: 3 },
          result: 'Bạn Huy cảm ơn rối rít, tiết học diễn ra êm đẹp.'
        },
        {
          label: 'Cho bạn tự ra nhận nhanh rồi nhắc rút kinh nghiệm chuẩn bị từ tối',
          effect: { reputation: 3, quality: 2 },
          result: 'Bạn ấy nhận đồ gọn gàng và hứa từ mai sẽ kiểm tra cặp kỹ hơn.'
        }
      ]
    },
    {
      id: 'tap_duot_bao_chay',
      title: 'Tập dượt kỹ năng báo cháy 5 phút',
      icon: 'warning',
      cue: 'th60_fire_drill',
      speaker: 'Loa hướng dẫn An toàn',
      dialogue: 'Hồi chuông diễn tập kỹ năng phòng cháy chữa cháy bắt đầu! Đề nghị các lớp xếp hàng di chuyển trật tự!',
      text: 'Đèn báo diễn tập ngoài hành lang nhấp nháy cam kèm hiệu lệnh ngắn.',
      choices: [
        {
          label: 'Hướng dẫn cả lớp xếp hàng ngay ngắn ra hành lang đúng quy trình',
          effect: { energy: -4, reputation: 6, morale: 3 },
          result: 'Lớp 11A được Ban tổ chức khen diễn tập nhanh gọn và trật tự nhất khối!'
        },
        {
          label: 'Ôn nhanh quy tắc thoát hiểm tại chỗ theo loa rồi tiếp tục bài giảng',
          effect: { quality: 3, reputation: 3 },
          result: 'Học sinh nắm vững kỹ năng an toàn mà vẫn kịp tiến độ tiết Toán.'
        }
      ]
    }
  ];

  // Sự kiện mốc đặc biệt
  const MILESTONE_EVENTS = {
    day10_dugio: {
      id: 'day10_dugio',
      title: 'MỐC DAY 10: TIẾT DỰ GIỜ THAO GIẢNG TOÁN!',
      icon: 'trophy',
      cue: 'bgh_inspect',
      speaker: 'Thầy Hiệu trưởng',
      dialogue: 'Chào cả lớp 11A! Hôm nay Ban Giám Hiệu cùng tổ Toán dự giờ tiết dạy của thầy/cô. Mời thầy/cô bắt đầu tiết học!',
      text: 'Ban Giám Hiệu và tổ Toán đã ngồi kín bàn dự giờ phía cuối lớp để đánh giá tiết dạy của bạn!',
      checkLessonPlan: true
    },
    day15_midterm: {
      id: 'day15_midterm',
      title: 'BÃO KIỂM TRA GIỮA KỲ TOÁN (Day 15–18)',
      icon: 'paper',
      cue: 'monitor_walk',
      speaker: 'Lớp trưởng',
      dialogue: 'Thưa thầy/cô! Em đã nhận đủ xấp giấy kiểm tra giữa kỳ từ phòng in sao cho cả lớp rồi ạ!',
      text: 'Tuần cao điểm kiểm tra giữa kỳ đã tới! Lượng bài kiểm tra Toán tồn trên bàn làm việc sẽ tăng gấp đôi.',
      choices: [
        {
          label: 'Hệ thống kỹ dạng bài trọng tâm giúp lớp làm bài chắc tay',
          effect: { energy: -10, quality: 5, reputation: 3 },
          result: 'Học sinh tự tin bước vào bài thi giữa kỳ! (Phát sinh thêm bài kiểm tra cần chấm)'
        },
        {
          label: 'Giữ nhịp nhẹ nhàng tránh học sinh quá căng thẳng',
          effect: { energy: -4, morale: 4, quality: 2 },
          result: 'Tâm lý lớp ổn định hẳn. Chuẩn bị tinh thần cho chồng bài dày nhé!'
        }
      ]
    },
    day29_sprint: {
      id: 'day29_sprint',
      title: 'NƯỚC RÚT TRƯỚC NGÀY THI HỌC KỲ TOÁN',
      icon: 'math',
      cue: 'monitor_walk',
      speaker: 'Lớp trưởng',
      dialogue: 'Ngày mai là thi Học kỳ rồi thầy/cô ơi! Cả lớp đang hồi hộp lắm, thầy/cô chốt giúp tụi em phần trọng tâm nhé!',
      text: 'Ngày mai là kỳ Thi Học Kỳ (Day 30)! Hôm nay là buổi cuối cùng để chốt toàn bộ kỹ năng giải đề.',
      choices: [
        {
          label: 'Tổng ôn thần tốc toàn bộ dạng bài trọng tâm',
          effect: { energy: -12, quality: 6, reputation: 3 },
          result: 'Học sinh ghi chép cẩn thận, sẵn sàng chinh phục đề thi ngày mai!'
        },
        {
          label: 'Củng cố tâm lý & giải đáp lỗi hay mất điểm oan',
          effect: { energy: -6, morale: 6, quality: 4 },
          result: 'Cả lớp tự tin, thoải mái bước vào ngày thi quan trọng!'
        }
      ]
    }
  };

  // NGÂN HÀNG BÀI CHẤM MÔN TOÁN (100% MÃ LATEX CHUẨN KATEX, KHÔNG GỢI Ý ĐÚNG/SAI)
  const GRADING_BANK = [
    { prefix: 'Giải phương trình:', qTex: '2x + 4 = 12', rightTex: 'x = 4', wrongTex: ['x = 6', 'x = 3', 'x = 8'] },
    { prefix: 'Giải phương trình:', qTex: '3x - 9 = 0', rightTex: 'x = 3', wrongTex: ['x = -3', 'x = 9', 'x = 6'] },
    { prefix: 'Tính giá trị:', qTex: '\\sqrt{81}', rightTex: '9', wrongTex: ['8', '7', '18'] },
    { prefix: 'Tính giá trị:', qTex: '\\sqrt{64} + 2', rightTex: '10', wrongTex: ['8', '12', '6'] },
    { prefix: 'Tính giá trị:', qTex: '\\frac{18}{3} + 4', rightTex: '10', wrongTex: ['9', '12', '8'] },
    { prefix: 'Tính đạo hàm:', qTex: '(x^2)^{\\prime}', rightTex: '2x', wrongTex: ['x', 'x^2', '2'] },
    { prefix: 'Tính đạo hàm:', qTex: '(5x)^{\\prime}', rightTex: '5', wrongTex: ['5x', '0', '1'] },
    { prefix: 'Tính đạo hàm:', qTex: '(7)^{\\prime}', rightTex: '0', wrongTex: ['7', '1', '7x'] },
    { prefix: 'Tính đạo hàm:', qTex: '(x^3)^{\\prime}', rightTex: '3x^2', wrongTex: ['x^2', '3x', '2x^3'] },
    { prefix: 'Tính giá trị:', qTex: '3^2 + 4^2', rightTex: '25', wrongTex: ['14', '24', '49'] },
    { prefix: 'Tính giá trị:', qTex: '2^3 + 2', rightTex: '10', wrongTex: ['8', '12', '6'] },
    { prefix: 'Tính giá trị:', qTex: '\\sin 90^\\circ', rightTex: '1', wrongTex: ['0', '-1', '\\frac{1}{2}'] },
    { prefix: 'Tính giá trị:', qTex: '\\cos 0^\\circ', rightTex: '1', wrongTex: ['0', '-1', '\\frac{1}{2}'] },
    { prefix: 'Tính giá trị:', qTex: '\\tan 45^\\circ', rightTex: '1', wrongTex: ['0', '2', '\\frac{1}{2}'] },
    { prefix: 'Tính logarit:', qTex: '\\log_2 8', rightTex: '3', wrongTex: ['4', '2', '6'] },
    { prefix: 'Tính logarit:', qTex: '\\log_{10} 100', rightTex: '2', wrongTex: ['10', '1', '3'] },
    { prefix: 'Giải phương trình:', qTex: '5x = 35', rightTex: 'x = 7', wrongTex: ['x = 6', 'x = 8', 'x = 5'] },
    { prefix: 'Tìm nghiệm dương:', qTex: 'x^2 = 25 \\;(x > 0)', rightTex: 'x = 5', wrongTex: ['x = 12{,}5', 'x = 25', 'x = 6'] },
    { prefix: 'Tính tích phân:', qTex: '\\int_0^2 2x\\,dx', rightTex: '4', wrongTex: ['2', '8', '6'] },
    { prefix: 'Tính nhanh:', qTex: '\\frac{1}{2} + \\frac{1}{2}', rightTex: '1', wrongTex: ['\\frac{2}{4}', '2', '\\frac{1}{4}'] },
    { prefix: 'Tính giá trị:', qTex: '(-3) \\times (-4)', rightTex: '12', wrongTex: ['-12', '-7', '7'] },
    { prefix: 'Giải phương trình:', qTex: 'x + 9 = 16', rightTex: 'x = 7', wrongTex: ['x = 6', 'x = 8', 'x = 25'] }
  ];

  const STUDENT_NAMES = [
    'Nguyễn Minh Anh', 'Trần Quốc Bảo', 'Lê Ngọc Hân', 'Phạm Gia Huy',
    'Hoàng Thảo Vy', 'Vũ Đức Mạnh', 'Đặng Khánh Linh', 'Bùi Tuấn Kiệt',
    'Đỗ Phương Thảo', 'Ngô Hải Đăng', 'Dương Quỳnh Như', 'Lý Hoàng Nam',
    'Trịnh Gia Khánh', 'Phan Bảo Ngọc', 'Huỳnh Nhật Minh', 'Mai Thanh Trúc'
  ];

  // BỘ 12 THẺ HOẠT ĐỘNG GIÁO ÁN TOÁN PHONG PHÚ (Mỗi ngày rút bộ riêng theo chủ đề!)
  const LESSON_CARDS = [
    { id: 'formula_quiz', phase: 0, icon: 'quiz', title: 'Đố nhanh công thức', tag: 'Khởi động • 0-10p' },
    { id: 'real_problem', phase: 0, icon: 'math', title: 'Bài toán thực tế', tag: 'Khởi động • 0-10p' },
    { id: 'fix_old_err', phase: 0, icon: 'warning', title: 'Soi lỗi sai bài cũ', tag: 'Khởi động • 0-10p' },
    { id: 'puzzle_math', phase: 0, icon: 'sparkle', title: 'Lật mảnh ghép Toán', tag: 'Khởi động • 0-10p' },

    { id: 'theorem', phase: 1, icon: 'book', title: 'Chứng minh định lý', tag: 'Trọng tâm • 10-30p' },
    { id: 'graph_3d', phase: 1, icon: 'graph', title: 'Vẽ đồ thị & Khối hình học', tag: 'Trọng tâm • 10-30p' },
    { id: 'variation_tbl', phase: 1, icon: 'lesson', title: 'Lập bảng biến thiên', tag: 'Trọng tâm • 10-30p' },
    { id: 'step_examples', phase: 1, icon: 'chalkboard', title: 'Ví dụ phân bậc thang', tag: 'Trọng tâm • 10-30p' },

    { id: 'board_solve', phase: 2, icon: 'group', title: 'Nhóm lên bảng giải', tag: 'Củng cố • 30-45p' },
    { id: 'casio_drill', phase: 2, icon: 'ruler', title: 'Bấm máy Casio nhanh', tag: 'Củng cố • 30-45p' },
    { id: 'mini_test_5', phase: 2, icon: 'paper', title: 'Phiếu 5 câu trắc nghiệm', tag: 'Củng cố • 30-45p' },
    { id: 'vdc_challenge', phase: 2, icon: 'trophy', title: 'Thử thách vận dụng cao', tag: 'Củng cố • 30-45p' }
  ];

  // 9 CHỦ ĐỀ BÀI DẠY TOÁN — TRÌNH BÀY TÌNH HÌNH LỚP BẰNG LỜI (KHÔNG CÓ GỢI Ý SẴN!)
  const CLASS_FORECASTS = [
    {
      id: 'geometry_3d',
      topic: 'Bài: Thể tích khối chóp & Hình lăng trụ',
      chapter: 'Hình học không gian',
      narrative: 'Đa số học sinh lớp này có học lực trung bình khá, nhưng cứ đụng Hình không gian là không tưởng tượng nổi góc và đường cao. Các em chỉ nắm được bài khi thấy vật thể ngoài đời thực và tự tay cùng tổ lên bảng vẽ lại; bài về nhà nên chia 2 mức để nhóm khá vẫn có câu làm thêm.',
      bestHw: 'diff',
      best: ['real_problem', 'graph_3d', 'board_solve'],
      deck: ['real_problem', 'formula_quiz', 'graph_3d', 'theorem', 'board_solve', 'casio_drill']
    },
    {
      id: 'cubic_graph',
      topic: 'Bài: Khảo sát & Vẽ đồ thị hàm bậc 3',
      chapter: 'Giải tích — Ứng dụng đạo hàm',
      narrative: 'Lớp này học lực hơi yếu, bài kiểm tra trước rất nhiều em sai ngớ ngẩn ngay bước xét dấu đạo hàm. Buổi tới cần bình tĩnh sửa lỗi bài cũ, dạy kỹ cách lập bảng biến thiên từng bước rõ ràng, chốt bằng phiếu trắc nghiệm ngắn và chỉ giao bài tập nền tảng nhẹ nhàng cho các em đỡ nản.',
      bestHw: 'basic',
      best: ['fix_old_err', 'variation_tbl', 'mini_test_5'],
      deck: ['fix_old_err', 'puzzle_math', 'variation_tbl', 'step_examples', 'mini_test_5', 'vdc_challenge']
    },
    {
      id: 'exp_log',
      topic: 'Bài: Phương trình Mũ & Logarit',
      chapter: 'Đại số & Giải tích',
      narrative: 'Đây là lớp yếu mất gốc công thức biến đổi lũy thừa và logarit. Đầu tiết phải rà thuộc công thức trước, sau đó đi thật chậm qua từng ví dụ từ dễ lên trung bình rồi hướng dẫn bấm máy Casio kiểm tra nghiệm; bài về nhà chỉ cần mức cơ bản cho cả lớp làm được.',
      bestHw: 'basic',
      best: ['formula_quiz', 'step_examples', 'casio_drill'],
      deck: ['formula_quiz', 'real_problem', 'step_examples', 'theorem', 'casio_drill', 'board_solve']
    },
    {
      id: 'integral_area',
      topic: 'Bài: Tích phân & Diện tích hình phẳng',
      chapter: 'Nguyên hàm — Tích phân',
      narrative: 'Ngày mai dạy đúng tiết 5 buổi sáng, lớp học lực trung bình nhưng rất dễ buồn ngủ sau giờ Thể dục. Mở bài cần một trò chơi kéo không khí dậy, trực quan hóa miền diện tích trên đồ thị rồi cho bấm máy tính nhanh; bài về nhà giữ ở mức vừa sức cơ bản.',
      bestHw: 'basic',
      best: ['puzzle_math', 'graph_3d', 'casio_drill'],
      deck: ['puzzle_math', 'fix_old_err', 'graph_3d', 'variation_tbl', 'casio_drill', 'mini_test_5']
    },
    {
      id: 'probability',
      topic: 'Bài: Xác suất cổ điển & Quy tắc đếm',
      chapter: 'Tổ hợp — Xác suất',
      narrative: 'Lớp rất năng động, nhiều em tư duy tốt và hay hỏi Toán học dùng làm gì ngoài đời. Tiết này thích hợp bắt đầu từ tình huống thực tế, phân tích các ví dụ tăng dần độ khó rồi cho các tổ thi nhau lên bảng trình bày; giao bài về nhà có phân bậc cho nhóm giỏi.',
      bestHw: 'diff',
      best: ['real_problem', 'step_examples', 'board_solve'],
      deck: ['real_problem', 'puzzle_math', 'step_examples', 'theorem', 'board_solve', 'vdc_challenge']
    },
    {
      id: 'asymptotes',
      topic: 'Bài: Đường tiệm cận của đồ thị hàm số',
      chapter: 'Giải tích',
      narrative: 'Đây là lớp chọn học lực rất tốt, đa số học sinh đã vững nền và đặt mục tiêu 9+ Toán. Không cần giảng quá chậm mà nên kiểm tra nhanh công thức giới hạn, lập bảng biến thiên rồi tung ngay thử thách vận dụng cao cuối giờ kèm bài tập phân hóa nâng cao.',
      bestHw: 'diff',
      best: ['formula_quiz', 'variation_tbl', 'vdc_challenge'],
      deck: ['formula_quiz', 'fix_old_err', 'variation_tbl', 'graph_3d', 'vdc_challenge', 'mini_test_5']
    },
    {
      id: 'space_dist',
      topic: 'Bài: Khoảng cách từ điểm đến mặt phẳng',
      chapter: 'Hình học không gian',
      narrative: 'Lớp đang bị hổng kiến thức quan hệ vuông góc từ tuần trước, nhiều bạn làm bài chứng minh cứ bị thiếu điều kiện. Cần chỉ rõ chỗ sai cũ, chứng minh lại định lý gốc cho chắc rồi chốt bằng 5 câu trắc nghiệm cơ bản; bài về nhà giao mức cơ bản để củng cố nền.',
      bestHw: 'basic',
      best: ['fix_old_err', 'theorem', 'mini_test_5'],
      deck: ['fix_old_err', 'formula_quiz', 'theorem', 'graph_3d', 'mini_test_5', 'board_solve']
    },
    {
      id: 'newton_binom',
      topic: 'Bài: Nhị thức Newton & Tìm hệ số',
      chapter: 'Đại số tổ hợp',
      narrative: 'Tuần này lớp sắp có bài kiểm tra nhanh nên cần rèn tốc độ và độ chắc chắn. Nên ôn ngay công thức tổ hợp đầu giờ, luyện dần ví dụ từ dễ đến khó rồi bấm giờ làm phiếu trắc nghiệm; học lực lớp khá đều nên giao bài tập phân hóa 2 mức.',
      bestHw: 'diff',
      best: ['formula_quiz', 'step_examples', 'mini_test_5'],
      deck: ['formula_quiz', 'real_problem', 'step_examples', 'variation_tbl', 'mini_test_5', 'casio_drill']
    },
    {
      id: 'inspect',
      topic: 'Chuyên đề Dự giờ: Ứng dụng Đạo hàm tối ưu thực tế',
      chapter: 'Tiết Thao giảng Ban Giám Hiệu',
      narrative: 'Ban Giám Hiệu sẽ dự giờ và đánh giá cao phương pháp dạy học tích cực: gắn kiến thức Toán vào bài toán thực tế, minh họa trực quan trên đồ thị, tạo cơ hội cho học sinh hoạt động nhóm trên bảng và có giao bài tập phân hóa theo năng lực.',
      bestHw: 'diff',
      best: ['real_problem', 'graph_3d', 'board_solve'],
      deck: ['real_problem', 'formula_quiz', 'graph_3d', 'theorem', 'board_solve', 'casio_drill']
    }
  ];

  // DANH SÁCH VI PHẠM TIẾT SINH HOẠT LỚP THỨ 6 (Lớp trưởng lên đọc từng bạn!)
  const FRIDAY_VIOLATIONS = [
    { student: 'Trần Quốc Bảo', issue: 'Đi học trễ 2 buổi sáng trong tuần & quên đeo thẻ học sinh.' },
    { student: 'Phạm Gia Huy', issue: 'Chưa hoàn thành bài tập Toán về nhà 2 tiết liên tiếp.' },
    { student: 'Bùi Tuấn Kiệt', issue: 'Nói chuyện riêng nhiều trong giờ Toán, bị sao đỏ trừ điểm thi đua lớp.' },
    { student: 'Vũ Đức Mạnh', issue: 'Lén bấm điện thoại dưới ngăn bàn trong giờ học.' },
    { student: 'Ngô Hải Đăng', issue: 'Quên trực nhật lau bảng sáng Thứ 4 làm ảnh hưởng đầu tiết.' },
    { student: 'Lý Hoàng Nam', issue: 'Gục ngủ trong tiết học và chưa chép đủ bài giảng vào vở.' },
    { student: 'Đỗ Phương Thảo', issue: 'Ăn quà vặt dưới ngăn bàn làm rơi vụn bánh xuống sàn lớp.' }
  ];

  // MINI-GAME 4: 50 TÌNH HUỐNG KÈM CẶP TRONG LỚP DẠY THÊM (18:00–21:00)
  const TUTORING_SCENARIOS = [
    {
      id: 'tut_01',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'sleep',
      tag: 'Mất kiên nhẫn',
      situation: 'Gia Huy nhìn bài Hình học không gian 5 phút không ra hướng kẻ đường phụ, bắt đầu gõ bút chán nản định bỏ cuộc.',
      choices: [
        { label: 'Gấp tờ giấy nháp tạo mô hình hình chóp cho em tự nhìn ra góc', gain: 27, bonus: 10000, fb: 'Gia Huy vỡ òa "À em thấy rồi!" — tự giải tiếp ngon ơ!' },
        { label: 'Gợi mở từng bước nhỏ rồi khen ngay khi em vẽ đúng nét đầu', gain: 21, bonus: 6000, fb: 'Em lấy lại tự tin và hoàn thành bài rất chắc chắn.' },
        { label: 'Giải mẫu luôn cả bài trên bảng cho nhanh kịp tiến độ', gain: 8, bonus: 3000, fb: 'Em chép lại gọn gàng nhưng vẫn chưa tự tư duy được nhiều.' }
      ]
    },
    {
      id: 'tut_02',
      stuIdx: 0,
      student: 'Minh Anh',
      anim: 'talk',
      tag: 'Xong sớm & nói chuyện',
      situation: 'Minh Anh làm xong hết phiếu bài tập trước 15 phút nên quay sang trêu Thảo Vy bên cạnh làm bạn mất tập trung.',
      choices: [
        { label: 'Giao ngay 2 câu vận dụng cao 9+ thử thách khả năng của em', gain: 26, bonus: 10000, fb: 'Minh Anh mê mẩn câu khó, cả bàn lại im phăng phắc làm bài!' },
        { label: 'Nhờ Minh Anh đóng vai "trợ giảng nhỏ" hướng dẫn lại Thảo Vy', gain: 22, bonus: 6000, fb: 'Cả hai bạn cùng hiểu bài sâu hơn mà không khí cực vui!' },
        { label: 'Nhắc em ngồi im úp mặt chờ các bạn làm xong', gain: 6, bonus: 3000, fb: 'Hết ồn nhưng Minh Anh hơi chán vì phải ngồi không.' }
      ]
    },
    {
      id: 'tut_03',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'speak',
      tag: 'Quên dụng cụ',
      situation: 'Đức Mạnh lục tung cặp rồi mặt tái mét: "Thầy/cô ơi em để quên máy tính Casio trên lớp chiều nay rồi!"',
      choices: [
        { label: 'Cho mượn máy dự phòng & chỉ thêm mẹo nhẩm nhanh không cần máy', gain: 26, bonus: 10000, fb: 'Đức Mạnh mừng rơn, vừa giải được bài vừa học thêm mẹo tính nhẩm!' },
        { label: 'Sắp xếp em ngồi sát lại dùng chung máy với bạn kế bên', gain: 19, bonus: 6000, fb: 'Hai bạn chia sẻ máy nhịp nhàng, buổi học không bị gián đoạn.' },
        { label: 'Bảo em hôm nay chỉ chép lời giải mẫu, về nhà tự bấm lại', gain: 7, bonus: 3000, fb: 'Em hơi hụt hẫng vì không được tự tay bấm kiểm tra đáp án.' }
      ]
    },
    {
      id: 'tut_04',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'sleep',
      tag: 'Mệt mỏi ca tối',
      situation: 'Khánh Linh ngáp dài gục nhẹ lên tay: "Hôm nay em học chính khóa xong chạy thẳng tới đây, mắt cứ díu lại..."',
      choices: [
        { label: 'Cho cả nhóm giải lao 3 phút, uống nước ấm & đố vui khởi động', gain: 25, bonus: 10000, fb: 'Cả nhóm tỉnh táo rần rần, nửa cuối buổi tập trung gấp đôi!' },
        { label: 'Đổi sang bài toán thực tế sinh động gọi em cùng tương tác', gain: 20, bonus: 6000, fb: 'Khánh Linh hào hứng hẳn lên khi bài học đỡ khô khan.' },
        { label: 'Nhắc em cố chịu thêm chút nữa rồi ghi chép đủ bài', gain: 8, bonus: 3000, fb: 'Em vẫn cố ngồi thẳng nhưng tiếp thu hơi chậm.' }
      ]
    },
    {
      id: 'tut_05',
      stuIdx: 2,
      student: 'Thảo Vy',
      anim: 'speak',
      tag: 'Hổng kiến thức gốc',
      situation: 'Khi làm bài logarit, Thảo Vy lúng túng hỏi nhỏ vì em quên sạch quy tắc lũy thừa từ chương trước.',
      choices: [
        { label: 'Viết nhanh 1 tấm thẻ tóm tắt 5 công thức lõi dán góc vở cho em', gain: 27, bonus: 10000, fb: 'Thảo Vy nhìn thẻ công thức làm đúng liền 4 câu liên tiếp!' },
        { label: 'Cho em làm lại 2 ví dụ nền siêu cơ bản trước khi vào đề chính', gain: 21, bonus: 6000, fb: 'Lấp đúng lỗ hổng giúp em bắt kịp tốc độ cả nhóm.' },
        { label: 'Bảo em tự mở sách giáo khoa đọc lại để khỏi mất giờ nhóm', gain: 6, bonus: 3000, fb: 'Em loay hoay đọc mãi vẫn hơi rối.' }
      ]
    },
    {
      id: 'tut_06',
      stuIdx: 0,
      student: 'Phụ huynh ghé cửa',
      anim: 'talk',
      tag: 'Phụ huynh kiểm tra',
      situation: 'Mẹ của Gia Huy đứng ngoài cửa kính ghé vào hỏi nhỏ: "Thầy/cô ơi tuần này cháu học có tiến bộ hơn không?"',
      choices: [
        { label: 'Cho xem ngay bài em vừa tự giải đúng & khen điểm tiến bộ cụ thể', gain: 26, bonus: 10000, fb: 'Phụ huynh vui ra mặt, gửi thêm lời cảm ơn và giới thiệu thêm bạn!' },
        { label: 'Nhắn nhanh cuối buổi nán lại 5 phút mình trao đổi chi tiết', gain: 20, bonus: 6000, fb: 'Vừa giữ trọn mạch học của nhóm vừa rất chuyên nghiệp.' },
        { label: 'Gật đầu nói ngắn gọn "Cháu học ổn lắm chị yên tâm"', gain: 10, bonus: 3000, fb: 'Phụ huynh gật đầu rời đi, buổi học tiếp tục bình thường.' }
      ]
    },
    {
      id: 'tut_07',
      stuIdx: 2,
      student: 'Cả nhóm 5 bạn',
      anim: 'talk',
      tag: 'Tranh luận 2 cách giải',
      situation: 'Hai bạn giải cùng một bài cực trị theo 2 cách khác nhau rồi tranh luận sôi nổi xem cách nào mới nhanh khi thi.',
      choices: [
        { label: 'Mời cả 2 trình bày song song rồi cùng nhóm so sánh ưu/nhược điểm', gain: 28, bonus: 10000, fb: 'Tiết học bùng nổ tư duy! Cả nhóm nhớ cả 2 tuyệt chiêu giải nhanh!' },
        { label: 'Chốt ngay cách ngắn nhất phù hợp thi trắc nghiệm để tiết kiệm giờ', gain: 19, bonus: 6000, fb: 'Cả nhóm thống nhất nhanh và chuyển sang câu kế tiếp.' },
        { label: 'Bảo cách nào ra đúng kết quả cũng được, khỏi bàn thêm', gain: 9, bonus: 3000, fb: 'Nhóm hơi tiếc vì chưa biết cách nào tối ưu hơn.' }
      ]
    },
    {
      id: 'tut_08',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'speak',
      tag: 'Xin về sớm',
      situation: 'Còn 20 phút nữa hết ca thì Đức Mạnh giơ tay xin về sớm đi sinh nhật bạn thân.',
      choices: [
        { label: 'Thỏa thuận: làm xong đúng 3 câu trọng tâm là được về kèm phiếu về nhà', gain: 25, bonus: 10000, fb: 'Đức Mạnh tăng tốc giải chuẩn xác cả 3 câu trong 10 phút!' },
        { label: 'Gọi xác nhận nhanh với phụ huynh trước khi đồng ý cho em về', gain: 21, bonus: 6000, fb: 'Phụ huynh đánh giá cực cao sự cẩn thận và trách nhiệm của bạn!' },
        { label: 'Cho em về luôn không kiểm tra lại bài hôm nay', gain: 5, bonus: 3000, fb: 'Em chạy vội về mà chưa kịp chốt kiến thức trọng tâm.' }
      ]
    },
    {
      id: 'tut_09',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'speak',
      tag: 'Lạm dụng bấm Casio',
      situation: 'Gia Huy bấm máy tính Casio ra đáp án câu hàm số nhưng khi hỏi vì sao lại chọn cực đại đó thì em lắc đầu không hiểu bản chất.',
      choices: [
        { label: 'Cho 1 câu chứa tham số m không bấm máy được để em thấy giá trị của tư duy', gain: 27, bonus: 10000, fb: 'Gia Huy tâm phục khẩu phục, bắt đầu học kỹ bản chất đạo hàm!' },
        { label: 'Hướng dẫn kết hợp: giải tay khung chính rồi dùng Casio kiểm tra lại', gain: 21, bonus: 6000, fb: 'Em hiểu cách dùng máy tính thông minh thay vì bấm mò.' },
        { label: 'Kệ em miễn khoanh đúng đáp án trắc nghiệm là được', gain: 7, bonus: 3000, fb: 'Sang câu đổi dạng một chút là Gia Huy lại lúng túng.' }
      ]
    },
    {
      id: 'tut_10',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'speak',
      tag: 'Chưa kịp ăn tối',
      situation: 'Bụng Khánh Linh kêu nhẹ vì tan học chiều chạy thẳng qua lớp thêm chưa kịp ăn tối, mặt em hơi tái.',
      choices: [
        { label: 'Đưa hộp sữa và gói bánh quy dự phòng cho em ăn nhanh 3 phút lấy sức', gain: 27, bonus: 10000, fb: 'Khánh Linh cảm động rối rít cảm ơn, tỉnh táo làm bài cực hăng!' },
        { label: 'Cho em ăn nhanh chiếc bánh mì mang theo trong cặp rồi học tiếp', gain: 20, bonus: 6000, fb: 'Em đỡ đói hẳn và theo kịp tốc độ của cả nhóm.' },
        { label: 'Bảo em ráng học hết ca rồi về nhà ăn một thể', gain: 6, bonus: 3000, fb: 'Khánh Linh đói lả nên làm nhầm liên tiếp mấy phép tính đơn giản.' }
      ]
    },
    {
      id: 'tut_11',
      stuIdx: 2,
      student: 'Thảo Vy',
      anim: 'sleep',
      tag: 'Quên điều kiện xác định',
      situation: 'Thảo Vy giải phương trình logarit ra nghiệm rất đẹp nhưng lại quên đặt điều kiện xác định nên dính ngay nghiệm ngoại lai.',
      choices: [
        { label: 'Dùng bút dạ quang khoanh đỏ dòng "BƯỚC 0: ĐKXĐ" đầu trang vở làm khẩu quyết', gain: 26, bonus: 10000, fb: 'Thảo Vy cười ồ nhớ mãi, 5 câu sau câu nào cũng đặt điều kiện đầu tiên!' },
        { label: 'Cho em tự thử thế nghiệm ngược lại đề gốc để thấy máy báo lỗi Math ERROR', gain: 22, bonus: 6000, fb: 'Tự thấy lỗi sai trực quan giúp em rút kinh nghiệm rất sâu.' },
        { label: 'Gạch thẳng đáp án rồi viết lại lời giải đúng giúp em', gain: 8, bonus: 3000, fb: 'Em chép lại nhưng vẫn chưa tạo phản xạ kiểm tra điều kiện.' }
      ]
    },
    {
      id: 'tut_12',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'talk',
      tag: 'Tin nhắn điện thoại rung',
      situation: 'Điện thoại trong túi Đức Mạnh rung liên tục vì nhóm lớp đang bàn chuyện đi chơi cuối tuần, em cứ liếc nhìn mãi.',
      choices: [
        { label: 'Đặt hộp "Gửi điện thoại 90 phút" giữa bàn, cả nhóm cùng bật chế độ im lặng', gain: 27, bonus: 10000, fb: 'Cả 5 bạn tự giác đặt máy vào hộp vui vẻ, năng suất tăng vọt!' },
        { label: 'Nhắc nhẹ Đức Mạnh bật chế độ máy bay để dành 1 tiếng tập trung trọn vẹn', gain: 20, bonus: 6000, fb: 'Em cười ngại bật chế độ im lặng và quay lại giải đề.' },
        { label: 'Thu điện thoại cất tủ với thái độ căng thẳng', gain: 8, bonus: 3000, fb: 'Không khí bàn học hơi chùng xuống một lúc.' }
      ]
    },
    {
      id: 'tut_13',
      stuIdx: 0,
      student: 'Minh Anh',
      anim: 'speak',
      tag: 'Xin chụp ảnh bảng',
      situation: 'Minh Anh giơ điện thoại định chụp bảng trắng thay vì chép lời giải: "Chụp về nhà em xem cho nhanh thầy/cô ơi!"',
      choices: [
        { label: 'Cho chụp phần hình vẽ phức tạp nhưng bắt chép tay 3 bước tư duy cốt lõi', gain: 26, bonus: 10000, fb: 'Vừa tiết kiệm thời gian vừa đảm bảo Minh Anh thực sự nhớ phương pháp!' },
        { label: 'Giải thích rằng ảnh chụp ít khi mở lại, hướng dẫn cách ghi chú nhanh bằng sơ đồ', gain: 21, bonus: 6000, fb: 'Minh Anh gật gù cất máy và chép ý chính rất gọn.' },
        { label: 'Đồng ý cho cả nhóm chụp hết khỏi cần viết vở', gain: 7, bonus: 3000, fb: 'Buổi sau hỏi lại thì mấy bạn quên sạch vì chưa từng mở ảnh ra xem.' }
      ]
    },
    {
      id: 'tut_14',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'talk',
      tag: 'Mang đề trên trường tới hỏi',
      situation: 'Gia Huy rút từ cặp tờ đề kiểm tra thử trên lớp vừa làm chiều nay nhờ bạn chữa gấp câu Oxyz khó nhất.',
      choices: [
        { label: 'Dành 5 phút biến câu đó thành bài mẫu chung cho cả 5 bạn cùng học mẹo giải', gain: 27, bonus: 10000, fb: 'Cả nhóm thích mê vì được cọ xát đề thi thật ngay trên lớp!' },
        { label: 'Hẹn Gia Huy nán lại 5 phút cuối ca để hướng dẫn riêng không cắt mạch chung', gain: 21, bonus: 6000, fb: 'Kế hoạch buổi học vẫn chuẩn mà Gia Huy vẫn được giải đáp tận tình.' },
        { label: 'Bảo em cất đi hôm nay chỉ học theo giáo trình đã in sẵn', gain: 8, bonus: 3000, fb: 'Gia Huy hơi cụt hứng vì đang rất muốn biết chỗ sai của mình.' }
      ]
    },
    {
      id: 'tut_15',
      stuIdx: 2,
      student: 'Thảo Vy',
      anim: 'sleep',
      tag: 'Sợ điểm thi giữa kỳ',
      situation: 'Thảo Vy rơm rớm lo lắng: "Tuần sau thi giữa kỳ rồi mà em thấy dạng nào cũng nhớ mang máng, sợ dưới 7 điểm lắm..."',
      choices: [
        { label: 'Vẽ ngay lộ trình 3 ngày ôn tủ chắc điểm 7+ với đúng 5 dạng hay ra nhất', gain: 28, bonus: 10000, fb: 'Thảo Vy thở phào nhẹ nhõm, ánh mắt sáng rực tự tin hẳn lên!' },
        { label: 'Cho em tự giải ngay 3 câu cơ bản để chứng minh em đã nắm chắc hơn mình tưởng', gain: 22, bonus: 6000, fb: 'Làm đúng cả 3 câu khiến Thảo Vy bớt áp lực đi rất nhiều.' },
        { label: 'Động viên qua loa "Cứ bình tĩnh rồi thi sẽ ổn thôi"', gain: 8, bonus: 3000, fb: 'Em vẫn còn hơi bồn chồn vì chưa biết nên bắt đầu ôn từ đâu.' }
      ]
    },
    {
      id: 'tut_16',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'speak',
      tag: 'Nhầm vở môn khác',
      situation: 'Đức Mạnh mở cặp lấy vở thì tá hỏa phát hiện cầm nhầm quyển vở Hóa học thay vì vở Toán thêm.',
      choices: [
        { label: 'Phát 2 tờ giấy kẹp file riêng rồi dặn về nhà ghim thẳng vào vở Toán', gain: 25, bonus: 10000, fb: 'Bài ghi sạch sẽ gọn gàng, không mất tờ nào!' },
        { label: 'Cho em ghi tạm mặt sau quyển vở nháp rồi chụp lại lưu bài', gain: 19, bonus: 6000, fb: 'Giải quyết nhanh gọn, buổi học tiếp tục suôn sẻ.' },
        { label: 'Bảo em ngồi nghe chay không cần ghi chép hôm nay', gain: 6, bonus: 3000, fb: 'Đức Mạnh không ghi chép nên cuối buổi quên mất công thức.' }
      ]
    },
    {
      id: 'tut_17',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'talk',
      tag: 'Đến trễ vì kẹt xe',
      situation: 'Khánh Linh chạy vào phòng thở hổn hển muộn 15 phút vì đoạn đường trước cổng bị kẹt xe giờ tan tầm.',
      choices: [
        { label: 'Cho em uống ngụm nước, đưa tờ tóm tắt nhanh 3 dòng đầu giờ để bắt nhịp ngay', gain: 26, bonus: 10000, fb: 'Chỉ mất 2 phút Khánh Linh đã theo sát phần giảng của cả nhóm!' },
        { label: 'Xếp em ngồi cạnh Minh Anh để vừa nghe giảng vừa xem qua phần đầu vở bạn', gain: 20, bonus: 6000, fb: 'Hai bạn phối hợp nhịp nhàng, không làm chậm tiến độ chung.' },
        { label: 'Giảng lại toàn bộ từ đầu khiến 4 bạn kia phải ngồi chờ', gain: 8, bonus: 3000, fb: 'Khánh Linh hiểu bài nhưng cả nhóm hơi sốt ruột vì bị lặp lại.' }
      ]
    },
    {
      id: 'tut_18',
      stuIdx: 0,
      student: 'Cả nhóm 5 bạn',
      anim: 'talk',
      tag: 'Mưa lớn ngoài trời',
      situation: 'Ngoài trời bất ngờ đổ mưa rào trắng xóa kèm sấm chớp làm cả nhóm nhấp nhổm lo ướt đường về.',
      choices: [
        { label: 'Chủ động nhắn nhóm Zalo phụ huynh báo lớp an toàn, đón trễ 10 phút khi ngớt mưa', gain: 27, bonus: 10000, fb: 'Phụ huynh thả tim rần rần, 5 bạn yên tâm tập trung học tiếp!' },
        { label: 'Đóng kín cửa sổ giảm tiếng mưa rồi mở thêm đèn bàn ấm áp cho dễ tập trung', gain: 21, bonus: 6000, fb: 'Không gian ấm cúng hẳn lên, cả bàn lại cắm cúi giải bài.' },
        { label: 'Cho tan học sớm luôn giữa cơn mưa to', gain: 7, bonus: 3000, fb: 'Mấy bạn chưa kịp hoàn thành phiếu luyện tập hôm nay.' }
      ]
    },
    {
      id: 'tut_19',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'speak',
      tag: 'Quên hằng số +C',
      situation: 'Làm 6 câu tìm nguyên hàm, Gia Huy tính đúng hết nhưng câu nào cũng quên viết "+ C" khiến đáp án thiếu chuẩn xác.',
      choices: [
        { label: 'Đặt luật vui: quên "+ C" một lần thì phải đọc to định nghĩa nguyên hàm cho cả nhóm', gain: 26, bonus: 10000, fb: 'Cả bàn cười vang, từ câu thứ 7 Gia Huy viết "+ C" to rõ không sót câu nào!' },
        { label: 'Giải thích ý nghĩa hình học của họ đường cong tịnh tiến theo hằng số C', gain: 22, bonus: 6000, fb: 'Hiểu sâu bản chất nên Gia Huy không còn quên một cách máy móc nữa.' },
        { label: 'Chấm qua loa rồi nhắc miệng "Lần sau nhớ cộng C nhé"', gain: 8, bonus: 3000, fb: 'Sang trang sau Gia Huy lại quen tay quên tiếp.' }
      ]
    },
    {
      id: 'tut_20',
      stuIdx: 2,
      student: 'Thảo Vy',
      anim: 'speak',
      tag: 'Chép giải trên mạng',
      situation: 'Kiểm tra BTVN thấy bài của Thảo Vy giải bằng cách cao siêu bất thường, hỏi lại bước biến đổi thì em đỏ mặt thú nhận tham khảo trên mạng.',
      choices: [
        { label: 'Khen em có ý thức hoàn thành bài rồi hướng dẫn cách tự giải ngắn hơn gấp đôi', gain: 27, bonus: 10000, fb: 'Thảo Vy bớt ngại hẳn và hứa lần sau câu nào bí sẽ khoanh lại hỏi thầy/cô!' },
        { label: 'Yêu cầu em che lời giải cũ, tự làm lại một câu tương tự đổi số ngay tại chỗ', gain: 21, bonus: 6000, fb: 'Làm lại trực tiếp giúp Thảo Vy thực sự hiểu phương pháp.' },
        { label: 'Phê bình gay gắt trước mặt 4 bạn cùng bàn', gain: 5, bonus: 3000, fb: 'Thảo Vy tủi thân im lặng suốt phần còn lại của buổi học.' }
      ]
    },
    {
      id: 'tut_21',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'sleep',
      tag: 'Chưa làm BTVN',
      situation: 'Đức Mạnh gãi đầu thú nhận mới làm được 2/10 câu BTVN vì hôm qua thức khuya ôn kiểm tra Ngữ Văn trên trường.',
      choices: [
        { label: 'Ghi nhận sự trung thực, chọn 3 câu cốt lõi nhất bắt làm bù ngay 15 phút cuối ca', gain: 26, bonus: 10000, fb: 'Đức Mạnh biết lỗi và tập trung làm bù cực kỳ nghiêm túc!' },
        { label: 'Cho khất đến buổi tới nộp đủ kèm cam kết phân bổ thời gian học đều các môn', gain: 19, bonus: 6000, fb: 'Em thấy được thông cảm và chủ động ghi lịch học vào sổ.' },
        { label: 'Phạt chép phạt mỗi câu chưa làm 5 lần ngay lập tức', gain: 7, bonus: 3000, fb: 'Đức Mạnh chép mệt nhoài mà không tiếp thu được bài mới hôm nay.' }
      ]
    },
    {
      id: 'tut_22',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'speak',
      tag: 'Quên kính cận',
      situation: 'Khánh Linh cứ nheo mắt chồm người về trước vì để quên kính cận ở nhà, nhìn bảng trắng hơi mờ.',
      choices: [
        { label: 'Mời em đổi lên ghế chính giữa sát bảng và in phóng to phiếu bài tập cho em', gain: 27, bonus: 10000, fb: 'Khánh Linh nhìn rõ từng con số, chép bài cực nhanh và chuẩn xác!' },
        { label: 'Viết chữ phấn/bút lông trên bảng trắng to đậm hơn bình thường một cỡ', gain: 20, bonus: 6000, fb: 'Không chỉ Khánh Linh mà cả nhóm cũng dễ theo dõi hơn hẳn.' },
        { label: 'Bảo em nhìn sang vở bạn bên cạnh chép theo', gain: 7, bonus: 3000, fb: 'Ngồi chéo cổ nhìn ké làm Khánh Linh mỏi mắt và chậm nhịp.' }
      ]
    },
    {
      id: 'tut_23',
      stuIdx: 0,
      student: 'Minh Anh',
      anim: 'talk',
      tag: 'Chủ quan sai dấu',
      situation: 'Minh Anh tự tin làm vèo 10 câu trong 5 phút nhưng kiểm tra lại thì sai mất 3 câu chỉ vì chia bất phương trình cho số âm mà quên đổi chiều.',
      choices: [
        { label: 'Cho em tự làm "giám khảo" soi tìm lỗi sai trên chính bài của mình trong 2 phút', gain: 27, bonus: 10000, fb: 'Minh Anh tự phát hiện ra 3 lỗi ngớ ngẩn, bớt hẳn thói quen làm ẩu!' },
        { label: 'Dặn quy tắc kiểm tra ngược 10 giây cuối trước khi khoanh đáp án', gain: 21, bonus: 6000, fb: 'Tỷ lệ chính xác của Minh Anh ở phần sau đạt 10/10.' },
        { label: 'Khen em làm nhanh rồi tự sửa dấu giùm luôn', gain: 8, bonus: 3000, fb: 'Minh Anh vẫn giữ thói quen vội vàng ở các bài tiếp theo.' }
      ]
    },
    {
      id: 'tut_24',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'talk',
      tag: 'Bút bi hết mực',
      situation: 'Đang làm bài bấm giờ thì bút bi của Gia Huy tắc mực vẽ mãi không ra nét, em loay hoay vẩy bút rối cả lên.',
      choices: [
        { label: 'Đưa ngay cây bút dự phòng trên bàn GV và bấm dừng thêm 30 giây bù giờ', gain: 25, bonus: 10000, fb: 'Gia Huy giữ nguyên nhịp làm bài và về đích kịp giờ!' },
        { label: 'Cho em mượn bút chì của bạn kế bên làm tiếp cho kịp thời gian', gain: 19, bonus: 6000, fb: 'Xử lý nhanh gọn, không ảnh hưởng các bạn khác.' },
        { label: 'Bảo em tự ra cặp lục xem còn bút nào không', gain: 7, bonus: 3000, fb: 'Lục cặp mất 3 phút khiến Gia Huy bị trễ hẳn 2 câu.' }
      ]
    },
    {
      id: 'tut_25',
      stuIdx: 2,
      student: 'Cả nhóm 5 bạn',
      anim: 'speak',
      tag: 'Đèn nhấp nháy chớp điện',
      situation: 'Bóng đèn treo bàn học bất ngờ chớp tắt 2 giây do điện khu phố chập chờn khiến mấy bạn giật mình kêu nhẹ.',
      choices: [
        { label: 'Bật ngay đèn sạc dự phòng đặt giữa bàn, nói đùa vui cho cả nhóm giữ bình tĩnh', gain: 26, bonus: 10000, fb: 'Ánh đèn sáng ổn định trở lại, cả nhóm cười vui tiếp tục giải đề!' },
        { label: 'Chờ 1 phút kiểm tra công tắc an toàn rồi mới tiếp tục buổi học', gain: 20, bonus: 6000, fb: 'Cẩn thận và an toàn, học sinh yên tâm học tiếp.' },
        { label: 'Cố giảng tiếp trong ánh sáng chập chờn hại mắt', gain: 5, bonus: 3000, fb: 'Mấy bạn nheo mắt khó nhìn công thức trên giấy.' }
      ]
    },
    {
      id: 'tut_26',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'talk',
      tag: 'Đề nghị thi đua giải nhanh',
      situation: 'Không khí hơi trầm, Đức Mạnh hào hứng đề xuất: "Thầy/cô tổ chức mini game giải nhanh 3 câu ai đúng nhanh nhất có thưởng đi ạ!"',
      choices: [
        { label: 'Tổ chức thi đua 5 phút nhưng tính điểm cả độ chính xác lẫn trình bày đẹp', gain: 28, bonus: 10000, fb: 'Cả 5 bạn bùng nổ năng lượng, giải bài tập trung chưa từng thấy!' },
        { label: 'Nhận lời cho làm 2 câu khởi động nhanh rồi quay lại bài trọng tâm', gain: 21, bonus: 6000, fb: 'Không khí lớp thêm sôi nổi mà vẫn bám sát kế hoạch dạy học.' },
        { label: 'Từ chối thẳng vì sợ lớp ồn ào mất trật tự', gain: 8, bonus: 3000, fb: 'Đức Mạnh hơi xìu xuống, không khí lại trầm như cũ.' }
      ]
    },
    {
      id: 'tut_27',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'speak',
      tag: 'Hoang mang Xác suất có điều kiện',
      situation: 'Khánh Linh cứ bị lẫn lộn giữa P(A|B) và P(B|A) khi đọc đề toán thực tế về bốc bi và kiểm định sản phẩm.',
      choices: [
        { label: 'Vẽ sơ đồ hình cây 2 nhánh trực quan chỉ rõ đâu là "biến cố đã biết xảy ra"', gain: 28, bonus: 10000, fb: 'Khánh Linh thốt lên "Sơ đồ cây dễ hiểu quá!" — làm đúng liền 3 câu!' },
        { label: 'Dạy mẹo gạch chân cụm từ "biết rằng..." để xác định mẫu số ngay lập tức', gain: 22, bonus: 6000, fb: 'Mẹo đọc đề rõ ràng giúp em hết nhầm chiều điều kiện.' },
        { label: 'Bắt em học thuộc lòng công thức Bayes rồi tự làm tiếp', gain: 7, bonus: 3000, fb: 'Thuộc công thức nhưng đọc đề chữ vẫn không biết thay số nào.' }
      ]
    },
    {
      id: 'tut_28',
      stuIdx: 0,
      student: 'Minh Anh',
      anim: 'speak',
      tag: 'Hỏi kiến thức vượt khung',
      situation: 'Minh Anh hỏi sâu về cách dùng quy tắc L\'Hôpital tính giới hạn nhanh khiến mấy bạn khác nghe xong hơi choáng.',
      choices: [
        { label: 'Khen sự ham học, hẹn giải thích riêng cuối buổi và chốt lại cách chuẩn chương trình cho nhóm', gain: 27, bonus: 10000, fb: 'Minh Anh thấy được tôn trọng, còn các bạn khác không bị rối kiến thức!' },
        { label: 'Giới thiệu nhanh trong 1 phút như mẹo kiểm tra nháp cho câu trắc nghiệm', gain: 20, bonus: 6000, fb: 'Nhóm biết thêm công cụ hay nhưng vẫn nhớ dùng cách chuẩn cho tự luận.' },
        { label: 'Sa đà giảng sâu 15 phút kiến thức Đại học khiến 4 bạn kia ngơ ngác', gain: 6, bonus: 3000, fb: 'Trễ kế hoạch dạy học buổi tối mà phần lớn nhóm bị quá tải.' }
      ]
    },
    {
      id: 'tut_29',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'sleep',
      tag: 'Ngại trình bày tự luận',
      situation: 'Làm phần tự luận 3 điểm cuối kỳ, Gia Huy chỉ viết mỗi dòng đáp số ngắn ngủn mà bỏ qua hết các bước lập luận.',
      choices: [
        { label: 'Đưa thang chấm chi tiết từng 0,25 điểm để em thấy bỏ bước là mất điểm oan ra sao', gain: 27, bonus: 10000, fb: 'Gia Huy giật mình nhận ra lỗi và tập viết đủ bước rõ ràng ngay!' },
        { label: 'Cho mẫu khung trình bày 4 dòng tối giản nhưng đủ ý ăn trọn điểm', gain: 21, bonus: 6000, fb: 'Khung viết ngắn gọn hợp tính Gia Huy nên em áp dụng ngay.' },
        { label: 'Bắt chép lại lời giải dài nửa trang từng chữ một', gain: 8, bonus: 3000, fb: 'Gia Huy viết đối phó cho xong nhưng vẫn thấy nặng nề.' }
      ]
    },
    {
      id: 'tut_30',
      stuIdx: 2,
      student: 'Thảo Vy',
      anim: 'talk',
      tag: 'Ngại hỏi trước nhóm',
      situation: 'Bạn để ý Thảo Vy cứ nhìn chằm chằm câu số 4 suốt 7 phút, cắn bút không dám giơ tay hỏi vì sợ làm phiền cả nhóm.',
      choices: [
        { label: 'Chủ động đi tới ngồi xuống bên cạnh hỏi nhỏ và gợi ý nhẹ từng dòng', gain: 28, bonus: 10000, fb: 'Thảo Vy vui rỡ giải thông bài toán, không còn mặc cảm hỏi bài!' },
        { label: 'Đưa câu số 4 lên bảng trắng bảo "Câu này hay bị bẫy, mình cùng chữa chung nhé!"', gain: 23, bonus: 6000, fb: 'Vừa giữ thể diện cho Thảo Vy vừa giúp cả nhóm tránh bẫy.' },
        { label: 'Gọi to tên em trước nhóm hỏi sao ngồi im không chịu làm', gain: 5, bonus: 3000, fb: 'Thảo Vy đỏ mặt càng rụt rè hơn.' }
      ]
    },
    {
      id: 'tut_31',
      stuIdx: 3,
      student: 'Cả nhóm 5 bạn',
      anim: 'talk',
      tag: 'Trà sữa giao tới cửa',
      situation: 'Giữa giờ bỗng có shipper gọi giao 5 ly trà sữa cả nhóm lén đặt trước giờ học để uống cho tỉnh ngủ.',
      choices: [
        { label: 'Cho nhận cất gọn góc bàn, hẹn xong trọn tờ đề này mới mở tiệc trà sữa 5 phút', gain: 27, bonus: 10000, fb: 'Cả nhóm có động lực siêu to, cày xong đề cực nhanh mà bàn vở không dính nước!' },
        { label: 'Cho đặt mỗi bạn 1 ly bên mép bàn uống nhẹ nhưng tuyệt đối không để ướt giấy', gain: 19, bonus: 6000, fb: 'Mấy bạn vui vẻ tỉnh táo, giữ bàn khá cẩn thận.' },
        { label: 'Để cả nhóm vừa hút trà sữa vừa tám chuyện mất 15 phút', gain: 7, bonus: 3000, fb: 'Hết mất gần nửa thời gian làm bài thực hành.' }
      ]
    },
    {
      id: 'tut_32',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'sleep',
      tag: 'Nhầm dấu bảng biến thiên',
      situation: 'Khánh Linh lập bảng biến thiên hàm bậc ba nhưng điền nhầm dấu đạo hàm ở khoảng ngoài cùng nên mũi tên bị ngược hết.',
      choices: [
        { label: 'Chỉ quy tắc "Phải cùng — qua nghiệm đơn đổi dấu" kèm thử nhanh 1 số cụ thể', gain: 27, bonus: 10000, fb: 'Khánh Linh kiểm tra chéo được ngay, vẽ bảng biến thiên chuẩn xác 100%!' },
        { label: 'Cho em bấm bảng giá trị TABLE trên Casio đối chiếu chiều tăng giảm', gain: 21, bonus: 6000, fb: 'Đối chiếu trực quan giúp em tự phát hiện mũi tên sai ngay lập tức.' },
        { label: 'Xóa đi vẽ lại bảng biến thiên đúng vào vở em', gain: 8, bonus: 3000, fb: 'Em vẫn chưa tự tin khi gặp hệ số a âm.' }
      ]
    },
    {
      id: 'tut_33',
      stuIdx: 0,
      student: 'Phụ huynh ghé cửa',
      anim: 'speak',
      tag: 'Tin nhắn Zalo phụ huynh',
      situation: 'Phụ huynh của Thảo Vy nhắn Zalo hỏi liệu có thể chuyển lịch học thêm tuần sau từ Thứ 4 sang Thứ 5 vì trùng lịch học tiếng Anh.',
      choices: [
        { label: 'Nhắn hẹn cuối buổi kiểm tra lịch chung cả 5 bạn rồi xếp phương án hài hòa nhất', gain: 26, bonus: 10000, fb: 'Phụ huynh rất hài lòng vì sự chu đáo, không làm gián đoạn lúc đang giảng!' },
        { label: 'Hỏi nhanh ý kiến 4 bạn trong nhóm trong 1 phút để chốt lịch dự kiến', gain: 20, bonus: 6000, fb: 'Nhanh gọn nhưng vẫn đảm bảo sự đồng thuận của cả lớp.' },
        { label: 'Dừng giảng 10 phút đứng nhắn tin qua lại giải quyết ngay', gain: 6, bonus: 3000, fb: 'Cả nhóm ngồi chờ bị mất mạch tập trung.' }
      ]
    },
    {
      id: 'tut_34',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'talk',
      tag: 'Ôn gấp kiểm tra 15 phút',
      situation: 'Gia Huy chợt nhớ sáng mai trên lớp có bài kiểm tra 15 phút Tích phân nên xin luyện nhanh vài câu tủ.',
      choices: [
        { label: 'Dành 10 phút cuối ca cho cả nhóm làm mini-test 5 câu Tích phân bấm giờ thật', gain: 27, bonus: 10000, fb: 'Cả nhóm vừa ôn được bài cũ vừa giúp Gia Huy sẵn sàng cho ngày mai!' },
        { label: 'Gửi riêng cho em 1 phiếu 6 câu trọng tâm có đáp án tự luyện tối nay', gain: 21, bonus: 6000, fb: 'Gia Huy rất mừng, không ảnh hưởng bài mới của nhóm.' },
        { label: 'Bảo em tự lo vì lịch hôm nay là học Hình học Oxyz', gain: 7, bonus: 3000, fb: 'Gia Huy ngồi học Hình mà đầu óc cứ lo bài kiểm tra ngày mai.' }
      ]
    },
    {
      id: 'tut_35',
      stuIdx: 2,
      student: 'Thảo Vy',
      anim: 'sleep',
      tag: 'Tâm trạng buồn chuyện lớp',
      situation: 'Thảo Vy ngồi thẫn thờ ít nói hơn mọi hôm, hỏi khẽ mới biết chiều nay em bị điểm kém môn Lý nên mất hết tinh thần.',
      choices: [
        { label: 'Kể vui chuyện ngày xưa chính thầy/cô cũng từng trượt điểm rồi giao câu dễ lấy lại đà', gain: 28, bonus: 10000, fb: 'Thảo Vy bật cười lau nước mắt, làm đúng liền mấy câu lấy lại tự tin!' },
        { label: 'Động viên nhẹ nhàng và cho em làm cặp với Khánh Linh cho đỡ áp lực', gain: 21, bonus: 6000, fb: 'Có bạn bên cạnh trao đổi giúp Thảo Vy vui vẻ trở lại.' },
        { label: 'Bảo em gạt chuyện riêng sang một bên tập trung làm cho xong đề', gain: 6, bonus: 3000, fb: 'Em cố gượng làm bài nhưng đầu óc vẫn rối bời.' }
      ]
    },
    {
      id: 'tut_36',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'speak',
      tag: 'Quay nhầm công thức vectơ Oxyz',
      situation: 'Khi tính tích có hướng hai vectơ trong không gian Oxyz, Đức Mạnh quên đổi dấu ở hoành độ/tung độ giữa nên sai tọa độ pháp tuyến.',
      choices: [
        { label: 'Chỉ mẹo viết lặp 2 cột đầu rồi nhân chéo "che cột nào tính cột đó" siêu khó nhầm', gain: 28, bonus: 10000, fb: 'Đức Mạnh thử ngay 2 bài đều ra chuẩn không cần bấm lại!' },
        { label: 'Dạy cách kiểm tra nhanh bằng tích vô hướng với 2 vectơ gốc phải bằng 0', gain: 22, bonus: 6000, fb: 'Phản xạ thử lại 5 giây giúp em tránh sạch lỗi dấu.' },
        { label: 'Đọc luôn vectơ pháp tuyến đúng cho em thay vào phương trình mặt phẳng', gain: 7, bonus: 3000, fb: 'Em vẫn chưa tự tin khi tự tính tích có hướng.' }
      ]
    },
    {
      id: 'tut_37',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'talk',
      tag: 'Lén dùng app chụp giải Toán',
      situation: 'Bạn bắt gặp Khánh Linh mở điện thoại dưới mép bàn định dùng app chụp ảnh đề bài để xem lời giải sẵn.',
      choices: [
        { label: 'Nhắc nhẹ cất máy, hứa cùng em gỡ từng nút thắt câu khó trong 3 phút', gain: 27, bonus: 10000, fb: 'Khánh Linh ngại ngùng cất máy và mừng rỡ khi tự hiểu được cách giải!' },
        { label: 'Chỉ cho em thấy app giải dài dòng và đôi khi sai bước, dạy cách phân tích đề ngắn gọn', gain: 21, bonus: 6000, fb: 'Em nhận ra tự tư duy nhanh và chắc hơn nhiều so với chụp app.' },
        { label: 'Gọi điện báo ngay cho phụ huynh trước mặt cả nhóm', gain: 5, bonus: 3000, fb: 'Khánh Linh hoảng sợ mất hẳn tinh thần học suốt buổi.' }
      ]
    },
    {
      id: 'tut_38',
      stuIdx: 0,
      student: 'Minh Anh',
      anim: 'speak',
      tag: 'Tự tin dạy lại bạn sai cách',
      situation: 'Minh Anh nhiệt tình chỉ bài cho Đức Mạnh nhưng lại áp dụng nhầm điều kiện hàm bậc ba có hai cực trị nên cả hai cùng ra sai.',
      choices: [
        { label: 'Khen tinh thần hỗ trợ bạn, rồi dùng chính ví dụ đó chỉ ra bẫy Δ > 0 cho cả hai', gain: 27, bonus: 10000, fb: 'Cả Minh Anh lẫn Đức Mạnh nhớ sâu lỗi sai mà không ai bị ngại!' },
        { label: 'Nhẹ nhàng sửa lại công thức chuẩn trên giấy nháp của hai bạn', gain: 20, bonus: 6000, fb: 'Hai bạn kịp thời chỉnh lại đáp án đúng.' },
        { label: 'Nhắc Minh Anh từ nay lo bài mình thôi đừng chỉ bạn nữa', gain: 7, bonus: 3000, fb: 'Minh Anh hơi chưng hửng vì chỉ muốn giúp bạn.' }
      ]
    },
    {
      id: 'tut_39',
      stuIdx: 1,
      student: 'Cả nhóm 5 bạn',
      anim: 'sleep',
      tag: 'Quạt bàn kêu rè rè',
      situation: 'Chiếc quạt góc phòng bỗng kêu lọc cọc rè rè làm cả bàn phân tâm, Gia Huy cứ quay lại nhìn chiếc quạt mãi.',
      choices: [
        { label: 'Tắt quạt 30 giây vặn chặt lại lồng quạt, bật chế độ gió nhẹ êm ru ngay lập tức', gain: 25, bonus: 10000, fb: 'Phòng yên tĩnh mát mẻ trở lại, cả nhóm cười khen thầy/cô khéo tay!' },
        { label: 'Tắt hẳn quạt bàn và mở rộng cửa sổ cho thoáng gió trời buổi tối', gain: 20, bonus: 6000, fb: 'Hết tiếng ồn, không khí mát mẻ dễ chịu hẳn.' },
        { label: 'Kệ quạt kêu bảo cả nhóm tập trung nghe giọng giảng', gain: 6, bonus: 3000, fb: 'Tiếng rè rè đều đều khiến mấy bạn khó chịu cả nửa buổi.' }
      ]
    },
    {
      id: 'tut_40',
      stuIdx: 2,
      student: 'Thảo Vy',
      anim: 'speak',
      tag: 'Đề thi thử bị in mờ số',
      situation: 'Tờ phiếu bài tập photo của Thảo Vy bị mờ mất số mũ ở câu tích phân khiến em tính mãi không trùng đáp án A, B, C, D.',
      choices: [
        { label: 'Đổi ngay bản in gốc rõ nét cho em và kiểm tra nhanh 4 tờ còn lại của nhóm', gain: 26, bonus: 10000, fb: 'Phát hiện thêm 1 tờ mờ nữa sửa kịp lúc, Thảo Vy giải ra đáp án ngay!' },
        { label: 'Dùng bút đỏ tô đậm lại đúng con số mũ trên tờ của em', gain: 20, bonus: 6000, fb: 'Nhanh gọn, Thảo Vy làm tiếp không bị vướng.' },
        { label: 'Bảo em bỏ qua câu đó sang câu sau làm tiếp', gain: 8, bonus: 3000, fb: 'Bỏ mất đúng câu dạng trọng tâm hay gặp khi thi.' }
      ]
    },
    {
      id: 'tut_41',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'talk',
      tag: 'Xin nghe nhạc khi làm bài',
      situation: 'Lúc làm bài tập thực hành, Đức Mạnh xin đeo một bên tai nghe bật nhạc không lời để dễ tập trung.',
      choices: [
        { label: 'Thống nhất: giờ tự luyện có thể bật loa nhỏ nhạc piano chung cực nhẹ cho cả phòng', gain: 26, bonus: 10000, fb: 'Cả nhóm thích mê không gian thư giãn mà không ai bị cô lập tai nghe!' },
        { label: 'Giải thích khi thi thật không có nhạc nên cần tập quen sự yên tĩnh phòng thi', gain: 21, bonus: 6000, fb: 'Đức Mạnh hiểu lý do chính đáng và vui vẻ cất tai nghe.' },
        { label: 'Cho em đeo tai nghe thoải mái suốt buổi', gain: 7, bonus: 3000, fb: 'Lúc bạn gọi sửa bài Đức Mạnh không nghe thấy phải gọi 2 lần.' }
      ]
    },
    {
      id: 'tut_42',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'speak',
      tag: 'Bối rối chọn đổi biến hay từng phần',
      situation: 'Gặp bài tích phân hàm hợp chứa logarit, Khánh Linh đứng hình không biết nên đặt ẩn phụ t hay dùng tích phân từng phần.',
      choices: [
        { label: 'Chốt câu thần chú thứ tự ưu tiên "Nhất log, nhì đa, tam lượng, tứ mũ" cực dễ nhớ', gain: 28, bonus: 10000, fb: 'Khánh Linh nhớ như in câu thần chú, xử lý gọn liền 4 bài tích phân!' },
        { label: 'Cho em thử phân biệt dấu hiệu có đạo hàm bên cạnh thì đặt ẩn phụ trước', gain: 22, bonus: 6000, fb: 'Tư duy nhận dạng dạng bài của em sắc bén lên trông thấy.' },
        { label: 'Chỉ thẳng bài này đặt u = ln x rồi bảo em tự tính tiếp', gain: 8, bonus: 3000, fb: 'Làm xong câu này nhưng gặp câu khác em vẫn lúng túng.' }
      ]
    },
    {
      id: 'tut_43',
      stuIdx: 0,
      student: 'Minh Anh',
      anim: 'talk',
      tag: 'So sánh điểm với bạn khác',
      situation: 'Minh Anh vô tình khoe điểm 9,5 trên lớp rồi nói đùa câu làm Thảo Vy đang đạt 7,0 hơi chạnh lòng.',
      choices: [
        { label: 'Khen Minh Anh giữ phong độ, đồng thời khen Thảo Vy tuần này tăng hẳn 1,5 điểm so với chính mình', gain: 28, bonus: 10000, fb: 'Cả hai bạn đều rạng rỡ, nhóm càng thêm gắn kết tôn trọng nhau!' },
        { label: 'Chuyển hướng nhẹ sang bài tập nhóm để cả hai cùng phối hợp giải câu khó', gain: 21, bonus: 6000, fb: 'Không khí nhanh chóng vui vẻ trở lại.' },
        { label: 'Im lặng làm ngơ coi như không nghe thấy', gain: 6, bonus: 3000, fb: 'Thảo Vy hơi buồn và thu mình lại suốt phần sau.' }
      ]
    },
    {
      id: 'tut_44',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'speak',
      tag: 'Hết giấy nháp giữa chừng',
      situation: 'Gia Huy viết nháp kín mít 3 trang mà vẫn chưa ra hết bước biến đổi, phải lật lại lề vở ghi chép chằng chịt.',
      choices: [
        { label: 'Phát tập giấy nháp trắng & hướng dẫn chia đôi tờ giấy nháp theo cột gọn gàng', gain: 26, bonus: 10000, fb: 'Nháp ngăn nắp giúp Gia Huy nhìn ra ngay chỗ cộng nhầm dấu!' },
        { label: 'Cho em mấy tờ giấy nháp dự phòng để làm thoải mái', gain: 20, bonus: 6000, fb: 'Em giữ được vở ghi sạch đẹp mà làm bài nhanh hơn.' },
        { label: 'Bảo em nháp nhỏ chữ lại tiết kiệm giấy', gain: 7, bonus: 3000, fb: 'Chữ nháp lí nhí chồng lên nhau làm em nhìn nhầm số 3 thành số 8.' }
      ]
    },
    {
      id: 'tut_45',
      stuIdx: 2,
      student: 'Cả nhóm 5 bạn',
      anim: 'talk',
      tag: 'Phát hiện lỗi gõ đề trong phiếu',
      situation: 'Cả 5 bạn cùng tính câu 8 ra một đáp án giống hệt nhau nhưng lại không có trong 4 phương án A, B, C, D của tờ phiếu.',
      choices: [
        { label: 'Kiểm tra lại, thẳng thắn nhận lỗi đánh máy của thầy/cô và cộng điểm thưởng tinh mắt cho nhóm', gain: 28, bonus: 10000, fb: 'Cả nhóm cực nể sự cầu thị và tự tin hẳn vào kết quả tự tính của mình!' },
        { label: 'Sửa nhanh hệ số đề bài trên bảng trắng cho khớp đáp án B rồi tiếp tục', gain: 20, bonus: 6000, fb: 'Tiết kiệm thời gian, nhóm nắm được cách giải đúng.' },
        { label: 'Lúng túng bảo các em chắc bấm máy nhầm rồi tính lại đi', gain: 5, bonus: 3000, fb: 'Cả nhóm mất thêm 5 phút bấm lại mới phát hiện đề sai thật.' }
      ]
    },
    {
      id: 'tut_46',
      stuIdx: 3,
      student: 'Đức Mạnh',
      anim: 'sleep',
      tag: 'Hoảng khi bấm giờ thi thử',
      situation: 'Thấy đồng hồ đếm ngược còn 5 phút cho 4 câu trắc nghiệm cuối, Đức Mạnh cuống quýt khoanh bừa không kịp đọc đề.',
      choices: [
        { label: 'Dạy chiến thuật phân bổ giờ: lướt lấy trọn câu dễ trước, câu dài đánh dấu quay lại sau', gain: 27, bonus: 10000, fb: 'Lượt bấm giờ sau Đức Mạnh bình tĩnh làm đúng thêm hẳn 3 câu!' },
        { label: 'Cho thêm 2 phút bình tĩnh đọc lại 2 câu dễ nhất thay vì khoanh đại', gain: 21, bonus: 6000, fb: 'Em ăn chắc 2 câu thay vì mất trắng cả 4.' },
        { label: 'Thu bài đúng giây để tạo áp lực phòng thi', gain: 9, bonus: 3000, fb: 'Đức Mạnh hơi hoảng nhưng cũng thấm áp lực thời gian.' }
      ]
    },
    {
      id: 'tut_47',
      stuIdx: 4,
      student: 'Khánh Linh',
      anim: 'speak',
      tag: 'Nhầm công thức diện tích/thể tích',
      situation: 'Tính thể tích khối chóp, Khánh Linh quên nhân hệ số 1/3 nên kết quả lúc nào cũng gấp 3 lần đáp án đúng.',
      choices: [
        { label: 'Vẽ nhanh hình lăng trụ và hình chóp có cùng đáy để nhớ trực quan chóp luôn có 1/3', gain: 27, bonus: 10000, fb: 'Khánh Linh nhớ câu "Chóp nhọn đầu chia ba, trụ thẳng đứng giữ nguyên" không bao giờ sai nữa!' },
        { label: 'Dán bảng so sánh công thức Thể tích chóp — lăng trụ — nón — trụ vào bìa vở', gain: 21, bonus: 6000, fb: 'Bảng tổng hợp giúp em tra nhanh và nhớ lâu.' },
        { label: 'Nhắc miệng em nhớ thêm 1/3 rồi chuyển câu khác', gain: 8, bonus: 3000, fb: 'Sang bài hình nón em lại quên chia ba tiếp.' }
      ]
    },
    {
      id: 'tut_48',
      stuIdx: 0,
      student: 'Minh Anh',
      anim: 'speak',
      tag: 'Nhờ tư vấn chọn khối thi ĐH',
      situation: 'Giữa giờ nghỉ giải lao ngắn, Minh Anh băn khoăn hỏi bạn nên theo khối A00 hay A01 cho phù hợp thế mạnh Toán của em.',
      choices: [
        { label: 'Lắng nghe, phân tích nhanh thế mạnh tư duy của em rồi hẹn cuối buổi trao đổi kỹ hơn', gain: 27, bonus: 10000, fb: 'Minh Anh phấn chấn có thêm định hướng rõ ràng, học Toán càng quyết tâm!' },
        { label: 'Khuyên em giữ chắc Toán làm mũi nhọn rồi đối chiếu điểm các môn còn lại', gain: 21, bonus: 6000, fb: 'Lời khuyên thực tế giúp em bớt phân vân.' },
        { label: 'Nói chuyện hướng nghiệp kéo dài mất 15 phút giờ học', gain: 8, bonus: 3000, fb: 'Vui nhưng cuối buổi phải chạy gấp bài tập.' }
      ]
    },
    {
      id: 'tut_49',
      stuIdx: 1,
      student: 'Gia Huy',
      anim: 'talk',
      tag: 'Mất tập trung vì tiếng còi xe',
      situation: 'Ngoài đường có đám rước kèn trống đi ngang ồn ào 2 phút làm Gia Huy và Đức Mạnh cứ ngó ra cửa sổ xem.',
      choices: [
        { label: 'Khép cửa kính lại rồi tung ngay 1 câu đố nhẩm nhanh 30 giây kéo mắt cả nhóm về bảng', gain: 26, bonus: 10000, fb: 'Cả bàn bật cười nhập cuộc câu đố, quên luôn tiếng ồn bên ngoài!' },
        { label: 'Đợi 1 phút đoàn đi qua hẳn rồi bắt đầu giảng phần khó', gain: 20, bonus: 6000, fb: 'Không phải gào to mà học sinh nghe rõ phần trọng tâm.' },
        { label: 'Nói to át tiếng ồn khiến giọng bạn khản đặc', gain: 7, bonus: 3000, fb: 'Vừa mệt giọng vừa có bạn nghe không rõ ý chính.' }
      ]
    },
    {
      id: 'tut_50',
      stuIdx: 2,
      student: 'Cả nhóm 5 bạn',
      anim: 'speak',
      tag: 'Muốn xin thêm đề tự luyện',
      situation: 'Gần cuối buổi, cả nhóm thấy hiểu bài quá rõ nên hào hứng xin thêm 1 bộ đề tương tự để cuối tuần tự bấm giờ ôn ở nhà.',
      choices: [
        { label: 'Tặng ngay bộ đề 10 câu phân hóa kèm mã đáp án chi tiết để các em tự chấm ở nhà', gain: 28, bonus: 10000, fb: 'Cả 5 bạn vỗ tay rần rần, tinh thần học Toán lên cao ngất ngưởng!' },
        { label: 'Chụp gửi nhanh 5 câu trọng tâm vào nhóm chat để các em làm vừa sức', gain: 22, bonus: 6000, fb: 'Lượng bài vừa phải giúp cả nhóm hoàn thành đầy đủ.' },
        { label: 'Bảo hôm nay học đủ rồi về nhà nghỉ ngơi đi', gain: 9, bonus: 3000, fb: 'Nhóm hơi tiếc vì đang vào guồng rất hăng.' }
      ]
    }
  ];

  // 14 SỰ CỐ BẤT NGỜ NỔ RA GIỮA TIẾT HỌC (Hiệu ứng 3D ngẫu nhiên vị trí HS + PA xử lý riêng!)
  const MIDCLASS_INCIDENTS = [
    {
      id: 'paper_plane',
      cue: 'mid_paper_plane',
      title: 'Ném máy bay giấy giữa tiết!',
      text: 'Một chiếc máy bay giấy từ cuối lớp bay cong vèo qua đầu các dãy bàn rồi đáp gọn ngay lối đi giữa bàn đầu Tổ 2 và Tổ 3!'
    },
    {
      id: 'hidden_phone',
      inspectCue: 'mid_suspect_phone',
      catchCue: 'mid_catch_phone',
      suspectPrompt: 'Phát hiện một học sinh bàn dưới đang cúi sầm mặt, giấu hai tay dưới ngăn bàn! Chạm dấu ! trên đầu học sinh để đi xuống kiểm tra!',
      title: 'Lén chơi game dưới ngăn bàn!',
      text: 'Bạn đi xuống tận bàn và bắt quả tang học sinh đang giấu hai tay bấm điện thoại cày game ngay dưới ngăn bàn trong giờ Toán!'
    },
    {
      id: 'argument_casio',
      cue: 'mid_argument',
      hasBubbles: true,
      title: 'Tranh cãi lớn tiếng vì máy tính Casio!',
      text: 'Hai bạn ngồi cùng bàn bất ngờ quay sang cãi nhau ầm ĩ vì chuyện mượn máy tính Casio khiến cả tiết học bị gián đoạn!'
    },
    {
      id: 'copy_other_subject',
      inspectCue: 'mid_suspect_copy',
      catchCue: 'mid_catch_copy',
      suspectPrompt: 'Một học sinh cúi gằm mặt hý hoáy viết liên tục không ngẩng lên nhìn bảng! Chạm dấu ! để đi xuống kiểm tra!',
      title: 'Chép bài môn khác trong giờ Toán!',
      text: 'Xuống sát bàn kiểm tra, bạn phát hiện học sinh đang mở vở Ngữ Văn giấu dưới ngăn bàn để chép bài đối phó giữa tiết Toán!'
    },
    {
      id: 'ball_window',
      cue: 'mid_ball_window',
      hasBubbles: true,
      title: 'Quả bóng ngoài sân bay lọt cửa sổ!',
      text: 'Một quả bóng từ sân thể dục bay vèo qua cửa sổ trái nảy hai nhịp vào giữa lớp khiến cả lớp hú hét!',
      choices: [
        { label: 'Cầm bóng cất góc bàn GV, hết tiết trả lớp Thể dục', desc: '+3 Chất lượng, +4 Uy tín', effect: { quality: 3, reputation: 4, morale: 0 }, note: 'Đã cất bóng gọn lên góc bàn để cả lớp lập tức tập trung lại!' },
        { label: 'Nhờ bạn gần cửa sổ ném trả ra sân ngay cho nhanh', desc: '+4 Tinh thần, +1 Chất lượng', effect: { quality: 1, reputation: 1, morale: 4 }, note: 'Cả lớp cười vui vẻ khi trả bóng ra sân rồi quay lại bài học.' },
        { label: 'Đóng hé cửa sổ dãy trái để tránh bóng bay vào nữa', desc: '+3 Uy tín, +2 Chất lượng', effect: { quality: 2, reputation: 3, morale: 1 }, note: 'Đã đóng hé cửa sổ dãy trái an toàn cho cả tổ ngồi gần cửa.' }
      ]
    },
    {
      id: 'pass_note',
      inspectCue: 'mid_suspect_note',
      catchCue: 'mid_catch_note',
      suspectPrompt: 'Một học sinh đang lén vươn tay chuyền mảnh giấy gấp tam giác sang bàn bên! Chạm dấu ! để đi xuống kiểm tra!',
      title: 'Truyền mảnh giấy "thư tay" trong giờ!',
      text: 'Bạn xuống thu tờ giấy gấp tam giác: bên trong viết nguệch ngoạc "Ra chơi xuống căn-tin không?!"',
      choices: [
        { label: 'Thu giấy nhắc nhở riêng cuối giờ', desc: '+3 Chất lượng, +4 Uy tín', effect: { quality: 3, reputation: 4, morale: -1 }, note: 'Học sinh đỏ mặt xin lỗi và tập trung chép bài Toán ngay.' },
        { label: 'Đùa nhẹ: "Thư có ghi công thức đạo hàm không?"', desc: '+4 Tinh thần, +2 Chất lượng', effect: { quality: 2, reputation: 2, morale: 4 }, note: 'Cả lớp bật cười nhẹ nhàng, hai bạn tự giác cất giấy học ngoan.' },
        { label: 'Ghi tên vào Sổ Đầu Bài tội làm việc riêng', desc: '+5 Uy tín, -3 Tinh thần', effect: { quality: 2, reputation: 5, morale: -3 }, note: 'Kỷ luật lớp được siết chặt ngay lập tức!' }
      ]
    },
    {
      id: 'spill_water',
      cue: 'mid_spill_water',
      hasBubbles: true,
      title: 'Đổ bình nước ướt lênh láng bàn & vở!',
      text: 'Một bạn quờ tay làm đổ bình nước xuống bàn và sàn, vũng nước loang rộng làm hai bàn xung quanh nháo nhác nhấc cặp!',
      choices: [
        { label: 'Dừng 1 phút cho lấy khăn lau khô sạch vũng nước', desc: '+3 Tinh thần, +4 Uy tín', effect: { quality: 1, reputation: 4, morale: 3 }, note: 'Các bạn nhanh chóng lau khô mặt bàn và sàn, tiết học tiếp tục gọn gàng.' },
        { label: 'Chuyển tạm 2 bạn sang ghế dự phòng rồi giảng tiếp', desc: '+4 Chất lượng, +2 Uy tín', effect: { quality: 4, reputation: 2, morale: 1 }, note: 'Tiến độ bài Toán không bị gián đoạn, hai bạn vẫn chép bài đầy đủ.' },
        { label: 'Nhắc cả lớp quy định để bình nước dưới móc bàn', desc: '+3 Uy tín, +2 Chất lượng', effect: { quality: 2, reputation: 3, morale: 0 }, note: 'Cả lớp đồng loạt cất bình nước xuống hộc bàn gọn gàng.' }
      ]
    },
    {
      id: 'phone_alarm',
      cue: 'mid_phone_alarm',
      hasBubbles: true,
      title: 'Chuông báo thức reo ầm ĩ trong cặp!',
      text: 'Chiếc điện thoại quên tắt chuông trong cặp treo cạnh bàn bỗng đổ chuông báo thức vang khắp lớp giữa lúc đang giải bài khó!',
      choices: [
        { label: 'Yêu cầu tắt nguồn & nộp giữ trên bàn GV đến hết tiết', desc: '+5 Uy tín, +3 Chất lượng, -2 Tinh thần', effect: { quality: 3, reputation: 5, morale: -2 }, note: 'Học sinh tắt máy nộp lên bàn giáo viên, lớp lập tức im phăng phắc.' },
        { label: 'Nhắc tắt chuông cất sâu vào cặp, nhắc nhở chung', desc: '+3 Uy tín, +2 Tinh thần', effect: { quality: 2, reputation: 3, morale: 2 }, note: 'Học sinh vội tắt chuông xin lỗi, cả lớp kiểm tra lại chế độ im lặng.' },
        { label: 'Mời chủ nhân chiếc điện thoại đứng dậy đọc lại công thức', desc: '+3 Chất lượng, +2 Tinh thần', effect: { quality: 3, reputation: 2, morale: 2 }, note: 'Một pha nhắc nhở hài hước giúp cả lớp nhớ lâu công thức!' }
      ]
    },
    {
      id: 'stray_cat',
      cue: 'mid_stray_cat',
      hasBubbles: true,
      title: 'Chú mèo trường đi lạc vào lớp!',
      text: 'Một chú mèo cam mũm mĩm bất ngờ bước qua cửa hành lang đi dạo ngay lối đi đầu lớp khiến cả lớp cười ồ thích thú!',
      choices: [
        { label: 'Nhẹ nhàng dẫn chú mèo ra ngoài hành lang rồi giảng tiếp', desc: '+4 Tinh thần, +4 Uy tín', effect: { quality: 2, reputation: 4, morale: 4 }, note: 'Chú mèo ngoan ngoãn bước ra hành lang, cả lớp tấm tắc khen thầy/cô dễ thương!' },
        { label: 'Nhắc cả lớp không rút điện thoại quay phim, tập trung học', desc: '+4 Chất lượng, +3 Uy tín', effect: { quality: 4, reputation: 3, morale: -1 }, note: 'Lớp nhanh chóng giữ trật tự và quay lại giải nốt bài tập.' },
        { label: 'Cho lớp cười thư giãn 20 giây rồi kéo lại mạch bài', desc: '+6 Tinh thần, +1 Chất lượng', effect: { quality: 1, reputation: 1, morale: 6 }, note: 'Không khí lớp phấn khởi hẳn lên sau giây phút thư giãn đáng yêu!' }
      ]
    },
    {
      id: 'dizzy_student',
      inspectCue: 'mid_suspect_dizzy',
      catchCue: 'mid_catch_dizzy',
      hasBubbles: true,
      suspectPrompt: 'Bạn bàn cuối bỗng tái mặt gục xuống bàn, bạn cùng bàn đang hốt hoảng giơ tay gọi! Chạm dấu ! để xuống kiểm tra ngay!',
      title: 'Học sinh bàn cuối bị mệt, chóng mặt!',
      text: 'Em ấy thều thào nói sáng nay vội đi học quên ăn sáng nên hơi tụt đường huyết, hoa mắt.',
      choices: [
        { label: 'Nhờ lớp trưởng dìu xuống phòng Y tế & cho uống nước đường', desc: '+6 Uy tín, +4 Tinh thần', effect: { quality: 1, reputation: 6, morale: 4 }, note: 'Em ấy được cô y tế chăm sóc chu đáo, cả lớp rất cảm kích sự tận tâm của bạn!' },
        { label: 'Cho em nằm nghỉ tại bàn & nhờ bạn lấy nước ấm, dầu gió', desc: '+3 Tinh thần, +3 Uy tín, +2 Chất lượng', effect: { quality: 2, reputation: 3, morale: 3 }, note: 'Sau 10 phút uống nước ấm em đã đỡ chóng mặt hẳn.' },
        { label: 'Báo ngay cho phụ huynh & giáo viên chủ nhiệm phối hợp', desc: '+5 Uy tín, +1 Tinh thần', effect: { quality: 1, reputation: 5, morale: 1 }, note: 'Phụ huynh đánh giá rất cao sự kịp thời và trách nhiệm của bạn.' }
      ]
    },
    {
      id: 'chalk_snap',
      cue: 'mid_chalk_snap',
      hasBubbles: true,
      title: 'Phấn gãy kêu rít "két" rợn người giữa bảng!',
      text: 'Đang viết phương trình cực hăng thì viên phấn gãy đôi rít lên tiếng chói tai khiến nửa lớp rùng mình bịt tai!',
      choices: [
        { label: 'Đổi sang viên phấn không bụi nét to, cười đùa hóa giải', desc: '+4 Tinh thần, +3 Chất lượng', effect: { quality: 3, reputation: 2, morale: 4 }, note: 'Cả lớp bật cười hết rùng mình, nét phấn mới trơn mượt hẳn!' },
        { label: 'Bẻ gọn mẩu phấn viết tiếp thật đều tay', desc: '+4 Chất lượng, +2 Uy tín', effect: { quality: 4, reputation: 2, morale: 0 }, note: 'Bài giảng tiếp tục mạch lạc không mất nhịp giây nào.' },
        { label: 'Quay xuống đố nhanh 1 công thức để kéo lại tập trung', desc: '+3 Tinh thần, +3 Chất lượng', effect: { quality: 3, reputation: 2, morale: 3 }, note: 'Cả lớp hào hứng giơ tay trả lời ngay lập tức!' }
      ]
    },
    {
      id: 'flicker_lamp',
      cue: 'mid_flicker_lamp',
      hasBubbles: true,
      title: 'Đèn tuýp nhấp nháy & quạt trần kêu cọt kẹt!',
      text: 'Bóng đèn tuýp phía trên tổ 1 chớp tắt liên hồi kèm chiếc quạt trần lắc kêu cọt kẹt khiến các bạn ngồi dưới lo lắng!',
      choices: [
        { label: 'Ra công tắc tắt ngay đèn/quạt lỗi & mở rộng cửa sổ', desc: '+5 Uy tín, +3 Tinh thần', effect: { quality: 2, reputation: 5, morale: 3 }, note: 'Ưu tiên an toàn số 1! Lớp sáng sủa tự nhiên và yên tâm học tiếp.' },
        { label: 'Cho dãy bàn dưới dồn ghế sang chỗ sáng an toàn', desc: '+3 Tinh thần, +3 Chất lượng', effect: { quality: 3, reputation: 3, morale: 3 }, note: 'Các bạn nhanh chóng ổn định chỗ ngồi mới an toàn.' },
        { label: 'Nhờ lớp phó báo bác lao công sang sửa ngay giờ ra chơi', desc: '+4 Uy tín, +2 Chất lượng', effect: { quality: 2, reputation: 4, morale: 1 }, note: 'Sự cố được ghi nhận xử lý kịp thời không ảnh hưởng tiết sau.' }
      ]
    },
    {
      id: 'chair_tip',
      cue: 'mid_chair_tip',
      hasBubbles: true,
      title: 'Bập bênh ghế ngã bật ngửa giữa lớp!',
      text: 'Một học sinh thích bập bênh hai chân ghế sau trượt chân ngã rầm xuống sàn khiến cả lớp giật bắn mình!',
      choices: [
        { label: 'Hỏi thăm xem có đau không rồi nhắc nghiêm tật ngồi bập bênh', desc: '+4 Uy tín, +4 Tinh thần', effect: { quality: 1, reputation: 4, morale: 4 }, note: 'May mắn chỉ ê nhẹ, cậu bạn ngại ngùng hứa từ nay ngồi ngay ngắn.' },
        { label: 'Phạt đứng cuối lớp 5 phút cho tỉnh táo rút kinh nghiệm', desc: '+4 Uy tín, +2 Chất lượng, -2 Tinh thần', effect: { quality: 2, reputation: 4, morale: -2 }, standPunish: true, note: 'Đã phạt đứng nghiêm góc cuối lớp để chấn chỉnh an toàn lớp học!' },
        { label: 'Nhắc chung cả lớp giữ an toàn bàn ghế trong giờ học', desc: '+3 Chất lượng, +2 Uy tín', effect: { quality: 3, reputation: 2, morale: 1 }, note: 'Cả lớp đồng loạt chỉnh ghế ngồi thẳng lưng cực nghiêm túc.' }
      ]
    },
    {
      id: 'hidden_earbud',
      inspectCue: 'mid_suspect_earbud',
      catchCue: 'mid_catch_earbud',
      suspectPrompt: 'Bạn thấy một học sinh ngồi rất ngay ngắn nhưng cứ lắc lư đầu nhẹ theo nhịp nhạc! Chạm dấu ! để đi xuống kiểm tra!',
      title: 'Đeo tai nghe không dây giấu sau tóc!',
      text: 'Đến sát bên cạnh, bạn phát hiện một chiếc tai nghe không dây màu đen gắn sát bên tai đang phát nhạc!',
      choices: [
        { label: 'Yêu cầu tháo tai nghe cất vào cặp & nhắc nghiêm', desc: '+4 Chất lượng, +4 Uy tín', effect: { quality: 4, reputation: 4, morale: 0 }, note: 'Học sinh giật mình tháo tai nghe cất ngay và ghi chép bài nghiêm túc.' },
        { label: 'Gọi bất ngờ đứng dậy lặp lại công thức vừa giảng', desc: '+3 Chất lượng, +3 Uy tín, +2 Tinh thần', effect: { quality: 3, reputation: 3, morale: 2 }, note: 'Pha kiểm tra bất ngờ làm cả lớp tập trung cao độ 100%!' },
        { label: 'Tịch thu tai nghe đến cuối buổi trả lại & ghi SĐB', desc: '+6 Uy tín, -3 Tinh thần', effect: { quality: 2, reputation: 6, morale: -3 }, note: 'Lập lại trật tự thép, không ai dám lơ là trong giờ Toán nữa!' }
      ]
    },
    // ===== 16 TÌNH HUỐNG GIỮA GIỜ MỚI (GG15 – GG30 -> ĐỦ TRÒN 30 TÌNH HUỐNG!) =====
    {
      id: 'secret_snack',
      inspectCue: 'mid_suspect_snack',
      catchCue: 'mid_catch_snack',
      suspectPrompt: 'Một học sinh cứ cúi xuống hộc bàn rồi phồng má nhai lén! Chạm dấu ! để đi xuống kiểm tra!',
      title: 'Lén ăn bánh snack giấu trong hộc bàn!',
      text: 'Đi xuống tận bàn, bạn thấy gói bánh snack đỏ đang mở sẵn ngay trong ngăn bàn cùng mấy mảnh vụn!',
      choices: [
        { label: 'Thu gói bánh để lên bàn GV, hết tiết trả lại', desc: '+3 Chất lượng, +4 Uy tín', effect: { quality: 3, reputation: 4, morale: 0 }, note: 'Học sinh ngại ngùng nộp gói bánh và quay lại chép bài ngay.' },
        { label: 'Nhắc nhẹ cất sâu vào cặp & dọn sạch vụn bánh', desc: '+2 Chất lượng, +3 Tinh thần', effect: { quality: 2, reputation: 2, morale: 3 }, note: 'Cả bàn cười trừ tự giác cất đồ ăn và học ngoan.' },
        { label: 'Ghi tên Sổ Đầu Bài tội ăn vặt trong giờ', desc: '+5 Uy tín, -2 Tinh thần', effect: { quality: 2, reputation: 5, morale: -2 }, note: 'Nội quy lớp được giữ nghiêm, không còn tiếng nhai sột soạt.' }
      ]
    },
    {
      id: 'comic_book',
      inspectCue: 'mid_suspect_comic',
      catchCue: 'mid_catch_comic',
      suspectPrompt: 'Một học sinh nhìn vào sách giáo khoa Toán mà cứ tủm tỉm cười một mình! Chạm dấu ! để đi xuống kiểm tra!',
      title: 'Kẹp truyện tranh đọc lén trong sách Toán!',
      text: 'Bạn xuống sau lưng phát hiện một cuốn truyện tranh bìa màu được kẹp cực khéo bên trong trang sách giáo khoa Toán!',
      choices: [
        { label: 'Thu giữ truyện đến cuối giờ & nhắc học sinh đọc lại đề bài', desc: '+4 Chất lượng, +4 Uy tín', effect: { quality: 4, reputation: 4, morale: 0 }, note: 'Cậu bạn giật mình nộp truyện và bắt đầu bấm máy giải Toán.' },
        { label: 'Hỏi vui: "Nhân vật trong truyện có giải được tích phân này không?"', desc: '+4 Tinh thần, +3 Chất lượng', effect: { quality: 3, reputation: 2, morale: 4 }, note: 'Cả lớp bật cười vui vẻ, học sinh tự giác cất truyện vào cặp.' },
        { label: 'Ghi tên vào Sổ Đầu Bài cảnh cáo nghiêm khắc', desc: '+5 Uy tín, -3 Tinh thần', effect: { quality: 2, reputation: 5, morale: -3 }, note: 'Cả lớp lập tức ngồi thẳng lưng tập trung 100%.' }
      ]
    },
    {
      id: 'pencil_case_drop',
      cue: 'mid_pencil_drop',
      hasBubbles: true,
      title: 'Rơi hộp bút sắt kêu loảng xoảng giữa lớp!',
      text: 'Chiếc hộp bút kim loại trượt khỏi mép bàn rơi rầm xuống sàn, bút thước văng tung tóe khắp lối đi khiến cả lớp giật mình!',
      choices: [
        { label: 'Cho 15 giây nhặt gọn rồi cười nhẹ tiếp tục bài giảng', desc: '+3 Tinh thần, +3 Chất lượng', effect: { quality: 3, reputation: 2, morale: 3 }, note: 'Các bạn xung quanh phụ nhặt nhanh, tiết học mượt mà trở lại.' },
        { label: 'Nhắc cả lớp để dụng cụ học tập gọn vào giữa bàn', desc: '+3 Uy tín, +2 Chất lượng', effect: { quality: 2, reputation: 3, morale: 1 }, note: 'Mọi bàn đều chỉnh lại hộp bút gọn gàng hơn.' },
        { label: 'Tranh thủ đọc tiếp công thức để không đứt mạch tư duy', desc: '+4 Chất lượng, +1 Uy tín', effect: { quality: 4, reputation: 1, morale: 0 }, note: 'Không mất giây nào, cả lớp nhanh chóng quay lên bảng.' }
      ]
    },
    {
      id: 'loud_sneeze',
      cue: 'mid_loud_sneeze',
      hasBubbles: true,
      title: 'Hắt xì liên hoàn 3 tiếng cực to giữa tiết!',
      text: 'Giữa lúc cả lớp đang im phăng phắc nghe giảng, một bạn bàn giữa bất ngờ hắt xì 3 tiếng vang dội làm cả lớp bật cười!',
      choices: [
        { label: 'Cười hiền hỏi thăm bạn có bị cảm lạnh không rồi giảng tiếp', desc: '+5 Tinh thần, +3 Uy tín', effect: { quality: 1, reputation: 3, morale: 5 }, note: 'Không khí lớp ấm áp vui vẻ, bạn học sinh cảm ơn rồi chép bài tiếp.' },
        { label: 'Nhắc bạn che miệng bằng khăn giấy và giữ trật tự lớp', desc: '+3 Uy tín, +3 Chất lượng', effect: { quality: 3, reputation: 3, morale: 1 }, note: 'Cả lớp hết cười ồn và tập trung ngay vào bài Toán.' },
        { label: 'Gõ thước nhẹ lên bàn kéo lại sự chú ý của cả lớp', desc: '+4 Chất lượng, +2 Uy tín', effect: { quality: 4, reputation: 2, morale: -1 }, note: 'Lớp lập tức yên lặng trở lại sau 3 giây.' }
      ]
    },
    {
      id: 'whisper_backrow',
      cue: 'mid_whisper_back',
      hasBubbles: true,
      title: 'Bàn cuối tụm đầu thì thầm bàn chuyện game!',
      text: 'Hai bàn cuối liên tục ngoái đầu sang nhau bàn chiến thuật leo rank tối nay làm khu vực cuối lớp ồn rì rầm!',
      choices: [
        { label: 'Gọi đích danh một bạn bàn cuối đứng dậy giải câu đang viết trên bảng', desc: '+4 Chất lượng, +4 Uy tín', effect: { quality: 4, reputation: 4, morale: 0 }, note: 'Bị gọi bất ngờ, cả nhóm bàn cuối giật mình im phăng phắc mở vở!' },
        { label: 'Đi xuống cuối lớp giảng bài ngay cạnh bàn các em', desc: '+5 Chất lượng, +3 Uy tín', effect: { quality: 5, reputation: 3, morale: 1 }, note: 'Sự hiện diện ngay sau lưng khiến cả tổ cuối chăm chú ghi chép hẳn.' },
        { label: 'Phạt tách nhóm, chuyển 1 bạn lên bàn đầu ngồi đến hết tiết', desc: '+5 Uy tín, -2 Tinh thần', effect: { quality: 3, reputation: 5, morale: -2 }, note: 'Cả khu vực cuối lớp lập tức trở lại trật tự tuyệt đối.' }
      ]
    },
    {
      id: 'nosebleed',
      inspectCue: 'mid_suspect_nosebleed',
      catchCue: 'mid_catch_nosebleed',
      hasBubbles: true,
      suspectPrompt: 'Một học sinh bàn trên đột nhiên cúi đầu lấy khăn giấy chấm mũi! Chạm dấu ! để xuống kiểm tra ngay!',
      title: 'Học sinh bị chảy máu cam do trời nóng!',
      text: 'Trời oi bức khiến học sinh bị chảy máu cam nhẹ, bạn ngồi cạnh đang lo lắng đỡ giúp.',
      choices: [
        { label: 'Hướng dẫn cúi nhẹ về trước, kẹp cánh mũi và cho bạn đưa xuống Y tế', desc: '+6 Uy tín, +4 Tinh thần', effect: { quality: 1, reputation: 6, morale: 4 }, note: 'Xử lý sơ cứu cực chuẩn y khoa! Cả lớp và phụ huynh rất yên tâm.' },
        { label: 'Nhờ lớp phó lấy khăn lạnh chườm sống mũi & cho ngồi nghỉ thoáng mát', desc: '+4 Uy tín, +3 Tinh thần', effect: { quality: 2, reputation: 4, morale: 3 }, note: 'Máu cam cầm nhanh sau vài phút, học sinh ổn định sức khỏe.' },
        { label: 'Nhắn ngay cô Y tế lên đón em xuống phòng nghỉ', desc: '+5 Uy tín, +2 Chất lượng', effect: { quality: 2, reputation: 5, morale: 2 }, note: 'Cô Y tế kịp thời hỗ trợ, tiết học vẫn diễn ra trơn tru.' }
      ]
    },
    {
      id: 'pen_ink_explode',
      cue: 'mid_ink_spill',
      hasBubbles: true,
      title: 'Bút bi chảy mực xanh lem đầy tay và vở!',
      text: 'Cây bút bi bị vỡ ngòi làm mực xanh đậm loang đầy trang vở và dính kín mấy đầu ngón tay học sinh!',
      choices: [
        { label: 'Cho em ra vòi nước hành lang rửa tay nhanh 2 phút & mượn bút dự phòng', desc: '+4 Tinh thần, +3 Uy tín', effect: { quality: 2, reputation: 3, morale: 4 }, note: 'Em ấy rửa sạch tay quay lại chép bài gọn gàng không lem vở nữa.' },
        { label: 'Đưa khăn giấy lau tạm tại chỗ rồi giảng tiếp bài chính', desc: '+3 Chất lượng, +2 Uy tín', effect: { quality: 3, reputation: 2, morale: 1 }, note: 'Xử lý gọn nhẹ, không bị bỏ lỡ đoạn công thức quan trọng.' },
        { label: 'Cho em xem vở bạn cùng bàn chụp lại cuối tiết để đỡ rối', desc: '+3 Chất lượng, +2 Tinh thần', effect: { quality: 3, reputation: 2, morale: 2 }, note: 'Hai bạn phối hợp nhịp nhàng, bài vở vẫn đầy đủ.' }
      ]
    },
    {
      id: 'rubik_under_desk',
      inspectCue: 'mid_suspect_rubik',
      catchCue: 'mid_catch_rubik',
      suspectPrompt: 'Nghe tiếng xoay lạch cạch đều đều phát ra từ một bàn học sinh! Chạm dấu ! để đi xuống kiểm tra!',
      title: 'Lén xoay khối Rubik 3x3 dưới gầm bàn!',
      text: 'Bạn xuống tận nơi thấy học sinh đang xoay khối Rubik đầy màu sắc cực điêu luyện ngay dưới ngăn bàn!',
      choices: [
        { label: 'Tạm giữ khối Rubik đến cuối tiết & liên hệ sang bài Toán Tổ hợp', desc: '+4 Chất lượng, +4 Tinh thần, +3 Uy tín', effect: { quality: 4, reputation: 3, morale: 4 }, note: 'Màn lồng ghép số hoán vị khối Rubik khiến cả lớp tròn mắt thích thú!' },
        { label: 'Yêu cầu cất ngay vào cặp & gọi lên bảng làm 1 câu ví dụ', desc: '+4 Chất lượng, +4 Uy tín', effect: { quality: 4, reputation: 4, morale: 0 }, note: 'Học sinh cất Rubik ngay và giải bài trên bảng rất tập trung.' },
        { label: 'Thu Rubik & ghi nhắc nhở vào Sổ Đầu Bài', desc: '+5 Uy tín, -2 Tinh thần', effect: { quality: 2, reputation: 5, morale: -2 }, note: 'Hết sạch tiếng lạch cạch, lớp học lại yên tĩnh.' }
      ]
    },
    {
      id: 'rain_gust_papers',
      cue: 'mid_wind_papers',
      hasBubbles: true,
      title: 'Gió lớn thổi bay tung tóe giấy nháp dãy cửa sổ!',
      text: 'Một cơn gió giật mạnh lùa qua khung cửa sổ trái hất hàng loạt tờ giấy nháp và phiếu bài tập bay lả tả khắp phòng!',
      choices: [
        { label: 'Cho lớp 20 giây nhặt lại phiếu & khép hờ cánh cửa sổ trái', desc: '+3 Tinh thần, +4 Uy tín', effect: { quality: 2, reputation: 4, morale: 3 }, note: 'Mọi tờ phiếu được gom đủ lại, cửa sổ khép hờ hết bị gió giật.' },
        { label: 'Dặn cả lớp lấy hộp bút hoặc sách đè lên góc phiếu học tập', desc: '+3 Chất lượng, +3 Uy tín', effect: { quality: 3, reputation: 3, morale: 2 }, note: 'Mẹo nhỏ hiệu quả tức thì, lớp vẫn giữ được luồng gió mát.' },
        { label: 'Chiếu đề trực tiếp lên bảng cho khỏi cần cầm tờ phiếu rời', desc: '+4 Chất lượng, +2 Tinh thần', effect: { quality: 4, reputation: 2, morale: 2 }, note: 'Cả lớp nhìn thẳng lên bảng giải bài cực kỳ tập trung.' }
      ]
    },
    {
      id: 'sleeping_snore',
      cue: 'mid_snore_sleep',
      hasBubbles: true,
      title: 'Học sinh bàn cuối ngủ gục ngáy khò khò!',
      text: 'Giữa tiết Toán yên tĩnh, cậu bạn bàn cuối gục hẳn mặt xuống cánh tay ngáy đều đều làm mấy bàn bên cạnh cười khúc khích!',
      choices: [
        { label: 'Gọi nhẹ tỉnh dậy, cho ra rửa mặt 1 phút rồi quay lại học', desc: '+4 Tinh thần, +3 Uy tín, +2 Chất lượng', effect: { quality: 2, reputation: 3, morale: 4 }, note: 'Rửa mặt nước mát xong cậu bạn tỉnh táo hẳn và chép bài rất chăm.' },
        { label: 'Đứng cạnh bàn vỗ vai nhắc dậy đọc lại định lý trên bảng', desc: '+4 Chất lượng, +4 Uy tín', effect: { quality: 4, reputation: 4, morale: 0 }, note: 'Pha đánh thức cực ngầu giúp cả dãy cuối tỉnh ngủ đồng loạt!' },
        { label: 'Phạt đứng tại chỗ 5 phút để chống buồn ngủ', desc: '+4 Uy tín, +2 Chất lượng, -2 Tinh thần', effect: { quality: 2, reputation: 4, morale: -2 }, standPunish: true, note: 'Đứng thẳng 5 phút giúp em hết cơn buồn ngủ ngay lập tức.' }
      ]
    },
    {
      id: 'wrong_bell',
      cue: 'mid_false_bell',
      hasBubbles: true,
      title: 'Chuông báo tiết bị lỗi kêu nhầm giữa giờ!',
      text: 'Mới phút 22 mà hệ thống chuông trường bỗng reo inh ỏi khiến nửa lớp tưởng hết tiết vội vã gấp sách đứng dậy!',
      choices: [
        { label: 'Cười to: "Đồng hồ mới 22 phút thôi, chuông trêu lớp mình đấy!"', desc: '+5 Tinh thần, +3 Chất lượng', effect: { quality: 3, reputation: 2, morale: 5 }, note: 'Cả lớp bật cười ồ ngồi xuống mở vở học tiếp cực vui!' },
        { label: 'Ra hiệu im lặng, gõ bảng kéo lại nhịp tập trung ngay lập tức', desc: '+4 Chất lượng, +4 Uy tín', effect: { quality: 4, reputation: 4, morale: 0 }, note: 'Lớp lập tức ổn định lại vị trí chỉ sau 5 giây.' },
        { label: 'Tận dụng 30 giây cho cả lớp vươn vai giãn cơ rồi tiếp tục', desc: '+4 Tinh thần, +3 Uy tín', effect: { quality: 2, reputation: 3, morale: 4 }, note: 'Nửa sau tiết học cả lớp tỉnh táo và hăng hái gấp đôi.' }
      ]
    },
    {
      id: 'ruler_sword',
      cue: 'mid_ruler_duel',
      hasBubbles: true,
      title: 'Hai cậu bạn bàn dưới lấy thước kẻ đấu kiếm!',
      text: 'Nhân lúc bạn vừa quay lên bảng viết công thức, hai cậu bạn bàn đôi giơ thước nhựa đập nhau cạch cạch đùa nghịch!',
      choices: [
        { label: 'Gọi ngay cả hai bạn lên bảng vẽ hình không gian bằng chính cây thước đó', desc: '+4 Chất lượng, +4 Uy tín, +3 Tinh thần', effect: { quality: 4, reputation: 4, morale: 3 }, note: 'Hình phạt siêu duyên khiến cả lớp cười ồ, hai bạn nghiêm túc vẽ hình chuẩn đẹp!' },
        { label: 'Thu thước đặt lên bàn GV đến hết giờ & nhắc nhở nghiêm', desc: '+4 Uy tín, +3 Chất lượng', effect: { quality: 3, reputation: 4, morale: -1 }, note: 'Hai cậu bạn xịu mặt xin lỗi và ngồi thẳng lưng chép bài.' },
        { label: 'Phạt đứng cuối lớp 5 phút để chấn chỉnh kỷ luật', desc: '+5 Uy tín, -3 Tinh thần', effect: { quality: 2, reputation: 5, morale: -3 }, standPunish: true, note: 'Đã lập lại trật tự nghiêm khắc trong phòng học.' }
      ]
    },
    {
      id: 'doodle_mirror',
      inspectCue: 'mid_suspect_mirror',
      catchCue: 'mid_catch_mirror',
      suspectPrompt: 'Có vệt sáng phản chiếu lấp lánh hắt lên trần nhà từ một bàn học sinh! Chạm dấu ! để đi xuống kiểm tra!',
      title: 'Lén cầm gương mini soi mặt chỉnh tóc trong giờ!',
      text: 'Bạn xuống tận bàn bắt gặp học sinh đang giấu chiếc gương tròn nhỏ trong lòng bàn tay chăm chú chỉnh tóc mái!',
      choices: [
        { label: 'Nhắc nhẹ: "Tóc đẹp rồi, giờ nhìn lên bảng cho công thức cũng đẹp nhé!"', desc: '+5 Tinh thần, +3 Chất lượng', effect: { quality: 3, reputation: 2, morale: 5 }, note: 'Bạn học sinh đỏ mặt cười ngại cất gương ngay và chăm chú học bài!' },
        { label: 'Tạm thu chiếc gương đặt trên bàn GV đến hết tiết trả lại', desc: '+4 Uy tín, +3 Chất lượng', effect: { quality: 3, reputation: 4, morale: 0 }, note: 'Không còn ánh sáng hắt trần nữa, cả bàn tập trung học Toán.' },
        { label: 'Ghi nhắc nhở vào sổ theo dõi tác phong học sinh', desc: '+5 Uy tín, -2 Tinh thần', effect: { quality: 2, reputation: 5, morale: -2 }, note: 'Kỷ luật lớp được duy trì chặt chẽ.' }
      ]
    },
    {
      id: 'projector_flicker',
      cue: 'mid_proj_glitch',
      hasBubbles: true,
      title: 'Màn chiếu chập chờn nhảy sọc xanh giữa bài giảng!',
      text: 'Tia sáng từ máy chiếu trên trần nhấp nháy liên tục rồi màn chiếu nhảy sọc xanh mất sạch slide công thức!',
      choices: [
        { label: 'Tắt máy chiếu gọn lẹ, chuyển sang viết phấn bảng không mất nhịp', desc: '+5 Chất lượng, +5 Uy tín', effect: { quality: 5, reputation: 5, morale: 1 }, note: 'Bản lĩnh giáo viên kỳ cựu — bài giảng bằng phấn bảng còn cuốn hơn cả slide!' },
        { label: 'Nhờ lớp phó chỉnh lại đầu cáp trên bàn GV trong 15 giây', desc: '+3 Chất lượng, +3 Uy tín', effect: { quality: 3, reputation: 3, morale: 2 }, note: 'Hình ảnh slide lên sắc nét trở lại chỉ sau vài giây.' },
        { label: 'Cho lớp mở sách giáo khoa theo dõi mục tương ứng trong lúc chờ', desc: '+3 Chất lượng, +2 Tinh thần', effect: { quality: 3, reputation: 2, morale: 2 }, note: 'Học sinh tự đọc sách rất chủ động, không bị gián đoạn kiến thức.' }
      ]
    },
    {
      id: 'hallway_laughter',
      cue: 'mid_hallway_run',
      hasBubbles: true,
      title: 'Nhóm học sinh lớp khác chạy đùa ầm ĩ ngoài hành lang!',
      text: 'Hai học sinh lớp bên cạnh rượt đuổi cười nói ồn ào chạy vụt qua trước cửa lớp khiến cả dãy bàn ngoài ngoái cổ ra xem!',
      choices: [
        { label: 'Bước ra cửa nhắc nhở nhẹ nhàng giữ trật tự hành lang rồi đóng hé cửa', desc: '+5 Uy tín, +3 Chất lượng', effect: { quality: 3, reputation: 5, morale: 1 }, note: 'Hành lang lập tức im ắng trở lại, lớp mình quay về bài giảng ngay.' },
        { label: 'Gọi 1 câu hỏi nhanh kéo ánh mắt cả lớp quay lại bảng xanh', desc: '+4 Chất lượng, +3 Tinh thần', effect: { quality: 4, reputation: 2, morale: 3 }, note: 'Cả lớp nhanh chóng quên chuyện ngoài hành lang để tranh trả lời!' },
        { label: 'Nhờ bạn ngồi gần cửa ra khép cánh cửa lại cho yên tĩnh', desc: '+3 Chất lượng, +3 Uy tín', effect: { quality: 3, reputation: 3, morale: 1 }, note: 'Cánh cửa khép lại giúp không gian học tập tách biệt hẳn tiếng ồn.' }
      ]
    },
    {
      id: 'casio_low_bat',
      cue: 'mid_casio_dead',
      hasBubbles: true,
      title: 'Máy tính Casio hết pin tắt ngóm giữa bài mẫu!',
      text: 'Đúng lúc cả lớp đang thực hành bấm nghiệm hệ phương trình, một bạn giơ chiếc máy Casio màn hình đen thui lên cầu cứu!',
      choices: [
        { label: 'Cho mượn máy Casio dự phòng của GV & chỉ mẹo đặt dưới nắng sạc pin mặt trời', desc: '+4 Chất lượng, +5 Tinh thần, +3 Uy tín', effect: { quality: 4, reputation: 3, morale: 5 }, note: 'Học sinh reo lên cảm ơn vì vừa có máy bấm vừa biết thêm mẹo pin năng lượng mặt trời!' },
        { label: 'Sắp xếp em dùng chung máy với bạn ngồi cùng bàn trong tiết này', desc: '+3 Chất lượng, +3 Uy tín', effect: { quality: 3, reputation: 3, morale: 2 }, note: 'Hai bạn chia sẻ máy nhịp nhàng, bấm đủ mọi câu ví dụ.' },
        { label: 'Hướng dẫn em cách tính nhẩm tay không cần máy cho dạng bài này', desc: '+5 Chất lượng, +3 Uy tín', effect: { quality: 5, reputation: 3, morale: 1 }, note: 'Cả lớp thích thú học thêm cách nhẩm nhanh phòng khi thi máy hết pin!' }
      ]
    }
  ];

  // HỘI THOẠI BONG BÓNG NGẪU NHIÊN TRONG PHÒNG GIÁO VIÊN / HỘI ĐỒNG
  const STAFFROOM_CHATTER = [
    'Lớp 11A dạo này giải Hình học không gian tiến bộ ghê!',
    'Trưa nay căn-tin có món sườn xào chua ngọt ngon lắm!',
    'Cổng nhập điểm sáng giờ lại xoay vòng tròn rồi...',
    'Ai uống cà phê sữa đá không để mình đặt ship chung?',
    'Đề Toán giữa kỳ năm nay có câu ứng dụng thực tế hay lắm!',
    'Chồng bài 3 lớp của mình cao gần đụng đèn bàn rồi...',
    'Tuần sau nhớ nộp lịch báo giảng điện tử trước Thứ 6 nhé!',
    'Lớp mình sáng nay vừa có đứa vẽ chibi mình trong vở nháp!',
    'Mới tậu cây bút đỏ ngòi trơn chấm sướng tay hẳn!',
    'Trời nắng quá, chiều nay đứng lớp chắc tốn bình nước!'
  ];

  const SATURDAY_EVENTS = {
    deptMeeting: {
      title: 'Sáng Thứ 7: Họp Tổ Chuyên Môn Toán',
      icon: 'book',
      speaker: 'Tổ trưởng Tổ Toán',
      dialogue: 'Hôm nay tổ Toán chúng ta thống nhất ma trận đề kiểm tra và chia sẻ phương pháp giúp các em đỡ sợ Hình không gian nhé!',
      text: 'Cả tổ Toán quây quần trao đổi kinh nghiệm giảng dạy và thống nhất kế hoạch chuyên môn.',
      choices: [
        {
          label: 'Chủ động đề xuất bộ phiếu ôn trắc nghiệm trực quan',
          effect: { energy: -10, morale: 4, reputation: 7 },
          result: 'Tổ trưởng và các đồng nghiệp vỗ tay tán thưởng ý tưởng thiết thực của bạn!'
        },
        {
          label: 'Lắng nghe, ghi chép đầy đủ biên bản chuyên môn',
          effect: { energy: -10, reputation: 5 },
          result: 'Cuộc họp gọn gàng, bạn nắm rõ toàn bộ tiến độ chuyên môn.'
        }
      ]
    },
    chillWeekend: {
      title: 'Cuối tuần tuyệt vời ở nhà!',
      icon: 'chill',
      speaker: 'Không gian ban công cuối tuần',
      dialogue: 'Không chuông trống, không KHDH, không họp hành — chỉ có nắng ấm, cà phê thơm và tiếng đĩa than êm ái!',
      text: 'Thứ 7 trống lịch họp! Bạn tự động hồi phục lớn (+40 Thể lực, +30 Tinh thần). Hãy chọn 1 hoạt động chill:',
      autoRecover: { energy: 40, morale: 30 },
      choices: [
        {
          label: 'Đi cà phê ngắm phố (-40.000đ | +12 Tinh thần, Buff Hứng khởi)',
          cost: 40000,
          effect: { morale: 12 },
          buff: 'inspired',
          result: 'Một buổi sáng thảnh thơi tuyệt đẹp! Tinh thần bạn phơi phới cho tuần mới.'
        },
        {
          label: 'Đọc sách & nghe nhạc nhẹ (+10 Tinh thần, +3% Chất lượng)',
          effect: { morale: 10, quality: 3 },
          buff: 'inspired',
          result: 'Bạn tìm thêm được nhiều bài toán thực tế thú vị cho tuần tới.'
        },
        {
          label: 'Ngủ nướng tới trưa (+15 Thể lực, Xóa sạch mệt mỏi)',
          effect: { energy: 15, morale: 6 },
          buff: 'refreshed',
          result: 'Giấc ngủ sâu nhất cả tháng! Cơ thể bạn được sạc đầy 100% pin.'
        }
      ]
    }
  };

  const EXAM_PROCTOR_EVENTS = [
    {
      title: 'Kiểm tra phòng thi & phát đề',
      speaker: 'Giám thị 2',
      dialogue: 'Sắp đến giờ bóc niêm phong đề Toán rồi, mình kiểm tra số báo danh và máy tính cầm tay của các em nhé!',
      text: 'Bạn rà soát giấy báo dự thi, máy tính Casio và yêu cầu thí sinh cất toàn bộ tài liệu lên bàn đầu trước giờ làm bài.',
      choices: [
        {
          label: 'Kiểm tra kỹ từng bàn & nhắc quy chế nhẹ nhàng để thí sinh bình tĩnh',
          effect: { energy: -5, reputation: 4, morale: 2 },
          result: 'Phòng thi trật tự, tâm lý các em rất ổn định trước khi bắt đầu tính giờ.'
        },
        {
          label: 'Kiểm tra nhanh rồi phát đề sớm đúng hiệu lệnh trống',
          effect: { energy: -3, reputation: 2 },
          result: 'Đề thi được phát gọn gàng đúng giờ quy định.'
        }
      ]
    },
    {
      title: 'Phát hiện thí sinh ngó bài bàn bên',
      speaker: 'Giám thị phòng thi',
      dialogue: 'Em ở bàn 3 tập trung vào bài làm của mình, không quay sang trao đổi với bạn nhé!',
      text: 'Giữa giờ thi, bạn nhận thấy một thí sinh đang liếc mắt sang tờ nháp của bạn ngồi kế bên.',
      choices: [
        {
          label: 'Đi xuống đứng cạnh bàn nhắc nhở nghiêm túc, không gây ồn phòng thi',
          effect: { energy: -5, reputation: 4 },
          result: 'Thí sinh lập tức ngồi thẳng làm bài nghiêm túc, phòng thi giữ trọn kỷ luật.'
        },
        {
          label: 'Lập biên bản cảnh cáo ngay trước cả phòng',
          effect: { energy: -4, reputation: 2, morale: -3 },
          result: 'Kỷ luật được siết chặt nhưng không khí phòng thi hơi căng thẳng.'
        }
      ]
    },
    {
      title: 'Thu bài & niêm phong xấp bài thi Học kỳ',
      speaker: 'Thư ký Hội đồng thi',
      dialogue: 'Đã hết giờ làm bài! Đề nghị giám thị kiểm đủ số tờ giấy thi, ký tên và nhận xấp bài phân công chấm về nhé!',
      text: 'Hồi trống báo hết giờ vang lên. Bạn thu đủ bài, kiểm đếm số tờ và nhận xấp bài thi Học kỳ về chấm ngay từ tối nay.',
      choices: [
        {
          label: 'Kiểm đếm kỹ từng tờ theo đúng thứ tự SBD rồi ký niêm phong',
          effect: { energy: -4, reputation: 4, morale: 2 },
          result: 'Hội đồng thi khen bạn làm hồ sơ phòng thi cực chuẩn chỉnh. Xấp bài thi Học kỳ đã sẵn sàng trên bàn!'
        },
        {
          label: 'Thu nhanh xấp bài cho kịp giờ tan ca về nhà chấm sớm',
          effect: { energy: -2, reputation: 2 },
          result: 'Bạn gói gọn xấp bài thi Học kỳ mang về nhà tranh thủ chấm ngay tối nay!'
        }
      ]
    }
  ];

  // ===== NỘI DUNG HỌC KỲ 2+: BỒI DƯỠNG HSG, TẾT NGUYÊN ĐÁN, LÌ XÌ & HỘI TRẠI 26/3 =====
  const HSG_TOPICS = [
    {
      title: 'Chuyên đề Bất đẳng thức & Cực trị Olympiad',
      lemma: {
        q: 'Bước 1 — Chọn Bổ đề nền tảng chuẩn cho chuyên đề:',
        opts: [
          { text: 'BĐT AM-GM (Cô-si) & Cauchy-Schwarz dạng phân thức (Engel)', ok: true },
          { text: 'Quy tắc đổi dấu tam thức bậc nhất cơ bản', ok: false },
          { text: 'Bảng giá trị lượng giác các góc 30°, 45°, 60°', ok: false }
        ]
      },
      technique: {
        q: 'Bước 2 — Chọn Kỹ thuật đột phá cho đội tuyển HSG:',
        opts: [
          { text: 'Điểm rơi giả định, đồng bậc hóa & chọn hệ số bất định', ok: true },
          { text: 'Thay thử từng số nguyên từ 1 đến 5 vào máy tính', ok: false },
          { text: 'Kẻ bảng biến thiên hàm bậc nhất', ok: false }
        ]
      },
      problem: {
        q: 'Bước 3 — Chọn Bài toán chọn lọc cấp Tỉnh phù hợp:',
        opts: [
          { text: 'Cho a,b,c > 0 thỏa abc = 1. Chứng minh Σ 1/(a³ + b³ + 1) ≤ 1', ok: true },
          { text: 'Giải phương trình 2x + 4 = 10 trên tập số thực', ok: false },
          { text: 'Tính chu vi hình chữ nhật cạnh 5cm và 8cm', ok: false }
        ]
      }
    },
    {
      title: 'Chuyên đề Tổ hợp & Nguyên lý Bất biến',
      lemma: {
        q: 'Bước 1 — Chọn Bổ đề nền tảng chuẩn cho chuyên đề:',
        opts: [
          { text: 'Nguyên lý Dirichlet (Chuồng bồ câu) & song ánh đếm hai cách', ok: true },
          { text: 'Công thức nghiệm thu gọn của phương trình bậc hai', ok: false },
          { text: 'Định lý Pytago trong tam giác vuông', ok: false }
        ]
      },
      technique: {
        q: 'Bước 2 — Chọn Kỹ thuật đột phá cho đội tuyển HSG:',
        opts: [
          { text: 'Tô màu bàn cờ, xây dựng đại lượng bất biến & đơn biến', ok: true },
          { text: 'Bấm trực tiếp phím SHIFT+SOLVE trên máy Casio', ok: false },
          { text: 'Vẽ đồ thị Parabol bằng thước nhựa', ok: false }
        ]
      },
      problem: {
        q: 'Bước 3 — Chọn Bài toán chọn lọc cấp Tỉnh phù hợp:',
        opts: [
          { text: 'Chứng minh trong 101 số nguyên dương bất kỳ luôn chọn được 2 số có hiệu chia hết 100', ok: true },
          { text: 'Tính C(5,2) bằng công thức sách giáo khoa', ok: false },
          { text: 'Đổi góc 60 độ sang đơn vị radian', ok: false }
        ]
      }
    },
    {
      title: 'Chuyên đề Dãy số & Giới hạn nâng cao',
      lemma: {
        q: 'Bước 1 — Chọn Bổ đề nền tảng chuẩn cho chuyên đề:',
        opts: [
          { text: 'Định lý Weierstrass (dãy đơn điệu bị chặn) & định lý kẹp', ok: true },
          { text: 'Quy tắc cộng hai phân số cùng mẫu số', ok: false },
          { text: 'Công thức diện tích hình tròn S = πR²', ok: false }
        ]
      },
      technique: {
        q: 'Bước 2 — Chọn Kỹ thuật đột phá cho đội tuyển HSG:',
        opts: [
          { text: 'Sai phân tuyến tính, quy nạp mạnh & xét dãy phụ hội tụ', ok: true },
          { text: 'Lập bảng thống kê chiều cao học sinh trong lớp', ok: false },
          { text: 'Đo độ dài cạnh bằng thước kẻ milimet', ok: false }
        ]
      },
      problem: {
        q: 'Bước 3 — Chọn Bài toán chọn lọc cấp Tỉnh phù hợp:',
        opts: [
          { text: 'Cho u₁ = 2, uₙ₊₁ = (uₙ² + 2)/(2uₙ). Chứng minh dãy hội tụ và tìm lim uₙ', ok: true },
          { text: 'Tìm số hạng thứ 3 của cấp số cộng u₁ = 1, d = 2', ok: false },
          { text: 'Tính giá trị sin 90° + cos 0°', ok: false }
        ]
      }
    }
  ];

  const LIXI_RIDDLES = [
    {
      student: 'Minh Anh',
      wish: 'Chúc thầy/cô năm mới sức khỏe dồi dào, bảng xanh phấn trắng luôn rộn tiếng cười!',
      question: 'Đố vui Khai xuân: Số nguyên tố chẵn duy nhất trong Toán học là số nào?',
      opts: ['Số 2', 'Số 0', 'Số 4'],
      ans: 0
    },
    {
      student: 'Gia Huy',
      wish: 'Năm mới em hứa không quên máy tính Casio nữa ạ!',
      question: 'Đố vui Khai xuân: Tổng 3 góc trong của một tam giác phẳng luôn bằng bao nhiêu độ?',
      opts: ['90°', '180°', '360°'],
      ans: 1
    },
    {
      student: 'Thảo Vy',
      wish: 'Chúc thầy/cô năm mới chấm bài vèo vèo, cả lớp điểm 9 điểm 10!',
      question: 'Đố vui Khai xuân: Giá trị của log₂(16) bằng bao nhiêu?',
      opts: ['2', '8', '4'],
      ans: 2
    },
    {
      student: 'Đức Mạnh',
      wish: 'Chúc thầy/cô vạn sự như ý, bớt áp lực sổ sách ạ!',
      question: 'Đố vui Khai xuân: Một tam giác đều có bao nhiêu trục đối xứng?',
      opts: ['3 trục', '1 trục', '6 trục'],
      ans: 0
    },
    {
      student: 'Khánh Linh',
      wish: 'Chúc cả lớp mình năm mới thi học kỳ 2 đạt 100% điểm khá giỏi!',
      question: 'Đố vui Khai xuân: Đạo hàm của hàm hằng f(x) = 2027 bằng bao nhiêu?',
      opts: ['2027', '0', '1'],
      ans: 1
    }
  ];

  const CAMP_ROUNDS = [
    {
      station: 'Trạm 1: Dựng Cổng Trại Hình Học',
      desc: 'Cả lớp đang buộc tre dựng cổng trại 26/3 nhưng khung cổng hơi nghiêng khi gió thổi mạnh!',
      choices: [
        { label: 'Gia cố thêm 2 thanh giằng chéo tạo kết cấu tam giác cân vững chắc', score: 25, fb: 'Cổng trại đứng sừng sững, Ban giám khảo chấm điểm kết cấu 10/10!' },
        { label: 'Tăng thêm dây cột ngang ở chân cọc tre', score: 15, fb: 'Cổng đã đỡ lung lay hơn nhưng hơi tốn thời gian.' },
        { label: 'Cứ để nguyên rồi treo thêm cờ trang trí che đi', score: 5, fb: 'Gió thổi mạnh làm cổng hơi xiêu, cả lớp phải chạy ra giữ.' }
      ]
    },
    {
      station: 'Trạm 2: Gian Hàng Ẩm Thực Lớp',
      desc: 'Tổ hậu cần hỏi bạn cách định giá combo trà tắc + bánh tráng trộn (vốn 8k/phần) để vừa bán đắt vừa có lãi góp quỹ lớp.',
      choices: [
        { label: 'Bán 12k/phần, mua combo 3 phần giá 33k để hút khách toàn trường', score: 25, fb: 'Học sinh kéo đến mua kín gian hàng, cháy hàng sau 45 phút!' },
        { label: 'Bán đồng giá 15k/phần cho dễ thối tiền', score: 15, fb: 'Khách mua ổn định, lớp vẫn thu về khoản lãi khá.' },
        { label: 'Bán 25k/phần để lời thật nhanh', score: 5, fb: 'Giá hơi cao nên các lớp khác chỉ ghé xem rồi đi.' }
      ]
    },
    {
      station: 'Trạm 3: Trò Chơi Lớn — Giải Mật Thư Toán',
      desc: 'Mật thư ghi dãy tọa độ: (1;1), (2;4), (3;9), (4;?) — "Đi tìm số tiếp theo để mở khóa trạm cờ!"',
      choices: [
        { label: 'Gợi ý quy luật y = x² → Đáp án là 16!', score: 25, fb: 'Cả đội reo hò phá khóa mật thư nhanh nhất toàn khối!' },
        { label: 'Gợi ý quy luật cộng thêm 3 → Đáp án là 12', score: 5, fb: 'Sai mật mã nên đội mất thêm 5 phút giải lại từ đầu.' },
        { label: 'Gợi ý quy luật nhân đôi → Đáp án là 18', score: 5, fb: 'Chưa khớp quy luật bình phương nên bị trừ điểm tốc độ.' }
      ]
    },
    {
      station: 'Trạm 4: Lửa Trại & Văn Nghệ Gắn Kết',
      desc: 'Đêm lửa trại bùng cháy giữa sân trường, cả lớp đồng thanh mời thầy/cô lên hát góp vui cùng tập thể!',
      choices: [
        { label: 'Lên sân khấu bắt nhịp đồng ca "Nối vòng tay lớn" cùng cả lớp', score: 25, fb: 'Cả sân trường vỡ òa vỗ tay! Kỷ niệm đẹp nhất học kỳ 2!' },
        { label: 'Đứng dưới vỗ tay cổ vũ và quay clip lưu niệm cho các em', score: 18, fb: 'Không khí ấm áp, lớp chụp được bao nhiêu ảnh đẹp.' },
        { label: 'Xin phép ngồi nghỉ ở góc trại vì hơi thấm mệt', score: 10, fb: 'Bạn giữ được sức nhưng học sinh hơi tiếc vì thầy/cô không lên cùng.' }
      ]
    }
  ];

  const ENDINGS = [
    {
      id: 'legend',
      title: 'Nhà Giáo Ưu Tú Toàn Năng',
      icon: 'trophy',
      badge: 'HẠNG S+',
      desc: 'Lớp học đạt thành tích môn Toán xuất sắc, Ban Giám Hiệu tin tưởng tuyệt đối, còn bạn vẫn giữ được nụ cười rạng rỡ sau 30 ngày phấn trắng!'
    },
    {
      id: 'ferryman',
      title: 'Người Lái Đò Tận Tụy',
      icon: 'reputation',
      badge: 'HẠNG A',
      desc: 'Kiến thức Toán của học sinh tiến bộ vượt bậc qua từng tiết dạy. Những đêm chong đèn soạn bài và chấm từng nét mực đỏ đã đơm hoa kết trái ngọt!'
    },
    {
      id: 'tutor_king',
      title: 'Cao Thủ Luyện Thi Đa Nhiệm',
      icon: 'money',
      badge: 'HẠNG A',
      desc: 'Vừa đứng lớp chính khóa vừa mở lớp luyện Toán buổi tối cực mượt! Ngân sách rủng rỉnh và góc làm việc nâng cấp hiện đại nhất trường.'
    },
    {
      id: 'zen_teacher',
      title: 'Chiến Thần Cân Bằng Đời – Nghề',
      icon: 'chill',
      badge: 'HẠNG A-',
      desc: 'Bạn biết khi nào cần tập trung cao độ và khi nào cần dừng lại thưởng thức tách trà ấm. Hình mẫu giáo viên hiện đại khỏe mạnh cả thân lẫn tâm!'
    },
    {
      id: 'survivor',
      title: 'Giáo Viên Kiên Cường Vượt Bão',
      icon: 'chalkboard',
      badge: 'HẠNG B',
      desc: 'Trải qua đủ bão kiểm tra giữa kỳ, cày đêm chấm bài và họp hành kéo dài, bạn vẫn vững tay lái đưa cả lớp cập bến kỳ thi học kỳ an toàn!'
    },
    {
      id: 'stormy',
      title: 'Kỳ Học Đầy Sóng Gió',
      icon: 'warning',
      badge: 'HẠNG C',
      desc: 'Tháng vừa rồi thực sự quá nhiều thử thách! Hãy rút kinh nghiệm phân bổ kế hoạch dạy học và thời gian chấm bài để tỏa sáng ở học kỳ tới!'
    },
    {
      id: 'burnout',
      title: 'Xin Nghỉ Phép Dài Hạn',
      icon: 'sick',
      badge: 'KẾT THÚC SỚM',
      desc: 'Tinh thần bạn đã chạm đáy vì áp lực kéo dài. Nghề giáo là hành trình đường dài — hãy nghỉ ngơi thật tốt rồi quay lại bục giảng nhé!'
    }
  ];

  return {
    WEEKDAYS,
    LESSON_LEVELS,
    SHOP_ITEMS,
    RANDOM_EVENTS,
    MILESTONE_EVENTS,
    GRADING_BANK,
    STUDENT_NAMES,
    LESSON_CARDS,
    CLASS_FORECASTS,
    FRIDAY_VIOLATIONS,
    TUTORING_SCENARIOS,
    MIDCLASS_INCIDENTS,
    STAFFROOM_CHATTER,
    SATURDAY_EVENTS,
    EXAM_PROCTOR_EVENTS,
    HSG_TOPICS,
    LIXI_RIDDLES,
    CAMP_ROUNDS,
    ENDINGS
  };
})();
