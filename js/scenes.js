// js/scenes.js - Giao diện 3D Hình Khối (Volumetric Perspective) theo Góc Nhìn Giáo Viên (First-Person POV)
window.GameScenes = (function () {
  // Tính toán tọa độ 3D phối cảnh cho 20-22 bàn đôi (40-44 học sinh, 2 bạn/bàn)
  function computeClassroomLayout(classSize = 42) {
    const deskCount = Math.max(20, Math.min(22, Math.floor(classSize / 2)));
    const cols = 4;
    const desks = [];
    // Hàng 0 ở cuối lớp (xa nhất) -> Hàng 4/5 ở đầu lớp (gần bục giảng GV nhất)
    // Phân bổ 4 dãy bàn dọc theo phối cảnh 1 điểm tụ (vanishing point x=200, y=56)
    const totalRows = Math.ceil(deskCount / cols); // 5 hoặc 6 hàng
    let idx = 0;

    for (let r = 0; r < totalRows; r++) {
      // Hàng đầu (r=0 ở cuối lớp) có thể ít hơn 4 bàn nếu deskCount = 21 hoặc 22
      const remaining = deskCount - idx;
      const rowsLeft = totalRows - r;
      const rowCols = r === 0 && deskCount % cols !== 0 ? deskCount % cols : Math.min(cols, remaining);

      // t = 0 (cuối lớp, nhỏ) -> t = 1 (đầu lớp sát bục giảng, lớn)
      const t = totalRows === 1 ? 0.5 : r / (totalRows - 1);
      const easeT = Math.pow(t, 1.18);
      const y = 96 + easeT * 108; // y từ 96 đến 204 trong viewBox 400x260
      const scale = 0.52 + easeT * 0.42; // gọn gàng không tràn viền
      const rowSpread = 196 + easeT * 116; // giữ trọn 4 dãy trong khung 400px
      const leftStart = 200 - rowSpread / 2;

      for (let c = 0; c < rowCols; c++) {
        // Căn giữa nếu hàng cuối cùng ít hơn 4 bàn
        const colSlot = rowCols < cols ? c + (cols - rowCols) / 2 : c;
        // Tạo lối đi giữa dãy 2 và dãy 3
        const aisleOffset = colSlot >= 2 ? 7 * scale : -7 * scale;
        const x = leftStart + ((colSlot + 0.5) / cols) * rowSpread + aisleOffset;

        desks.push({
          deskIdx: idx,
          row: r,
          col: c,
          x,
          y,
          scale,
          xPct: (x / 400) * 100,
          yPct: ((y - 14 * scale) / 260) * 100
        });
        idx++;
      }
    }
    return desks;
  }

  function renderScene(sceneType, state) {
    switch (sceneType) {
      case 'classroom':
        return renderClassroomPOV(state);
      case 'staffroom':
        return renderStaffroomPOV(state);
      case 'tutoring':
        return renderTutoringPOV(state);
      case 'chill':
        return renderChillPOV(state);
      case 'home':
      default:
        return renderHomeDeskPOV(state);
    }
  }

  // =========================================================================
  // 1. LỚP HỌC — GÓC NHÌN GV TỪ BỤC GIẢNG NHÌN XUỐNG 40–44 HỌC SINH (2 HS/BÀN)
  // =========================================================================
  function renderClassroomPOV(state) {
    const classSize = state.classSize || 42;
    const desks = computeClassroomLayout(classSize);
    const isAfternoon = state.slot === 'afternoon';
    const isInspect = state.day === 10;
    const hasSmartBoard = state.upgrades && state.upgrades.smartBoard;

    const skyTop = isAfternoon ? '#FFC794' : '#BDE7FF';
    const skyBot = isAfternoon ? '#FFE7C4' : '#EBF9FF';
    const sunBeam = isAfternoon ? '#FFAE66' : '#FFF4B8';

    const hairPalette = ['#262328', '#3B2D26', '#1F242C', '#4A3528', '#2E262B'];
    const tiePalette = ['#2F5D50', '#E76F51', '#3B6E8C', '#4E8C75'];

    // Vẽ từng bàn đôi 3D hình khối + 2 học sinh từ xa đến gần (painter's algorithm)
    const desksSvg = desks.map((d) => {
      const s = d.scale;
      const w = 52 * s;
      const topH = 12 * s;
      const frontH = 9 * s;
      const dx = d.x;
      const dy = d.y;

      const h1 = hairPalette[(d.deskIdx * 3) % hairPalette.length];
      const h2 = hairPalette[(d.deskIdx * 5 + 2) % hairPalette.length];
      const tie = tiePalette[d.deskIdx % tiePalette.length];
      const studentOff = 12.5 * s;
      const headR = 5.4 * s;
      const bodyW = 14 * s;
      const bodyH = 12 * s;

      return `
        <g class="desk-3d-group" data-desk-idx="${d.deskIdx}">
          <!-- Bóng đổ 3D xuống sàn -->
          <polygon points="${dx - w * 0.5},${dy + frontH + 2 * s} ${dx + w * 0.5},${dy + frontH + 2 * s} ${dx + w * 0.55},${dy + frontH + 7 * s} ${dx - w * 0.45},${dy + frontH + 7 * s}" fill="#1E3B35" opacity="0.14"/>

          <!-- 2 Học sinh ngồi sau bàn (nhìn chính diện về phía GV) -->
          ${[-studentOff, studentOff].map((off, si) => {
            const sx = dx + off;
            const sy = dy - topH * 0.4;
            const hair = si === 0 ? h1 : h2;
            const isPigtail = (d.deskIdx + si) % 3 === 0;
            return `
              <g class="stu-3d" data-stu="${d.deskIdx}-${si}">
                <!-- Vai / áo sơ mi trắng 3D có khối -->
                <path d="M${sx - bodyW * 0.55} ${sy + 1} C${sx - bodyW * 0.55} ${sy - bodyH * 0.85} ${sx + bodyW * 0.55} ${sy - bodyH * 0.85} ${sx + bodyW * 0.55} ${sy + 1} Z" fill="#E3ECE8"/>
                <path d="M${sx - bodyW * 0.48} ${sy} C${sx - bodyW * 0.48} ${sy - bodyH * 0.78} ${sx + bodyW * 0.48} ${sy - bodyH * 0.78} ${sx + bodyW * 0.48} ${sy} Z" fill="#FFFFFF"/>
                <!-- Cổ áo / cà vạt học sinh -->
                <polygon points="${sx - 2.3 * s},${sy - bodyH * 0.65} ${sx + 2.3 * s},${sy - bodyH * 0.65} ${sx},${sy - bodyH * 0.18}" fill="${tie}"/>
                <!-- Đầu 3D cầu có đổ bóng -->
                <circle cx="${sx}" cy="${sy - bodyH * 0.95}" r="${headR}" fill="#F6CCA8"/>
                <circle cx="${sx - headR * 0.18}" cy="${sy - bodyH * 0.98}" r="${headR * 0.85}" fill="#FFE1C6"/>
                <!-- Tóc 3D -->
                <path d="M${sx - headR} ${sy - bodyH * 0.96} C${sx - headR} ${sy - bodyH * 0.96 - headR * 1.18} ${sx + headR} ${sy - bodyH * 0.96 - headR * 1.18} ${sx + headR} ${sy - bodyH * 0.96} C${sx + headR * 0.5} ${sy - bodyH * 0.96 - headR * 0.35} ${sx - headR * 0.5} ${sy - bodyH * 0.96 - headR * 0.35} ${sx - headR} ${sy - bodyH * 0.96} Z" fill="${hair}"/>
                ${isPigtail ? `<circle cx="${sx - headR * 0.95}" cy="${sy - bodyH * 0.92}" r="${headR * 0.32}" fill="${hair}"/><circle cx="${sx + headR * 0.95}" cy="${sy - bodyH * 0.92}" r="${headR * 0.32}" fill="${hair}"/>` : ''}
                <!-- Mắt nhìn lên bảng -->
                <circle cx="${sx - headR * 0.32}" cy="${sy - bodyH * 0.9}" r="${Math.max(0.7, 0.85 * s)}" fill="#262328"/>
                <circle cx="${sx + headR * 0.32}" cy="${sy - bodyH * 0.9}" r="${Math.max(0.7, 0.85 * s)}" fill="#262328"/>
              </g>
            `;
          }).join('')}

          <!-- Khối bàn gỗ 3D (Chân bàn + Mặt đứng trước + Mặt bàn trên) -->
          <rect x="${dx - w * 0.44}" y="${dy + frontH * 0.6}" width="${3.2 * s}" height="${6 * s}" rx="${1 * s}" fill="#6F4C30"/>
          <rect x="${dx + w * 0.44 - 3.2 * s}" y="${dy + frontH * 0.6}" width="${3.2 * s}" height="${6 * s}" rx="${1 * s}" fill="#6F4C30"/>
          <!-- Mặt đứng trước (tạo chiều dày khối 3D) -->
          <rect x="${dx - w * 0.5}" y="${dy}" width="${w}" height="${frontH}" rx="${2 * s}" fill="#B8824E"/>
          <rect x="${dx - w * 0.5}" y="${dy + frontH * 0.68}" width="${w}" height="${frontH * 0.32}" rx="${1.5 * s}" fill="#99683A"/>
          <!-- Mặt trên bàn gỗ phối cảnh hình thang -->
          <polygon points="${dx - w * 0.45},${dy - topH * 0.55} ${dx + w * 0.45},${dy - topH * 0.55} ${dx + w * 0.51},${dy + 0.5} ${dx - w * 0.51},${dy + 0.5}" fill="#E6BE8A" stroke="#F7DEC0" stroke-width="${Math.max(0.5, 0.7 * s)}"/>
          <!-- 2 quyển vở Toán mở trên mặt bàn -->
          <polygon points="${dx - w * 0.34},${dy - topH * 0.42} ${dx - w * 0.08},${dy - topH * 0.42} ${dx - w * 0.06},${dy - 1} ${dx - w * 0.36},${dy - 1}" fill="#FFFDF7"/>
          <polygon points="${dx + w * 0.08},${dy - topH * 0.42} ${dx + w * 0.34},${dy - topH * 0.42} ${dx + w * 0.36},${dy - 1} ${dx + w * 0.06},${dy - 1}" fill="#FFFDF7"/>
        </g>
      `;
    }).join('');

    const planColor = state.lessonPlan === 2 ? '#4CC990' : state.lessonPlan === 1 ? '#FFC947' : '#F06449';

    return `
      <svg class="scene-svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-label="Góc nhìn giáo viên trên bục giảng">
        <defs>
          <linearGradient id="clSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyTop}"/><stop offset="100%" stop-color="${skyBot}"/>
          </linearGradient>
          <linearGradient id="clFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DFCBB0"/><stop offset="100%" stop-color="#C9AF8E"/>
          </linearGradient>
          <linearGradient id="clPodium" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D9A46A"/><stop offset="65%" stop-color="#B98249"/><stop offset="100%" stop-color="#8C5D2F"/>
          </linearGradient>
        </defs>

        <!-- Trần & Tường 3D phối cảnh 1 điểm tụ -->
        <rect width="400" height="260" fill="#EAE2D3"/>
        <polygon points="0,0 400,0 326,28 74,28" fill="#F5EFE3"/>
        <!-- Sàn lớp học phối cảnh 3D -->
        <polygon points="74,90 326,90 400,260 0,260" fill="url(#clFloor)"/>
        <!-- Đường gạch lát sàn tăng chiều sâu 3D -->
        <g stroke="#B89E7E" stroke-width="0.9" opacity="0.45">
          <line x1="137" y1="90" x2="90" y2="260"/>
          <line x1="200" y1="90" x2="200" y2="260"/>
          <line x1="263" y1="90" x2="310" y2="260"/>
          <line x1="56" y1="128" x2="344" y2="128"/>
          <line x1="36" y1="172" x2="364" y2="172"/>
          <line x1="12" y1="220" x2="388" y2="220"/>
        </g>

        <!-- Tường trái (có 2 khung cửa sổ 3D hốc sâu đón nắng) -->
        <polygon points="0,0 74,28 74,90 0,220" fill="#E6DAC6"/>
        <polygon points="8,36 36,42 36,118 8,150" fill="url(#clSky)" stroke="#9C7A58" stroke-width="3"/>
        <polygon points="44,44 66,48 66,98 44,114" fill="url(#clSky)" stroke="#9C7A58" stroke-width="2.5"/>
        <!-- Luồng nắng 3D hắt chéo xuống bàn học sinh -->
        <polygon points="8,36 66,48 190,220 20,220" fill="${sunBeam}" opacity="0.13"/>

        <!-- Tường phải (cửa lớp & loa) -->
        <polygon points="400,0 326,28 326,90 400,220" fill="#DDD0BA"/>
        <polygon points="348,46 382,36 382,155 348,118" fill="#B58352" stroke="#8C5D2F" stroke-width="2.5"/>
        <circle cx="355" cy="96" r="2.2" fill="#FFE680"/>

        <!-- Tường cuối lớp (mặt phẳng chính diện phía xa) -->
        <rect x="74" y="28" width="252" height="62" fill="#F2E9DA" stroke="#D3C4AE" stroke-width="1.5"/>
        <!-- Bảng tin cuối lớp & Đồng hồ -->
        <rect x="92" y="38" width="66" height="32" rx="3" fill="#2F5D50" stroke="#A67A4B" stroke-width="2.5"/>
        <rect x="98" y="44" width="18" height="16" rx="1.5" fill="#FFFDF7"/>
        <rect x="120" y="44" width="16" height="12" rx="1.5" fill="#FFE699"/>
        <rect x="140" y="44" width="12" height="18" rx="1.5" fill="#95D5B2"/>

        <rect x="174" y="37" width="52" height="15" rx="3" fill="#235147"/>
        <text x="200" y="47.5" text-anchor="middle" fill="#FFE680" font-size="7.5" font-weight="800" font-family="sans-serif">LỚP 11A • TOÁN</text>
        <circle cx="296" cy="48" r="10" fill="#FFFDF7" stroke="#2F5D50" stroke-width="2"/>
        <line x1="296" y1="48" x2="296" y2="42" stroke="#2F5D50" stroke-width="1.6" stroke-linecap="round"/>
        <line x1="296" y1="48" x2="${isAfternoon ? '302' : '291'}" y2="50" stroke="#E76F51" stroke-width="1.5" stroke-linecap="round"/>

        <!-- Quạt trần 3D -->
        <g opacity="0.65">
          <line x1="150" y1="0" x2="150" y2="16" stroke="#5A7068" stroke-width="2"/>
          <ellipse cx="150" cy="17" rx="22" ry="3.5" fill="#4E6B64"/>
          <line x1="250" y1="0" x2="250" y2="16" stroke="#5A7068" stroke-width="2"/>
          <ellipse cx="250" cy="17" rx="22" ry="3.5" fill="#4E6B64"/>
        </g>

        ${isInspect ? `
          <!-- BGH ngồi bàn dự giờ cuối lớp (Day 10) -->
          <g>
            <rect x="234" y="68" width="72" height="18" rx="3" fill="#8C5D2F"/>
            <rect x="234" y="65" width="72" height="6" rx="2" fill="#C99663"/>
            <circle cx="252" cy="59" r="5" fill="#FFE1C6"/>
            <path d="M247 58 C247 52 257 52 257 58 Z" fill="#2D2A2E"/>
            <circle cx="270" cy="59" r="5" fill="#FFE1C6"/>
            <path d="M265 58 C265 52 275 52 275 58 Z" fill="#4A3B32"/>
            <circle cx="288" cy="59" r="5" fill="#FFE1C6"/>
            <path d="M283 58 C283 52 293 52 293 58 Z" fill="#262328"/>
            <rect x="228" y="34" width="84" height="14" rx="7" fill="#E76F51"/>
            <text x="270" y="43.5" text-anchor="middle" fill="#FFFDF7" font-size="7.5" font-weight="800" font-family="sans-serif">BGH DỰ GIỜ</text>
          </g>
        ` : ''}

        <!-- TOÀN BỘ 20–22 BÀN ĐÔI 3D & 40–44 HỌC SINH -->
        <g id="classroom-desks-layer">
          ${desksSvg}
        </g>

        <!-- TIỀN CẢNH POV: MÉP BÀN GIÁO VIÊN TRÊN BỤC GIẢNG -->
        <g>
          <polygon points="0,236 400,236 400,260 0,260" fill="url(#clPodium)"/>
          <line x1="0" y1="236" x2="400" y2="236" stroke="#F7DFC2" stroke-width="2"/>
          <!-- Giáo án Toán mở ngay tay trái GV -->
          <polygon points="18,229 88,229 94,255 12,255" fill="#FFFDF7" stroke="#2F5D50" stroke-width="1.5"/>
          <polygon points="18,229 30,229 26,255 12,255" fill="${planColor}"/>
          <line x1="36" y1="236" x2="80" y2="236" stroke="#52796F" stroke-width="1.6"/>
          <line x1="35" y1="242" x2="76" y2="242" stroke="#95B8AC" stroke-width="1.4"/>
          <line x1="34" y1="248" x2="68" y2="248" stroke="#95B8AC" stroke-width="1.4"/>
          <!-- Thước ê-ke Toán & bút đỏ -->
          <polygon points="112,253 112,232 142,253" fill="#FFD45E" stroke="#C4861D" stroke-width="1.3"/>
          <polygon points="117,249 117,240 130,249" fill="#C48F55"/>
          <line x1="256" y1="246" x2="296" y2="239" stroke="#E76F51" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Hộp phấn & Loa trợ giảng (nếu đã mua) -->
          <rect x="310" y="232" width="32" height="18" rx="3" fill="#2F5D50" stroke="#95D5B2" stroke-width="1.2"/>
          <rect x="315" y="237" width="10" height="3" rx="1" fill="#FFFDF7"/>
          <rect x="315" y="242" width="14" height="3" rx="1" fill="#FFE699"/>
          ${hasSmartBoard ? `
            <rect x="350" y="224" width="36" height="28" rx="6" fill="#1F4A42" stroke="#8CE0C7" stroke-width="1.6"/>
            <circle cx="368" cy="238" r="7" fill="#4CC990"/>
            <circle cx="368" cy="238" r="3" fill="#1F4A42"/>
          ` : ''}
        </g>
      </svg>
    `;
  }

  // =========================================================================
  // 2. BÀN LÀM VIỆC Ở NHÀ — GÓC NHÌN GV NGỒI NGAY TRƯỚC CHỒNG BÀI KIỂM TRA 3D
  // =========================================================================
  function renderHomeDeskPOV(state) {
    const isNight = state.slot === 'evening1' || state.slot === 'evening2' || state.slot === 'latenight';
    const isLate = state.slot === 'latenight';
    const totalPapers = state.getTotalPapers ? state.getTotalPapers() : 0;
    const hasOverdue = state.hasOverduePapers ? state.hasOverduePapers() : false;
    const hasRedPen = state.upgrades && state.upgrades.redPen;
    const hasChair = state.upgrades && state.upgrades.ergoChair;

    const wallBg = isLate ? '#1B2832' : isNight ? '#243844' : '#EFE7D8';
    const skyTop = isLate ? '#0C141E' : isNight ? '#16283B' : '#9EDBFF';
    const skyBot = isLate ? '#1B2A3D' : isNight ? '#29435C' : '#E3F6FF';

    // Vẽ 1 đến 3 chồng bài 3D hình hộp thực sự theo đúng số bài tồn!
    function draw3DPaperStack(cx, baseY, count, isUrgent) {
      const layers = Math.min(20, Math.max(2, Math.ceil(count / 2.2)));
      const h = layers * 3.8;
      const w = 78;
      const dX = 16;
      const dY = -11;
      const topY = baseY - h;

      let lines = '';
      for (let i = 1; i < layers; i++) {
        const ly = baseY - i * 3.8;
        lines += `<line x1="${cx}" y1="${ly}" x2="${cx + w}" y2="${ly}" stroke="#CBBCA6" stroke-width="0.9"/>`;
        lines += `<line x1="${cx + w}" y1="${ly}" x2="${cx + w + dX}" y2="${ly + dY}" stroke="#B3A38C" stroke-width="0.8"/>`;
      }

      return `
        <g>
          <!-- Bóng đổ trên mặt bàn -->
          <polygon points="${cx - 6},${baseY + 4} ${cx + w + 2},${baseY + 4} ${cx + w + dX + 8},${baseY + dY + 5} ${cx + dX - 4},${baseY + dY + 5}" fill="#5E4023" opacity="0.22"/>
          <!-- Mặt trước khối giấy 3D -->
          <rect x="${cx}" y="${topY}" width="${w}" height="${h}" fill="#F6EFE2" stroke="#CBBCA6" stroke-width="1"/>
          <!-- Mặt bên phải khối giấy 3D (tối hơn tạo độ nổi khối) -->
          <polygon points="${cx + w},${topY} ${cx + w + dX},${topY + dY} ${cx + w + dX},${baseY + dY} ${cx + w},${baseY}" fill="#DFD3BF" stroke="#B8A78F" stroke-width="1"/>
          ${lines}
          <!-- Tờ bài Toán trên cùng -->
          <polygon points="${cx},${topY} ${cx + dX},${topY + dY} ${cx + w + dX},${topY + dY} ${cx + w},${topY}" fill="#FFFDF7" stroke="#D5C7B2" stroke-width="1.1"/>
          <!-- Nội dung đề Toán nhỏ trên tờ trên cùng -->
          <line x1="${cx + 14}" y1="${topY - 6}" x2="${cx + 58}" y2="${topY - 6}" stroke="#2F5D50" stroke-width="1.5" opacity="0.7"/>
          <line x1="${cx + 10}" y1="${topY - 3}" x2="${cx + 46}" y2="${topY - 3}" stroke="${isUrgent ? '#E76F51' : '#7A8E86'}" stroke-width="1.2"/>
        </g>
      `;
    }

    let stacksSvg = '';
    if (totalPapers > 0) {
      if (totalPapers <= 35) {
        stacksSvg = draw3DPaperStack(210, 212, totalPapers, hasOverdue);
      } else if (totalPapers <= 70) {
        stacksSvg =
          draw3DPaperStack(256, 198, Math.floor(totalPapers * 0.45), hasOverdue) +
          draw3DPaperStack(192, 218, Math.ceil(totalPapers * 0.55), hasOverdue);
      } else {
        stacksSvg =
          draw3DPaperStack(272, 194, Math.floor(totalPapers * 0.3), hasOverdue) +
          draw3DPaperStack(222, 206, Math.floor(totalPapers * 0.35), hasOverdue) +
          draw3DPaperStack(168, 222, Math.ceil(totalPapers * 0.35), hasOverdue);
      }
    }

    const planColor = state.lessonPlan === 2 ? '#4CC990' : state.lessonPlan === 1 ? '#FFC947' : '#F06449';
    const planText = state.lessonPlan === 2 ? 'CHUẨN CHỈNH' : state.lessonPlan === 1 ? 'SƠ SÀI' : 'CHƯA SOẠN';

    return `
      <svg class="scene-svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-label="Góc nhìn giáo viên trước bàn làm việc">
        <defs>
          <linearGradient id="hmSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyTop}"/><stop offset="100%" stop-color="${skyBot}"/>
          </linearGradient>
          <linearGradient id="hmDeskTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DFB684"/><stop offset="100%" stop-color="#C8965E"/>
          </linearGradient>
        </defs>

        <!-- Tường phòng học tại nhà -->
        <rect width="400" height="260" fill="${wallBg}"/>

        <!-- Cửa sổ 3D hốc tường trước mặt GV -->
        <rect x="92" y="16" width="216" height="106" rx="10" fill="#B59B7E"/>
        <rect x="100" y="22" width="200" height="94" rx="7" fill="url(#hmSky)"/>
        ${isNight ? `
          <circle cx="254" cy="46" r="13" fill="#FFE680"/>
          <circle cx="260" cy="43" r="11" fill="${skyTop}"/>
          <circle cx="130" cy="42" r="2" fill="#FFFDF7"/>
          <circle cx="168" cy="58" r="1.5" fill="#FFE680"/>
          <circle cx="212" cy="36" r="1.8" fill="#FFFDF7"/>
        ` : `
          <circle cx="256" cy="46" r="14" fill="#FFE066"/>
          <ellipse cx="152" cy="54" rx="24" ry="10" fill="#FFFFFF" opacity="0.88"/>
          <ellipse cx="172" cy="50" rx="18" ry="9" fill="#FFFFFF" opacity="0.88"/>
        `}
        <!-- Song cửa sổ 3D -->
        <rect x="197" y="22" width="6" height="94" fill="#C9B093"/>
        <rect x="100" y="67" width="200" height="5" fill="#C9B093"/>
        <!-- Bệ cửa sổ 3D -->
        <rect x="86" y="116" width="228" height="10" rx="3" fill="#D5BC9D"/>

        <!-- Kệ tường bên trái & chậu cây 3D -->
        <rect x="14" y="64" width="62" height="8" rx="3" fill="#A67A4B"/>
        <rect x="20" y="34" width="12" height="30" rx="2" fill="#2F5D50"/>
        <rect x="34" y="40" width="11" height="24" rx="2" fill="#FF844B"/>
        <rect x="47" y="36" width="14" height="28" rx="2" fill="#4CC990"/>

        <!-- MẶT BÀN LÀM VIỆC 3D PHỐI CẢNH (Góc nhìn GV ngồi sát mép bàn) -->
        <polygon points="0,152 400,152 400,260 0,260" fill="url(#hmDeskTop)"/>
        <rect x="0" y="148" width="400" height="6" fill="#F2D2A9"/>

        <!-- Đèn học 3D góc trái -->
        <ellipse cx="52" cy="176" rx="24" ry="8" fill="#244B42"/>
        <ellipse cx="52" cy="172" rx="22" ry="7" fill="#3A7568"/>
        <path d="M52 170 L38 118 L78 96" fill="none" stroke="#4D8A7B" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="64,92 98,104 82,120 56,106" fill="#FF844B" stroke="#FFD6BD" stroke-width="1.2"/>
        ${isNight ? `
          <polygon points="62,108 94,104 220,255 12,255" fill="#FFE680" opacity="0.22"/>
        ` : ''}

        <!-- SỔ GIÁO ÁN TOÁN 3D (nằm ngay trước tay trái GV) -->
        <g>
          <polygon points="22,238 158,238 144,186 38,186" fill="#7D5229" opacity="0.22" transform="translate(4 5)"/>
          <polygon points="22,238 158,238 144,186 38,186" fill="#235147" stroke="#183A33" stroke-width="1.5"/>
          <polygon points="28,233 90,233 88,190 42,190" fill="#FFFDF7"/>
          <polygon points="92,233 152,233 140,190 92,190" fill="#FBF5E8"/>
          <!-- Đồ thị Parabol vẽ trên sổ giáo án Toán -->
          <path d="M46 222 H80 M63 226 V196" stroke="#2F5D50" stroke-width="1.2"/>
          <path d="M50 202 Q63 228 76 202" fill="none" stroke="#E76F51" stroke-width="1.8"/>
          <!-- Bảng trạng thái Giáo án -->
          <rect x="97" y="196" width="38" height="12" rx="4" fill="${planColor}"/>
          <text x="116" y="204.5" text-anchor="middle" fill="#FFFFFF" font-size="6.2" font-weight="800" font-family="sans-serif">${planText}</text>
          <line x1="98" y1="215" x2="140" y2="215" stroke="#8CA39B" stroke-width="1.5"/>
          <line x1="98" y1="222" x2="134" y2="222" stroke="#8CA39B" stroke-width="1.5"/>
        </g>

        <!-- CHỒNG BÀI KIỂM TRA 3D HÌNH KHỐI (Chiều cao khớp số lượng thực tế!) -->
        ${totalPapers > 0 ? `
          ${stacksSvg}
          <g>
            <rect x="200" y="126" width="114" height="24" rx="12" fill="${hasOverdue ? '#D9432B' : totalPapers >= 40 ? '#E87338' : '#235147'}"/>
            <rect x="200" y="123" width="114" height="24" rx="12" fill="${hasOverdue ? '#F05D43' : totalPapers >= 40 ? '#FF8A4C' : '#2F6E61'}" stroke="#FFFDF7" stroke-width="1.2"/>
            <text x="257" y="138.5" text-anchor="middle" fill="#FFFDF7" font-size="11" font-weight="800" font-family="sans-serif">BÀI TỒN: ${totalPapers} TỜ</text>
          </g>
        ` : `
          <g>
            <rect x="218" y="182" width="124" height="28" rx="14" fill="#267A54"/>
            <rect x="218" y="179" width="124" height="28" rx="14" fill="#4CC990" stroke="#E0FCEB" stroke-width="1.3"/>
            <text x="280" y="196.5" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="800" font-family="sans-serif">BÀN SẠCH BÀI!</text>
          </g>
        `}

        <!-- Ly nước/cà phê 3D & Bút đỏ ngòi trơn góc phải -->
        <g>
          <ellipse cx="354" cy="232" rx="18" ry="6" fill="#7D5229" opacity="0.25"/>
          <path d="M369 208 C380 208 380 223 369 223" fill="none" stroke="#E0C9A6" stroke-width="3.5"/>
          <rect x="338" y="200" width="32" height="30" rx="6" fill="#FFFDF7" stroke="#D5C7B2" stroke-width="1.4"/>
          <ellipse cx="354" cy="200" rx="16" ry="5" fill="#7A4C2E" stroke="#FFFDF7" stroke-width="1.5"/>
          <path class="steam-anim" d="M348 190 Q352 182 348 175 M358 190 Q362 182 358 175" fill="none" stroke="#FFFDF7" stroke-width="1.8" stroke-linecap="round"/>
        </g>

        ${hasRedPen ? `
          <!-- Bút đỏ ngòi trơn 3D sáng bóng -->
          <g>
            <line x1="176" y1="248" x2="246" y2="238" stroke="#9E2A1C" stroke-width="6.5" stroke-linecap="round"/>
            <line x1="176" y1="246" x2="246" y2="236" stroke="#F05D43" stroke-width="5.5" stroke-linecap="round"/>
            <line x1="226" y1="239" x2="234" y2="238" stroke="#FFE680" stroke-width="5.5"/>
          </g>
        ` : ''}

        ${hasChair ? `
          <!-- Tay vịn Ghế công thái học 3D góc dưới POV -->
          <rect x="-8" y="238" width="52" height="24" rx="10" fill="#1F4A42" stroke="#8CE0C7" stroke-width="1.5"/>
          <rect x="356" y="238" width="52" height="24" rx="10" fill="#1F4A42" stroke="#8CE0C7" stroke-width="1.5"/>
        ` : ''}
      </svg>
    `;
  }

  // =========================================================================
  // 3. PHÒNG HỘI ĐỒNG / NGHỈ TRƯA — GÓC NHÌN GV NGỒI TẠI BÀN HỌP 3D
  // =========================================================================
  function renderStaffroomPOV(state) {
    const isSat = state.getDayOfWeek && state.getDayOfWeek() === 5;
    const header = isSat ? 'HỘI ĐỒNG SƯ PHẠM' : 'PHÒNG GIÁO VIÊN • GIỜ TRƯA';

    return `
      <svg class="scene-svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-label="Góc nhìn giáo viên tại phòng hội đồng">
        <defs>
          <linearGradient id="stTable" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C99663"/><stop offset="100%" stop-color="#9E6E3F"/>
          </linearGradient>
        </defs>
        <!-- Phòng họp 3D phối cảnh -->
        <rect width="400" height="260" fill="#EFE7D8"/>
        <polygon points="0,0 400,0 320,28 80,28" fill="#F8F3E8"/>
        <polygon points="80,104 320,104 400,260 0,260" fill="#D9C8B0"/>
        <rect x="80" y="28" width="240" height="76" fill="#F5EFE3" stroke="#D5C6AE" stroke-width="1.5"/>

        <!-- Màn chiếu / Bảng họp 3D phía trước -->
        <rect x="122" y="36" width="156" height="54" rx="6" fill="#1D433B"/>
        <rect x="126" y="40" width="148" height="46" rx="4" fill="#2A6156"/>
        <text x="200" y="57" text-anchor="middle" fill="#FFE680" font-size="9.5" font-weight="800" font-family="sans-serif">${header}</text>
        <rect x="148" y="64" width="104" height="5" rx="2.5" fill="#95D5B2" opacity="0.8"/>
        <rect x="164" y="73" width="72" height="5" rx="2.5" fill="#FFFDF7" opacity="0.7"/>

        <!-- Hiệu trưởng / Tổ trưởng ngồi đầu bàn -->
        <g>
          <circle cx="200" cy="108" r="12" fill="#FFE1C6"/>
          <path d="M188 106 C188 94 212 94 212 106 Z" fill="#2E363E"/>
          <path d="M182 134 C182 119 218 119 218 134 Z" fill="#2F5D50"/>
        </g>

        <!-- Đồng nghiệp 3D hai bên bàn -->
        ${[
          { x: 112, y: 126, c: '#FF8A4C', s: 1.0 },
          { x: 288, y: 126, c: '#4CC990', s: 1.0 },
          { x: 76, y: 164, c: '#5A9BD4', s: 1.25 },
          { x: 324, y: 164, c: '#E76F51', s: 1.25 }
        ].map((p) => `
          <g>
            <circle cx="${p.x}" cy="${p.y}" r="${12 * p.s}" fill="#FFE1C6"/>
            <path d="M${p.x - 12 * p.s} ${p.y - 1} C${p.x - 12 * p.s} ${p.y - 14 * p.s} ${p.x + 12 * p.s} ${p.y - 14 * p.s} ${p.x + 12 * p.s} ${p.y - 1} Z" fill="#3B2D26"/>
            <path d="M${p.x - 18 * p.s} ${p.y + 30 * p.s} C${p.x - 18 * p.s} ${p.y + 12 * p.s} ${p.x + 18 * p.s} ${p.y + 12 * p.s} ${p.x + 18 * p.s} ${p.y + 30 * p.s} Z" fill="${p.c}"/>
          </g>
        `).join('')}

        <!-- BÀN HỌP DÀI 3D PHỐI CẢNH ĐÂM THẲNG TỚI VỊ TRÍ GV -->
        <polygon points="132,128 268,128 366,260 34,260" fill="url(#stTable)" stroke="#F0D0A8" stroke-width="2"/>
        <!-- Sổ họp & tách trà ngay trước mặt GV (POV) -->
        <polygon points="122,208 258,208 270,254 110,254" fill="#FFFDF7" stroke="#2F5D50" stroke-width="1.8"/>
        <line x1="136" y1="222" x2="242" y2="222" stroke="#52796F" stroke-width="2"/>
        <line x1="132" y1="233" x2="230" y2="233" stroke="#9BB3AA" stroke-width="1.8"/>
        <line x1="128" y1="244" x2="205" y2="244" stroke="#9BB3AA" stroke-width="1.8"/>
        <!-- Tách trà nóng góc phải bàn -->
        <ellipse cx="308" cy="232" rx="20" ry="7" fill="#EAE0CE"/>
        <rect x="294" y="210" width="28" height="22" rx="6" fill="#FFFDF7" stroke="#CBBCA4" stroke-width="1.4"/>
        <ellipse cx="308" cy="210" rx="14" ry="4.5" fill="#95D5B2"/>
      </svg>
    `;
  }

  // =========================================================================
  // 4. LỚP DẠY THÊM TOÁN BUỔI TỐI — GÓC NHÌN GV TẠI BÀN ÔN CHUYÊN SÂU
  // =========================================================================
  function renderTutoringPOV(state) {
    return `
      <svg class="scene-svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-label="Góc nhìn giáo viên lớp dạy thêm buổi tối">
        <rect width="400" height="260" fill="#1F343D"/>
        <!-- Đèn thả ấm áp 3D -->
        <line x1="200" y1="0" x2="200" y2="22" stroke="#FFE680" stroke-width="2.5"/>
        <path d="M174 22 H226 L236 38 H164 Z" fill="#FF844B"/>
        <polygon points="166,38 234,38 350,210 50,210" fill="#FFE680" opacity="0.14"/>

        <!-- Bảng trắng Toán phía sau nhóm HS -->
        <rect x="86" y="42" width="228" height="84" rx="8" fill="#FFFDF7" stroke="#4CC990" stroke-width="4"/>
        <text x="200" y="68" text-anchor="middle" fill="#1F4E46" font-size="11.5" font-weight="800" font-family="sans-serif">LUYỆN ĐỀ TOÁN BUỔI TỐI</text>
        <text x="200" y="90" text-anchor="middle" fill="#E76F51" font-size="11" font-weight="700" font-family="sans-serif">y' = 3x² - 6x = 0  ⇒  x = 0, x = 2</text>
        <line x1="120" y1="106" x2="280" y2="106" stroke="#95D5B2" stroke-width="2" stroke-dasharray="6 4"/>

        <!-- 5 học sinh ngồi quanh bàn nhìn về phía GV -->
        ${[86, 143, 200, 257, 314].map((x, idx) => `
          <g>
            <circle cx="${x}" cy="148" r="13" fill="#FFE1C6"/>
            <path d="M${x - 13} 147 C${x - 13} 133 ${x + 13} 133 ${x + 13} 147 Z" fill="#262328"/>
            <path d="M${x - 18} 186 C${x - 18} 164 ${x + 18} 164 ${x + 18} 186 Z" fill="${['#4CC990', '#FFD15C', '#FF844B', '#73C2FB', '#A8E6CF'][idx]}"/>
          </g>
        `).join('')}

        <!-- Bàn học 3D lớn trước mặt GV -->
        <polygon points="16,184 384,184 400,260 0,260" fill="#D4A373" stroke="#F5D7B2" stroke-width="2"/>
        <!-- Tờ đề luyện Toán & bút đỏ trước tay GV -->
        <polygon points="130,204 270,204 282,252 118,252" fill="#FFFDF7" stroke="#2F5D50" stroke-width="1.6"/>
        <text x="200" y="226" text-anchor="middle" fill="#2F5D50" font-size="11" font-weight="800" font-family="sans-serif">ĐỀ ÔN CHUYÊN SÂU</text>
        <line x1="145" y1="238" x2="255" y2="238" stroke="#8FA8A0" stroke-width="2"/>
        <line x1="296" y1="242" x2="346" y2="224" stroke="#E76F51" stroke-width="5" stroke-linecap="round"/>
      </svg>
    `;
  }

  // =========================================================================
  // 5. GÓC THƯ GIÃN CUỐI TUẦN — GÓC NHÌN GV TỪ GHẾ BÀNH RA BAN CÔNG NẮNG
  // =========================================================================
  function renderChillPOV(state) {
    return `
      <svg class="scene-svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-label="Góc nhìn giáo viên thư giãn cuối tuần">
        <defs>
          <linearGradient id="chSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFE699"/><stop offset="60%" stop-color="#FFD5B3"/><stop offset="100%" stop-color="#FFF4DF"/>
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#chSky)"/>
        <!-- Mặt trời ấm & mây mềm -->
        <circle cx="290" cy="64" r="28" fill="#FFF6C4" opacity="0.9"/>
        <ellipse cx="122" cy="70" rx="44" ry="16" fill="#FFFFFF" opacity="0.78"/>
        <ellipse cx="156" cy="62" rx="30" ry="14" fill="#FFFFFF" opacity="0.82"/>

        <!-- Khung cửa ban công 3D -->
        <rect x="0" y="0" width="38" height="260" fill="#F2E7D5"/>
        <rect x="362" y="0" width="38" height="260" fill="#F2E7D5"/>
        <rect x="38" y="138" width="324" height="10" fill="#FFFFFF"/>
        <!-- Lá cây xanh 3D góc ban công -->
        <circle cx="62" cy="140" r="34" fill="#4CC990"/>
        <circle cx="96" cy="156" r="26" fill="#2F8F68"/>
        <circle cx="340" cy="146" r="30" fill="#74C69D"/>

        <!-- Bàn trà gỗ 3D ngay trước mắt GV -->
        <ellipse cx="200" cy="236" rx="176" ry="52" fill="#B58352"/>
        <ellipse cx="200" cy="228" rx="172" ry="48" fill="#E3BC8E" stroke="#F8E2C4" stroke-width="2"/>

        <!-- Sách mở & tách cà phê latte 3D bốc khói -->
        <polygon points="86,216 178,210 186,246 80,250" fill="#FFFDF7" stroke="#2F5D50" stroke-width="1.5"/>
        <line x1="132" y1="213" x2="132" y2="248" stroke="#D1C2AA" stroke-width="1.6"/>
        <ellipse cx="256" cy="234" rx="28" ry="10" fill="#FFFDF7" stroke="#D9CBB6" stroke-width="1.5"/>
        <rect x="236" y="196" width="40" height="36" rx="9" fill="#FF844B" stroke="#FFD6BD" stroke-width="1.4"/>
        <path d="M276 206 C289 206 289 224 276 224" fill="none" stroke="#FF844B" stroke-width="4.5"/>
        <ellipse cx="256" cy="196" rx="20" ry="6" fill="#8C5332"/>
        <path class="steam-anim" d="M248 184 Q253 172 248 162 M262 184 Q267 172 262 162" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    `;
  }

  return {
    renderScene,
    computeClassroomLayout
  };
})();
