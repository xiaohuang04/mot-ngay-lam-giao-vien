// js/game.js - Engine Học kỳ 30 ngày Một Ngày Làm Giáo Viên (Toán THPT)
(function () {
  const SAVE_KEY = 'pt24_save_v6';
  const SAVE_VAULT_KEY = 'mngv_vault_v1';
  const ACTIVE_CODE_KEY = 'mngv_active_code_v1';
  const ADMIN_SESSION_KEY = 'mngv_admin_v1';
  const INSTALL_GUIDE_SEEN_KEY = 'mngv_pwa_guide_v1_seen';
  const ADMIN_CODE = 'aD2iN';
  const HK2_COMING_SOON = true; // Bản phát hành HK1: dừng ở Ngày 30, sang Ngày 31 hiện Coming Soon
  const AUTOSAVE_INTERVAL_MS = 5 * 60 * 1000; // Tự động lưu mỗi 5 phút

  const SLOT_INFO = {
    morning: { label: 'Sáng (07:00–11:30)', short: 'Sáng', icon: 'morning' },
    noon: { label: 'Trưa (11:30–13:30)', short: 'Trưa', icon: 'noon' },
    afternoon: { label: 'Chiều (13:30–17:30)', short: 'Chiều', icon: 'afternoon' },
    evening1: { label: 'Tối 1 (18:00–21:00)', short: '18h–21h', icon: 'evening' },
    evening2: { label: 'Tối 2 (21:00–23:00)', short: '21h–23h', icon: 'evening' },
    latenight: { label: 'Cày đêm (23:00–01:00)', short: 'Cày đêm', icon: 'evening' },
    sat_morning: { label: 'Sáng Thứ 7 (Họp Tổ CM)', short: 'T7 Sáng', icon: 'calendar' },
    sat_afternoon: { label: 'Chiều Thứ 7', short: 'T7 Chiều', icon: 'calendar' },
    sunday: { label: 'Cuối tuần & Tổng kết', short: 'Chủ nhật', icon: 'home' },
    exam_proctor: { label: 'Coi thi Học kỳ (07:30–11:30)', short: 'Coi thi', icon: 'calendar' },
    exam_grade_am: { label: 'Sáng Ngày 30: Chấm thi HK', short: 'Chấm Sáng', icon: 'penRed' },
    exam_grade_pm: { label: 'Chiều Ngày 30: Chấm thi HK', short: 'Chấm Chiều', icon: 'penRed' },
    exam_grade_eve: { label: 'Tối Ngày 30: Chốt bài thi HK', short: 'Chấm Tối', icon: 'evening' },
    semester_summary: { label: 'Tổng kết Học kỳ Toán', short: 'Tổng kết HK', icon: 'trophy' },
    tet_holiday: { label: 'Kỳ nghỉ Tết Nguyên Đán', short: 'Nghỉ Tết', icon: 'sparkle' },
    camp_day: { label: 'Hội trại Thanh niên 26/3', short: 'Hội trại', icon: 'trophy' },
    coming_soon: { label: 'Học kỳ 2 • Sắp ra mắt', short: 'Coming Soon', icon: 'sparkle' },
    final_exam: { label: 'Tổng kết Học kỳ Toán', short: 'Tổng kết HK', icon: 'quality' }
  };

  let state = null;
  let uiMode = 'loading'; // 'loading' | 'start' | 'onboarding' | 'playing' | 'minigame' | 'fxlab' | 'ending'
  let activeMinigame = null; // 'rhythm' | 'grading' | 'lesson' | 'tutoring' | 'yard' | null
  let staffChatterTimer = null;
  let sceneBubbleTimer = null;
  let autoSaveTimer = null;
  let dayEndTimer = null;
  let dayEndData = null;
  let pendingOutcome = null;
  let currentClassStep = null; // 'event' | 'post'
  let activeEvent = null;
  let shopOpen = false;
  let menuOpen = false;
  let firstFridayTipOpen = false;
  let codeModalOpen = false;
  let codeModalError = '';
  let installGuideOpen = false;
  let installGuideTab = /iphone|ipad|ipod/i.test((navigator && navigator.userAgent) || '') ? 'ios' : 'android';
  let installGuideAutoPrompted = false;
  let onboardingStep = 1; // 1 = Tên, xưng hô, ca dạy & mã 5 ký tự | 2 = Cốt truyện & 5 chỉ số
  let onboardingShift = 'morning';
  let onboardingName = '';
  let onboardingGender = 'male'; // 'male' = Thầy | 'female' = Cô
  let onboardingCode = '';
  let onboardingCopied = false;
  let isAdminMode = (() => {
    try { return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1'; } catch (e) { return false; }
  })();
  let fxLabReturnMode = 'start';
  let fxLabTab = 'opening'; // 'opening' | 'midclass' | 'tutoring' | 'exams'
  let fxLabSelected = null;
  let fxLabScrollTop = 0;
  let fxLabExamIsFinal = false; // false = Đề thường 10đ | true = Đề Cuối kỳ (OMR 7đ + Tự luận 3đ)

  // Các cảnh viết bảng / xem tranh / xem phao / cúp điện cả lớp -> Đặt thoại gọn dọc mép dưới, không dùng bong bóng che nội dung!
  const BOTTOM_BAR_CUES = new Set([
    'power_outage',
    'teacher_parabola',
    'student_board_write',
    'wipe_board_dry',
    'wet_board',
    'big_formula_board',
    'projector_no_signal',
    'teacher_board_pyramid',
    'hdmi_fixed',
    'sketch_focus',
    'mini_cheatsheet',
    'staff_phone_open',
    'th28_dodge_eyes',
    'th32_flip_books',
    'th33_dirty_board',
    'th35_sun_glare',
    'th36_low_battery',
    'th37_broken_ruler',
    'th37_straight_line',
    'th39_drill_noise',
    'th41_debate_ab',
    'th41_two_students_board',
    'th42_board_fix',
    'th44_exam_sheet',
    'th45_deriv_int_table',
    'th46_neat_notebook',
    'th47_short_sol',
    'th48_beg_postpone',
    'th51_team_tension',
    'th52_desk_flower',
    'th53_lost_match',
    'th57_board_note',
    'th58_school_pa',
    'th60_fire_drill'
  ]);

  const $ = (sel) => document.querySelector(sel);

  function ico(name, size = 18, extraClass = '') {
    return window.GameIcons ? window.GameIcons.icon(name, size, extraClass) : '';
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }

  function formatVND(n) {
    return n.toLocaleString('vi-VN') + 'đ';
  }

  function formatShortVND(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(2).replace(/\.00$/, '').replace(/0$/, '') + 'tr';
    return Math.round(n / 1000) + 'k';
  }

  function getTeacherHonorific(cap = true) {
    const g = (state && state.teacherGender) || onboardingGender || 'male';
    if (g === 'female') return cap ? 'Cô' : 'cô';
    return cap ? 'Thầy' : 'thầy';
  }

  function getTeacherDisplayName(stObj) {
    const s = stObj || state;
    const g = (s && s.teacherGender) || onboardingGender || 'male';
    const hon = g === 'female' ? 'Cô' : 'Thầy';
    const nm = s && s.teacherName ? String(s.teacherName).trim() : '';
    return nm ? `${hon} ${nm}` : `${hon} giáo Toán`;
  }

  function personalizeText(str) {
    if (typeof str !== 'string' || !str) return str;
    const isFemale = ((state && state.teacherGender) || onboardingGender) === 'female';
    return str
      .split('THẦY/CÔ').join(isFemale ? 'CÔ' : 'THẦY')
      .split('Thầy/Cô').join(isFemale ? 'Cô' : 'Thầy')
      .split('Thầy/cô').join(isFemale ? 'Cô' : 'Thầy')
      .split('thầy/cô').join(isFemale ? 'cô' : 'thầy');
  }

  window.GamePersonalize = personalizeText;

  function createFreshState(shift, customCode, teacherName, teacherGender) {
    const classSizes = [40, 42, 44];
    const classSize = classSizes[Math.floor(Math.random() * classSizes.length)];
    return {
      version: 3,
      saveCode: customCode || generateSaveCode(),
      lastSavedAt: Date.now(),
      teacherName: String(teacherName || '').trim().slice(0, 24),
      teacherGender: teacherGender === 'female' ? 'female' : 'male',
      shift,
      classSize, // 40, 42 hoặc 44 học sinh (2 HS / 1 bàn đôi)
      day: 1,
      slot: 'morning',
      energy: 85,
      morale: 80,
      quality: 30,
      reputation: 50,
      money: 350000,
      lessonPlan: 1,
      // Khởi đầu Day 1 có sẵn 10 bài kiểm tra đầu tuần để GV thấy chồng bài 3D và trải nghiệm chấm nhanh giờ trưa ngay!
      paperBatches: [
        {
          id: 1,
          label: 'Bài kiểm tra Toán đầu tuần',
          count: 10,
          createdDay: 1,
          dueDay: 4,
          templateIds: window.MathBank ? window.MathBank.pickExamTemplates(5) : [],
          overduePenalized: false
        }
      ],
      nextBatchId: 2,
      upgrades: {
        redPen: false,
        deskLamp: false,
        ergoChair: false,
        proMic: false,
        smartBoard: false,
        ipadPro: false
      },
      buffs: {
        sleepDeprived: false,
        sleepDeprivedTomorrow: false,
        coffeeToday: false,
        teaToday: false,
        lozengeActive: false,
        chalkActive: false,
        weekBuff: null
      },
      usedEventIds: [],
      usedMidclassIds: [],
      usedTutorIds: [],
      weekendTasks: [],
      equipmentBookDoneWeek: 0,
      weeklyTestGivenWeek: 0, // Bắt buộc cho HS làm ít nhất 1 bài kiểm tra mỗi tuần (T2–T5)
      mondayPenaltyChecks: [], // Danh sách HS chép phạt ở tiết Sinh Hoạt T6 -> Thứ 2 thu bài!
      satChillPending: false,
      weeklyStats: {
        tutorSessions: 0,
        tutorIncome: 0,
        gradedPapers: 0,
        salaryPaidForWeek: 0
      },
      totalStats: {
        gradedPapers: 0,
        misgradedPapers: 0,
        tutorSessions: 0,
        allNighters: 0,
        sickDays: 0,
        maxBacklog: 0,
        lessonsPreppedPerfect: 0,
        overdueCount: 0
      },
      sundayActionUsed: false,
      chillAutoRecoveredDay: 0,
      examDutyRoom: null,
      examDutyRole: null,
      examDutyPhonePending: false,
      examDutyPhoneOpened: false,
      examProctorStep: 0,
      semesterSummaryGrace: false,
      semesterRewardPaidSem: 0,
      hsgPlan: 0,
      hsgTopicName: '',
      seenFirstFridayTip: false,
      dayStartSnap: {
        day: 1,
        energy: 85,
        morale: 80,
        quality: 30,
        reputation: 50,
        money: 350000,
        gradedPapers: 0,
        tutorSessions: 0
      },
      ended: null
    };
  }

  function attachStateHelpers(s) {
    if (!s) return s;
    if (!s.classSize) s.classSize = 42;
    if (!Array.isArray(s.usedEventIds)) s.usedEventIds = [];
    if (!Array.isArray(s.usedMidclassIds)) s.usedMidclassIds = [];
    if (!Array.isArray(s.usedTutorIds)) s.usedTutorIds = [];
    if (!Array.isArray(s.weekendTasks)) s.weekendTasks = [];
    if (typeof s.equipmentBookDoneWeek !== 'number') s.equipmentBookDoneWeek = 0;
    if (typeof s.weeklyTestGivenWeek !== 'number') s.weeklyTestGivenWeek = 0;
    if (!Array.isArray(s.mondayPenaltyChecks)) s.mondayPenaltyChecks = [];
    if (typeof s.examDutyPhonePending !== 'boolean') s.examDutyPhonePending = false;
    if (typeof s.examDutyPhoneOpened !== 'boolean') s.examDutyPhoneOpened = false;
    if (typeof s.examProctorStep !== 'number') s.examProctorStep = 0;
    if (typeof s.semesterSummaryGrace !== 'boolean') s.semesterSummaryGrace = false;
    if (typeof s.semesterRewardPaidSem !== 'number') s.semesterRewardPaidSem = 0;
    if (typeof s.hsgPlan !== 'number') s.hsgPlan = 0;
    if (typeof s.hsgTopicName !== 'string') s.hsgTopicName = '';
    if (typeof s.seenFirstFridayTip !== 'boolean') s.seenFirstFridayTip = false;
    if (!s.dayStartSnap || typeof s.dayStartSnap !== 'object') {
      s.dayStartSnap = {
        day: s.day,
        energy: s.energy,
        morale: s.morale,
        quality: s.quality,
        reputation: s.reputation,
        money: s.money,
        gradedPapers: (s.totalStats && s.totalStats.gradedPapers) || 0,
        tutorSessions: (s.totalStats && s.totalStats.tutorSessions) || 0
      };
    }
    if (typeof s.teacherName !== 'string') s.teacherName = '';
    if (s.teacherGender !== 'male' && s.teacherGender !== 'female') s.teacherGender = 'male';
    if (!s.saveCode) s.saveCode = generateSaveCode();
    if (!s.lastSavedAt) s.lastSavedAt = Date.now();
    s.getSemester = () => Math.floor((s.day - 1) / 30) + 1;
    s.getSemDay = () => ((s.day - 1) % 30) + 1;
    s.getWeekInSem = () => Math.floor((s.getSemDay() - 1) / 7) + 1;
    s.getDayOfWeek = () => {
      const sd = s.getSemDay();
      if (sd === 29) return 7;
      if (sd === 30) return 8;
      return (sd - 1) % 7;
    };
    s.getWeekNumber = () => (s.getSemester() - 1) * 4 + Math.min(4, Math.floor((s.getSemDay() - 1) / 7) + 1);
    s.getWeekdayName = () => {
      if (s.slot === 'coming_soon' || (HK2_COMING_SOON && s.day >= 31)) return 'Sắp ra mắt';
      const sd = s.getSemDay();
      if (sd === 29) return 'Coi thi HK';
      if (sd === 30) return 'Chấm thi HK';
      return window.GameData.WEEKDAYS[(sd - 1) % 7];
    };
    s.getTotalPapers = () => s.paperBatches.reduce((sum, b) => sum + b.count, 0);
    s.getSemesterExamRemaining = () =>
      s.paperBatches.filter((b) => b.isSemesterExam && b.count > 0).reduce((sum, b) => sum + b.count, 0);
    s.getEarliestDue = () => {
      const active = s.paperBatches.filter((b) => b.count > 0);
      if (!active.length) return null;
      return active.reduce((min, b) => (b.dueDay < min ? b.dueDay : min), active[0].dueDay);
    };
    s.hasOverduePapers = () => s.paperBatches.some((b) => b.count > 0 && b.dueDay < s.day);
    return s;
  }

  function readSaveVault() {
    try {
      const raw = localStorage.getItem(SAVE_VAULT_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeSaveVault(vault) {
    try {
      localStorage.setItem(SAVE_VAULT_KEY, JSON.stringify(vault));
    } catch (e) {}
  }

  function generateSaveCode() {
    const digits = '0123456789';
    const lowers = 'abcdefghijklmnopqrstuvwxyz';
    const uppers = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const all = digits + lowers + uppers;
    const vault = readSaveVault();
    for (let attempt = 0; attempt < 80; attempt++) {
      const chars = [
        digits[Math.floor(Math.random() * digits.length)],
        lowers[Math.floor(Math.random() * lowers.length)],
        uppers[Math.floor(Math.random() * uppers.length)],
        all[Math.floor(Math.random() * all.length)],
        all[Math.floor(Math.random() * all.length)]
      ];
      for (let i = chars.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = chars[i];
        chars[i] = chars[j];
        chars[j] = tmp;
      }
      const code = chars.join('');
      if (code !== ADMIN_CODE && !vault[code]) return code;
    }
    return 'G7k2M';
  }

  function setAdminMode(enabled) {
    isAdminMode = !!enabled;
    try {
      if (isAdminMode) sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      else sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (e) {}
  }

  function copyTextToClipboard(text, onDone) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(() => onDone && onDone(true)).catch(() => {
        fallbackCopy(text, onDone);
      });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      onDone && onDone(!!ok);
    } catch (e) {
      onDone && onDone(false);
    }
  }

  function formatSavedTime(ts) {
    if (!ts) return 'Vừa lưu';
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function saveState() {
    if (!state) return;
    try {
      if (!state.saveCode) state.saveCode = generateSaveCode();
      state.lastSavedAt = Date.now();
      const plain = JSON.parse(JSON.stringify(state));
      localStorage.setItem(SAVE_KEY, JSON.stringify(plain));
      localStorage.setItem(ACTIVE_CODE_KEY, state.saveCode);
      const vault = readSaveVault();
      vault[state.saveCode] = plain;
      writeSaveVault(vault);
    } catch (e) {}
  }

  function loadSavedState() {
    try {
      const activeCode = localStorage.getItem(ACTIVE_CODE_KEY);
      if (activeCode) {
        const vault = readSaveVault();
        if (vault[activeCode] && vault[activeCode].day && vault[activeCode].shift) {
          return attachStateHelpers(vault[activeCode]);
        }
      }
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.day || !parsed.shift) return null;
      if (!parsed.saveCode) {
        parsed.saveCode = generateSaveCode();
        const vault = readSaveVault();
        vault[parsed.saveCode] = parsed;
        writeSaveVault(vault);
        localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
        localStorage.setItem(ACTIVE_CODE_KEY, parsed.saveCode);
      }
      return attachStateHelpers(parsed);
    } catch (e) {
      return null;
    }
  }

  function loadStateByCode(code) {
    const clean = String(code || '').trim();
    if (!clean) return null;
    const vault = readSaveVault();
    const found = vault[clean];
    if (!found || !found.day || !found.shift) return null;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(found));
      localStorage.setItem(ACTIVE_CODE_KEY, clean);
    } catch (e) {}
    return attachStateHelpers(found);
  }

  function clearSave() {
    // Chỉ gỡ liên kết phiên hiện tại, vẫn giữ bản sao theo mã 5 ký tự trong vault để khôi phục nếu cần!
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(ACTIVE_CODE_KEY);
    } catch (e) {}
  }

  function setupAutoSaveListeners() {
    if (autoSaveTimer) clearInterval(autoSaveTimer);
    autoSaveTimer = setInterval(() => {
      if (state && !state.ended && (uiMode === 'playing' || uiMode === 'minigame')) {
        saveState();
        spawnFloatingToast(`${ico('check', 13)} Tự động lưu • Mã ${state.saveCode}`);
      }
    }, AUTOSAVE_INTERVAL_MS);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && state && !state.ended) {
        saveState();
      }
    });
    window.addEventListener('pagehide', () => {
      if (state && !state.ended) saveState();
    });
    window.addEventListener('beforeunload', () => {
      if (state && !state.ended) saveState();
    });
  }

  function applyDeltas(deltas) {
    if (!deltas || !state) return;
    const chips = [];

    if (deltas.energy) {
      state.energy = clamp(state.energy + deltas.energy, 0, 100);
      chips.push(`${ico('energy', 13)} ${deltas.energy > 0 ? '+' : ''}${deltas.energy}`);
    }
    if (deltas.morale) {
      let m = deltas.morale;
      if (m > 0 && state.buffs.weekBuff === 'inspired') m += 2;
      state.morale = clamp(state.morale + m, 0, 100);
      chips.push(`${ico('morale', 13)} ${m > 0 ? '+' : ''}${m}`);
    }
    if (deltas.quality) {
      state.quality = clamp(state.quality + deltas.quality, 0, 100);
      chips.push(`${ico('quality', 13)} ${deltas.quality > 0 ? '+' : ''}${deltas.quality}%`);
    }
    if (deltas.reputation) {
      state.reputation = clamp(state.reputation + deltas.reputation, 0, 100);
      chips.push(`${ico('reputation', 13)} ${deltas.reputation > 0 ? '+' : ''}${deltas.reputation}`);
    }
    if (deltas.money) {
      state.money = Math.max(0, state.money + deltas.money);
      chips.push(`${ico('money', 13)} ${deltas.money > 0 ? '+' : ''}${formatShortVND(deltas.money)}`);
    }

    if (chips.length) {
      spawnFloatingToast(chips.join('<span class="toast-sep">•</span>'));
    }
  }

  function spawnFloatingToast(html) {
    const host = $('#toast-layer');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'float-toast';
    el.innerHTML = html;
    host.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function addPaperBatch(count, label) {
    if (count <= 0) return;
    state.paperBatches.push({
      id: state.nextBatchId++,
      label: label || `Bài Toán Ngày ${state.day}`,
      count,
      createdDay: state.day,
      dueDay: state.day + 3,
      templateIds: window.MathBank ? window.MathBank.pickExamTemplates(5) : [],
      overduePenalized: false
    });
    const total = state.getTotalPapers();
    if (total > state.totalStats.maxBacklog) {
      state.totalStats.maxBacklog = total;
    }
  }

  function addSemesterExamBatch() {
    const sem = state.getSemester();
    const semEndDay = sem * 30; // Ngày 30, 60, 90...
    const exists = state.paperBatches.some((b) => b.isSemesterExam && b.semester === sem && b.count > 0);
    if (exists) return;
    state.paperBatches.push({
      id: state.nextBatchId++,
      label: `Bài thi Học kỳ ${sem}`,
      count: state.classSize,
      createdDay: state.day,
      dueDay: semEndDay,
      isSemesterExam: true,
      semester: sem,
      templateIds: window.MathBank ? window.MathBank.pickExamTemplates(5) : [],
      graceExtended: false,
      overduePenalized: false
    });
    const total = state.getTotalPapers();
    if (total > state.totalStats.maxBacklog) {
      state.totalStats.maxBacklog = total;
    }
  }

  function openSemesterSummary(withGrace) {
    const sem = state.getSemester();
    state.semesterSummaryGrace = Boolean(withGrace);
    if (withGrace) {
      for (const b of state.paperBatches) {
        if (b.isSemesterExam && b.count > 0 && b.dueDay <= state.day) {
          b.dueDay = state.day + 1; // Du di sang Ngày 31 (đầu HK mới)!
          b.graceExtended = true;
        }
      }
    } else if (state.semesterRewardPaidSem < sem) {
      state.semesterRewardPaidSem = sem;
      applyDeltas({ reputation: 8, morale: 6, money: 150000 });
      window.GameAudio && window.GameAudio.coin();
    }
    state.slot = 'semester_summary';
    pendingOutcome = null;
    currentClassStep = null;
    activeEvent = null;
    saveState();
    renderApp();
  }

  function gradePapers(amount, preferSemesterExam = false) {
    if (amount <= 0) return { actuallyGraded: 0, completedOnTime: 0 };
    state.paperBatches.sort((a, b) => {
      if (preferSemesterExam) {
        const aSem = a.isSemesterExam ? 0 : 1;
        const bSem = b.isSemesterExam ? 0 : 1;
        if (aSem !== bSem) return aSem - bSem;
      }
      return a.dueDay - b.dueDay;
    });
    let left = amount;
    let actuallyGraded = 0;
    let completedOnTime = 0;

    for (const batch of state.paperBatches) {
      if (left <= 0) break;
      if (batch.count <= 0) continue;
      const take = Math.min(batch.count, left);
      batch.count -= take;
      left -= take;
      actuallyGraded += take;
      if (batch.count === 0 && batch.dueDay >= state.day) {
        completedOnTime++;
      }
    }
    state.paperBatches = state.paperBatches.filter((b) => b.count > 0);
    state.weeklyStats.gradedPapers += actuallyGraded;
    state.totalStats.gradedPapers += actuallyGraded;
    return { actuallyGraded, completedOnTime };
  }

  function checkCriticalStates() {
    if (!state || state.ended) return false;
    if (state.morale <= 0) {
      triggerEnding('burnout');
      return true;
    }
    if (state.energy <= 0) {
      state.totalStats.sickDays++;
      window.GameAudio && window.GameAudio.alert();
      applyDeltas({ reputation: -12, morale: -5 });
      state.energy = 45;
      state.buffs.sleepDeprived = false;
      state.buffs.sleepDeprivedTomorrow = false;
      pendingOutcome = {
        title: 'Bạn bị kiệt sức và ngã bệnh!',
        icon: 'sick',
        text: 'Thể lực chạm 0 khiến bạn sốt cao phải xin nghỉ ốm mất trọn 1 ngày làm việc (-12 Uy tín). Hôm sau bạn hồi lại 45 Thể lực để tiếp tục.',
        onNext: () => advanceToNextDay(true)
      };
      saveState();
      renderApp();
      return true;
    }
    return false;
  }

  function isHSGSessionSlot() {
    if (!state || state.getSemester() < 2) return false;
    if (state.getDayOfWeek() !== 4) return false; // Chỉ buổi trái ca ngày Thứ 6
    if (state.day === 42) return false; // Miễn bồi dưỡng ngày Khai xuân Lì xì
    return (
      (state.shift === 'morning' && state.slot === 'afternoon') ||
      (state.shift === 'afternoon' && state.slot === 'morning')
    );
  }

  function determineSceneType() {
    if (!state) return 'classroom';
    if (activeMinigame === 'grading' || activeMinigame === 'hsgprep') return 'home';
    if (activeMinigame === 'tutoring') return 'tutoring';
    if (activeMinigame === 'yard' || activeMinigame === 'camp') return 'yard';
    if (activeMinigame === 'lixi') return 'classroom';
    if (state.slot === 'tet_holiday') return 'chill';
    if (state.slot === 'camp_day') return 'yard';
    if (isHSGSessionSlot()) return 'tutoring';
    if (state.slot === 'exam_proctor' || state.slot === 'semester_summary' || state.slot === 'final_exam') return 'classroom';
    if (state.slot === 'exam_grade_am' || state.slot === 'exam_grade_pm' || state.slot === 'exam_grade_eve') return 'home';
    if (state.slot === 'sat_afternoon') {
      return state.satChillPending ? 'chill' : 'staffroom';
    }
    if (state.slot === 'sat_morning') {
      const hasDeptMeeting = state.getWeekInSem() === 2 || state.getWeekInSem() === 4;
      if (hasDeptMeeting) return 'staffroom';
      return state.weekendTasks.length > 0 ? 'staffroom' : 'chill';
    }
    if (state.slot === 'sunday') return 'chill';
    if (state.slot === 'noon') return 'staffroom';
    if (state.slot === 'morning') return state.shift === 'morning' ? 'classroom' : 'home';
    if (state.slot === 'afternoon') return state.shift === 'afternoon' ? 'classroom' : 'home';
    if (pendingOutcome && pendingOutcome.sceneOverride) return pendingOutcome.sceneOverride;
    return 'home';
  }

  function getEveningEnergyCost(baseCost) {
    return state.upgrades.ergoChair ? Math.round(baseCost * 0.65) : baseCost;
  }

  // =========================================================================
  // VÒNG LẶP THỜI GIAN ĐA HỌC KỲ (MỖI 30 NGÀY = 1 HỌC KỲ)
  // =========================================================================
  function advanceSlot() {
    if (checkCriticalStates()) return;

    const semDay = state.getSemDay();
    const dow = state.getDayOfWeek();
    const order = ['morning', 'noon', 'afternoon', 'evening1', 'evening2'];

    if (state.slot === 'tet_holiday' || state.slot === 'camp_day') {
      advanceToNextDay(false);
      return;
    }

    if (semDay === 29) {
      if (state.slot === 'exam_proctor') {
        state.slot = 'evening1';
        enterCurrentSlot();
        return;
      }
      if (state.slot === 'evening1') {
        state.slot = 'evening2';
        enterCurrentSlot();
        return;
      }
      if (state.slot === 'evening2') {
        if (state.getTotalPapers() > 0) {
          state.slot = 'latenight';
          enterCurrentSlot();
          return;
        }
        advanceToNextDay(false);
        return;
      }
      advanceToNextDay(false);
      return;
    }

    if (semDay === 30) {
      if (state.slot === 'exam_grade_am') {
        state.slot = 'exam_grade_pm';
        enterCurrentSlot();
        return;
      }
      if (state.slot === 'exam_grade_pm') {
        state.slot = 'exam_grade_eve';
        enterCurrentSlot();
        return;
      }
      if (state.slot === 'exam_grade_eve') {
        if (state.getSemesterExamRemaining() > 0) {
          state.slot = 'latenight';
          enterCurrentSlot();
          return;
        }
        openSemesterSummary(false);
        return;
      }
      if (state.slot === 'latenight') {
        openSemesterSummary(state.getSemesterExamRemaining() > 0);
        return;
      }
      if (state.slot === 'semester_summary') {
        advanceToNextDay(false);
        return;
      }
    }

    if (dow <= 4) {
      const idx = order.indexOf(state.slot);
      if (idx >= 0 && idx < order.length - 1) {
        state.slot = order[idx + 1];
        enterCurrentSlot();
        return;
      }

      if (state.slot === 'evening2') {
        const hasUrgentPaper = state.paperBatches.some((b) => b.count > 0 && b.dueDay <= state.day + 1);
        // Thứ 6 là tiết Sinh Hoạt Lớp nên tối Thứ 5 (dow===3) KHÔNG cần soạn giáo án Toán!
        // Riêng từ HK2+, tối Thứ 5 cần soạn Chuyên đề HSG nếu chưa soạn (trừ ngày 41 nghỉ Tết).
        const tomorrowNeedsPlan = dow < 3 && state.lessonPlan === 0;
        const tomorrowNeedsHsg = dow === 3 && state.getSemester() >= 2 && state.day !== 41 && state.hsgPlan === 0;
        if (hasUrgentPaper || tomorrowNeedsPlan || tomorrowNeedsHsg) {
          state.slot = 'latenight';
          enterCurrentSlot();
          return;
        }
        advanceToNextDay(false);
        return;
      }

      if (state.slot === 'latenight') {
        advanceToNextDay(false);
        return;
      }
    } else if (dow === 5) {
      // Thứ 7: Sáng họp Tổ CM; nếu còn lịch hẹn phụ huynh hoặc lịch chill buổi chiều -> sang Chiều Thứ 7!
      if (state.slot === 'sat_morning') {
        if (state.weekendTasks.length > 0) {
          state.slot = 'sat_afternoon';
          state.satChillPending = false;
          enterCurrentSlot();
          return;
        }
        if (state.satChillPending) {
          state.slot = 'sat_afternoon';
          enterCurrentSlot();
          return;
        }
      }
      state.satChillPending = false;
      advanceToNextDay(false);
    } else {
      advanceToNextDay(false);
    }
  }

  function captureDaySnapshot() {
    if (!state) return;
    state.dayStartSnap = {
      day: state.day,
      energy: state.energy,
      morale: state.morale,
      quality: state.quality,
      reputation: state.reputation,
      money: state.money,
      gradedPapers: state.totalStats.gradedPapers,
      tutorSessions: state.totalStats.tutorSessions
    };
  }

  function calcNightSleepGain() {
    let nightSleep = 14 + (state.upgrades.deskLamp ? 6 : 0);
    if (state.buffs.coffeeToday && state.buffs.teaToday) nightSleep += 2;
    else if (state.buffs.coffeeToday) nightSleep -= 10;
    else if (state.buffs.teaToday) nightSleep += 12;
    if (state.buffs.weekBuff === 'refreshed') nightSleep += 6;
    return Math.max(0, nightSleep);
  }

  function advanceToNextDay(fromSickDay) {
    if (fromSickDay || (HK2_COMING_SOON && state.day >= 30)) {
      commitAdvanceToNextDay(fromSickDay);
      return;
    }

    const snap = state.dayStartSnap || {
      energy: state.energy,
      morale: state.morale,
      quality: state.quality,
      reputation: state.reputation,
      money: state.money,
      gradedPapers: state.totalStats.gradedPapers,
      tutorSessions: state.totalStats.tutorSessions
    };
    const planObj = window.GameData.LESSON_LEVELS[state.lessonPlan] || { name: 'Chưa soạn' };
    dayEndData = {
      finishedDay: state.day,
      finishedSem: state.getSemester(),
      finishedWeekday: state.getWeekdayName(),
      nextDay: state.day + 1,
      stats: {
        energy: state.energy,
        morale: state.morale,
        quality: state.quality,
        reputation: state.reputation,
        money: state.money
      },
      deltas: {
        energy: state.energy - snap.energy,
        morale: state.morale - snap.morale,
        quality: state.quality - snap.quality,
        reputation: state.reputation - snap.reputation,
        money: state.money - snap.money
      },
      gradedToday: Math.max(0, state.totalStats.gradedPapers - (snap.gradedPapers || 0)),
      tutorToday: Math.max(0, state.totalStats.tutorSessions - (snap.tutorSessions || 0)),
      totalPapersLeft: state.getTotalPapers(),
      lessonPlanName: planObj.name,
      nightSleepPreview: calcNightSleepGain(),
      sleepDeprivedTomorrow: !!state.buffs.sleepDeprivedTomorrow,
      phase: 'sleep'
    };

    if (dayEndTimer) {
      clearTimeout(dayEndTimer);
      dayEndTimer = null;
    }
    pendingOutcome = null;
    currentClassStep = null;
    activeEvent = null;
    activeMinigame = null;
    shopOpen = false;
    menuOpen = false;
    uiMode = 'day_end';
    window.GameAudio && window.GameAudio.chill();
    saveState();
    renderApp();
  }

  function commitAdvanceToNextDay(fromSickDay) {
    if (dayEndTimer) {
      clearTimeout(dayEndTimer);
      dayEndTimer = null;
    }
    dayEndData = null;
    uiMode = 'playing';
    state.day++;
    pendingOutcome = null;
    currentClassStep = null;
    activeEvent = null;
    state.sundayActionUsed = false;
    state.examDutyPhonePending = false;
    state.examDutyPhoneOpened = false;
    state.semesterSummaryGrace = false;

    if (HK2_COMING_SOON && state.day >= 31) {
      state.day = 31;
      state.slot = 'coming_soon';
      activeMinigame = null;
      shopOpen = false;
      menuOpen = false;
      uiMode = 'coming_soon';
      saveState();
      renderApp();
      return;
    }

    const morningNotes = [];
    if (!fromSickDay) {
      let nightSleep = 14 + (state.upgrades.deskLamp ? 6 : 0);
      if (state.buffs.coffeeToday && state.buffs.teaToday) {
        nightSleep += 2;
        morningNotes.push('Trà hoa cúc tối qua đã trung hòa bớt caffeine từ cà phê sữa đá, giúp bạn vẫn chợp mắt êm ái (+2 Thể lực).');
      } else if (state.buffs.coffeeToday) {
        nightSleep -= 10;
        morningNotes.push('Cà phê sữa đá hôm qua khiến bạn hơi trằn trọc (-10 Thể lực hồi phục).');
      } else if (state.buffs.teaToday) {
        nightSleep += 12;
        morningNotes.push('Trà hoa cúc giúp bạn ngủ cực sâu (+12 Thể lực).');
      }
      if (state.buffs.weekBuff === 'refreshed') {
        nightSleep += 6;
      }
      state.energy = clamp(state.energy + Math.max(0, nightSleep), 0, 100);
    }

    if (state.upgrades.ipadPro) {
      state.reputation = clamp(state.reputation + 2, 0, 100);
    }

    state.buffs.coffeeToday = false;
    state.buffs.teaToday = false;

    if (state.buffs.sleepDeprivedTomorrow) {
      state.buffs.sleepDeprived = true;
      state.buffs.sleepDeprivedTomorrow = false;
      const loss = state.upgrades.deskLamp ? 10 : 20;
      state.energy = clamp(state.energy - loss, 5, 100);
      morningNotes.push(`Hiệu ứng Thiếu ngủ do cày đêm: mất sẵn ${loss} Thể lực${state.upgrades.deskLamp ? ' (Đèn chống cận giảm một nửa!)' : ''} và nhịp lớp khó hơn hôm nay!`);
    } else {
      state.buffs.sleepDeprived = false;
    }

    let newlyOverdue = 0;
    for (const batch of state.paperBatches) {
      if (batch.count > 0 && batch.dueDay < state.day && !batch.overduePenalized) {
        batch.overduePenalized = true;
        newlyOverdue++;
        state.totalStats.overdueCount++;
      }
    }
    if (newlyOverdue > 0) {
      const pen = newlyOverdue * 15;
      state.reputation = clamp(state.reputation - pen, 0, 100);
      state.morale = clamp(state.morale - 8, 0, 100);
      window.GameAudio && window.GameAudio.alert();
      morningNotes.unshift(`TRỄ HẠN CHẤM BÀI! ${newlyOverdue} lô bài quá hạn: -${pen} Uy tín, -8 Tinh thần!`);
    }

    const sem = state.getSemester();
    const semDay = state.getSemDay();
    const dow = state.getDayOfWeek();

    // Ngày 29 của học kỳ (29, 59, 89...): Đi coi thi Học kỳ -> Tối 29 bắt đầu chấm bài!
    if (semDay === 29) {
      state.slot = 'exam_proctor';
      state.examProctorStep = 0;
      if (!state.examDutyRoom) {
        state.examDutyRoom = 'Phòng thi 08';
        state.examDutyRole = 'Giám thị 1';
      }
      if (checkCriticalStates()) return;
      enterCurrentSlot();
      return;
    }

    // Ngày 30 của học kỳ (30, 60, 90...): Nguyên ngày chấm & trả xấp bài thi Học kỳ!
    if (semDay === 30) {
      state.slot = 'exam_grade_am';
      if (checkCriticalStates()) return;
      enterCurrentSlot();
      return;
    }

    // Ngày 40 & 41 (Thứ 4 & Thứ 5 Tuần 2 HK2): Kỳ nghỉ Tết Nguyên Đán (đại diện 1 tuần nghỉ Tết, miễn phạt tuần này!)
    if (state.day === 40 || state.day === 41) {
      state.slot = 'tet_holiday';
      state.weeklyTestGivenWeek = Math.max(state.weeklyTestGivenWeek, state.getWeekNumber());
      state.equipmentBookDoneWeek = Math.max(state.equipmentBookDoneWeek, state.getWeekNumber());
      state.energy = clamp(state.energy + 20, 0, 100);
      state.morale = clamp(state.morale + 15, 0, 100);
      if (checkCriticalStates()) return;
      enterCurrentSlot();
      return;
    }

    // Ngày 52 (Thứ 2 Tuần 4 HK2 — đã né Thứ 7 Ngày 50 & CN Ngày 51!): Hội trại Thanh niên 26/3!
    if (state.day === 52) {
      state.slot = 'camp_day';
      if (checkCriticalStates()) return;
      enterCurrentSlot();
      return;
    }

    // Khai giảng Học kỳ mới (Ngày 31, 61, 91...)
    if (semDay === 1 && state.day > 1) {
      const graceLeft = state.getSemesterExamRemaining();
      morningNotes.push(
        `CHÀO MỪNG HỌC KỲ ${sem} (Ngày ${state.day})! ` +
          (sem >= 2
            ? `Từ HK${sem}, bạn nhận thêm lớp Bồi dưỡng HSG Toán vào buổi trái ca Thứ 6 (nhớ soạn Chuyên đề HSG trước!). Ngoài ra HK2 còn có Kỳ nghỉ Tết (Ngày 40–41), Khai xuân Lì xì (Ngày 42) và Hội trại 26/3 (Thứ 2 Ngày 52 — né T7/CN)!`
            : `Một học kỳ mới bắt đầu với 4 tuần giảng dạy và kỳ thi cuối kỳ ở Ngày ${sem * 30 - 1}–${sem * 30}.`) +
          (graceLeft > 0 ? ` Lưu ý: Bạn vẫn còn ${graceLeft} bài thi Học kỳ ${sem - 1} được du di hạn chót trong hôm nay!` : '')
      );
    }

    if (dow === 3 && state.weeklyTestGivenWeek < state.getWeekNumber()) {
      morningNotes.push('NHẮC NHỞ NGÀY DẠY CUỐI TUẦN (THỨ 5): Thứ 6 là tiết Sinh Hoạt Lớp nên hôm nay là ngày dạy Toán cuối cùng trong tuần — BẮT BUỘC cho lớp kiểm tra 15 phút cuối tiết để đủ cột điểm tuần!');
    }
    if (dow === 4 && state.weeklyTestGivenWeek < state.getWeekNumber()) {
      state.reputation = clamp(state.reputation - 15, 0, 100);
      state.quality = clamp(state.quality - 6, 0, 100);
      window.GameAudio && window.GameAudio.alert();
      morningNotes.unshift('THIẾU CỘT ĐIỂM KIỂM TRA TUẦN! Bạn chưa cho lớp làm bài kiểm tra nào từ Thứ 2 đến Thứ 5: -15 Uy tín, -6% Chất lượng!');
    }
    if (dow === 0) {
      const prevWeek = state.getWeekNumber() - 1;
      if (prevWeek >= 1 && state.equipmentBookDoneWeek < prevWeek) {
        state.reputation = clamp(state.reputation - 10, 0, 100);
        state.morale = clamp(state.morale - 5, 0, 100);
        window.GameAudio && window.GameAudio.alert();
        morningNotes.unshift(`CHƯA GHI SỔ ĐỒ DÙNG TUẦN ${prevWeek}! Sổ để tại Phòng Giáo Viên không mang về nhà được — Tổ Thiết Bị nhắc nhở: -10 Uy tín, -5 Tinh thần!`);
      }
      state.weeklyStats.tutorSessions = 0;
      state.weeklyStats.tutorIncome = 0;
      state.weeklyStats.gradedPapers = 0;
    }

    if (dow === 5) {
      state.slot = 'sat_morning';
      state.buffs.weekBuff = null;
    } else if (dow === 6) {
      state.slot = 'sunday';
      const weekNum = state.getWeekNumber();
      if (state.weeklyStats.salaryPaidForWeek < weekNum) {
        const baseSalary = 800000;
        const repBonus = state.reputation >= 80 ? 100000 : 0;
        state.money += baseSalary + repBonus;
        state.weeklyStats.salaryPaidForWeek = weekNum;
        window.GameAudio && window.GameAudio.coin();
      }
    } else {
      state.slot = 'morning';
    }

    if (checkCriticalStates()) return;

    if (morningNotes.length > 0 && dow <= 4) {
      pendingOutcome = {
        title: `Chào ngày mới — HK${sem} • Ngày ${state.day} (${state.getWeekdayName()})`,
        icon: newlyOverdue > 0 ? 'warning' : 'morning',
        text: morningNotes.join('\n\n'),
        onNext: () => {
          pendingOutcome = null;
          enterCurrentSlot();
        }
      };
      saveState();
      renderApp();
      return;
    }

    enterCurrentSlot();
  }

  function enterCurrentSlot() {
    currentClassStep = null;
    activeEvent = null;

    if (HK2_COMING_SOON && state && (state.slot === 'coming_soon' || (!isAdminMode && state.day >= 31))) {
      state.day = 31;
      state.slot = 'coming_soon';
      uiMode = 'coming_soon';
      saveState();
      renderApp();
      return;
    }

    const isTeachingSlot =
      (state.slot === 'morning' && state.shift === 'morning') ||
      (state.slot === 'afternoon' && state.shift === 'afternoon');

    if (isTeachingSlot) {
      const dow = state.getDayOfWeek();
      // NGÀY 42 (THỨ 6 TUẦN 2 HK2): KHAI XUÂN ĐẦU NĂM & MINI-GAME LÌ XÌ TOÁN HỌC!
      if (state.day === 42) {
        currentClassStep = 'lixi';
        activeEvent = { title: 'Khai xuân đầu năm — Hái lộc Lì xì Toán học' };
        window.GameAudio && window.GameAudio.schoolBell();
      } else if (dow === 4) {
        // THỨ 6 KHÔNG DẠY TOÁN MÀ LÀ TIẾT SINH HOẠT LỚP!
        const picked = window.GameData.FRIDAY_VIOLATIONS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
        currentClassStep = 'homeroom';
        activeEvent = { step: 'intro', list: picked, idx: 0, log: [] };
        window.GameAudio && window.GameAudio.schoolBell();
      } else if (dow === 0 && state.mondayPenaltyChecks && state.mondayPenaltyChecks.length > 0) {
        // THỨ 2: THU BÀI CHÉP PHẠT TỪ TIẾT SINH HOẠT THỨ 6 TUẦN TRƯỚC!
        currentClassStep = 'collect_penalty';
        activeEvent = { students: state.mondayPenaltyChecks.slice() };
        window.GameAudio && window.GameAudio.schoolBell();
      } else {
        currentClassStep = 'event';
        activeEvent = pickClassEvent();
        window.GameAudio && window.GameAudio.schoolBell();
      }
    }

    const isChillNow =
      (state.slot === 'sat_morning' &&
        (state.getWeekInSem() === 1 || state.getWeekInSem() === 3) &&
        state.weekendTasks.length === 0) ||
      (state.slot === 'sat_afternoon' && state.satChillPending);

    if (isChillNow && state.chillAutoRecoveredDay !== state.day) {
      state.chillAutoRecoveredDay = state.day;
      applyDeltas({ energy: 40, morale: 30 });
      window.GameAudio && window.GameAudio.chill();
    }

    if (state.day === 5 && !state.seenFirstFridayTip) {
      firstFridayTipOpen = true;
      state.seenFirstFridayTip = true;
    }

    if (!state.dayStartSnap || state.dayStartSnap.day !== state.day) {
      captureDaySnapshot();
    }

    saveState();
    renderApp();
  }

  function pickClassEvent() {
    const semDay = state.getSemDay();
    if (semDay === 10) return window.GameData.MILESTONE_EVENTS.day10_dugio;
    if (semDay === 15) return window.GameData.MILESTONE_EVENTS.day15_midterm;
    if (semDay === 25) return window.GameData.MILESTONE_EVENTS.day29_sprint;

    const pool = window.GameData.RANDOM_EVENTS;
    // Ngày đầu tiên ưu tiên sự kiện có hoạt cảnh 3D lớp trưởng đi lên báo cáo (Truy tìm Sổ Đầu Bài)!
    if (state.day === 1 && !state.usedEventIds.includes('quen_so_dau_bai')) {
      state.usedEventIds.push('quen_so_dau_bai');
      return pool.find((e) => e.id === 'quen_so_dau_bai') || pool[0];
    }
    let candidates = pool.filter((e) => !state.usedEventIds.includes(e.id));
    if (candidates.length === 0) {
      state.usedEventIds = [];
      candidates = pool;
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    state.usedEventIds.push(chosen.id);
    return { ...chosen, phoneOpened: false };
  }

  // =========================================================================
  // KHỞI CHẠY 3 MINI-GAME
  // =========================================================================
  function startTeachingMinigame() {
    uiMode = 'minigame';
    activeMinigame = 'rhythm';
    renderApp();
    const zone = $('#action-zone');
    const overlay = $('#stage-overlay');
    window.GameMinigames.startRhythm45(
      zone,
      overlay,
      {
        day: state.day,
        classSize: state.classSize || 42,
        lessonPlan: state.lessonPlan,
        isExhausted: state.energy < 20,
        isSleepDeprived: state.buffs.sleepDeprived,
        hasSmartBoard: state.upgrades.smartBoard,
        isInspect: state.day === 10,
        pickMidclassIncident: () => {
          const all = window.GameData.MIDCLASS_INCIDENTS || [];
          let pool = all.filter((x) => !state.usedMidclassIds.includes(x.id));
          if (pool.length === 0) {
            state.usedMidclassIds = [];
            pool = all;
          }
          const picked = pool[Math.floor(Math.random() * pool.length)];
          if (picked) state.usedMidclassIds.push(picked.id);
          saveState();
          return picked;
        }
      },
      (res) => {
        uiMode = 'playing';
        activeMinigame = null;
        let energyCost = state.lessonPlan === 0 ? 28 : 14;
        if (state.upgrades.proMic) energyCost = Math.round(energyCost * 0.7);
        if (state.buffs.lozengeActive) {
          energyCost = Math.round(energyCost * 0.5);
          state.buffs.lozengeActive = false;
        }

        let qualityGain = 0;
        let moraleDelta = 0;
        let repDelta = state.upgrades.proMic ? 2 : 0;

        if (state.lessonPlan === 0) {
          qualityGain = 0;
          moraleDelta = -6;
          repDelta -= 4;
        } else {
          const baseQ = state.lessonPlan === 2 ? 5 : 3;
          const perfQ = Math.round((res.accuracy / 100) * (state.lessonPlan === 2 ? 4 : 3));
          qualityGain = baseQ + perfQ + (state.upgrades.smartBoard ? 3 : 0);
          moraleDelta = res.accuracy >= 70 ? 4 : -2;
          repDelta += state.lessonPlan === 2 && res.accuracy >= 70 ? 4 : res.accuracy >= 60 ? 2 : 0;
        }

        if (state.buffs.chalkActive) {
          qualityGain += 4;
          repDelta += 4;
          state.buffs.chalkActive = false;
        }

        let extraMsg = '';
        if (res.isGroupMode) {
          extraMsg += `\nTiết Hoạt Động Nhóm (4 Tổ) diễn ra sôi nổi!`;
        } else if (res.handledByType) {
          if (res.ratioId === 'sleepy') {
            extraMsg += `\nHôm nay lớp buồn ngủ nhiều — bạn đã la gọi dậy ${res.handledByType.sleep} học sinh!`;
          } else if (res.ratioId === 'eager') {
            extraMsg += `\nHôm nay lớp hăng hái giơ tay — bạn đã khen ngợi ${res.handledByType.speak} học sinh!`;
          } else if (res.ratioId === 'chatty') {
            extraMsg += `\nHôm nay lớp khá ồn — bạn đã nhắc nhở trật tự ${res.handledByType.talk} lượt!`;
          }
        }
        if (res.incidentBonus && res.incidentBonus.note) {
          qualityGain += res.incidentBonus.quality || 0;
          repDelta += res.incidentBonus.reputation || 0;
          moraleDelta += res.incidentBonus.morale || 0;
          extraMsg += res.incidentBonus.note;
        }
        if (state.day === 10) {
          if (state.lessonPlan === 2 && res.accuracy >= 60) {
            repDelta += 12;
            moraleDelta += 8;
            extraMsg = '\nBan Giám Hiệu khen ngợi tiết Dự giờ thao giảng Toán xuất sắc (+12 Uy tín)!';
          } else {
            repDelta -= 10;
            moraleDelta -= 6;
            extraMsg = '\nTiết Dự giờ chưa trọn vẹn do thiếu KHDH chuẩn hoặc bỏ lỡ nhiều học sinh (-10 Uy tín).';
          }
        }

        if (state.day >= 15 && state.day <= 18) {
          const stormPapers = state.day % 2 === 1 ? state.classSize : Math.round(state.classSize * 0.8);
          addPaperBatch(stormPapers, `Giữa kỳ Toán Day ${state.day}`);
          extraMsg += `\nBão Giữa kỳ: phát sinh ngay +${stormPapers} bài kiểm tra Toán lên bàn làm việc!`;
        }

        applyDeltas({
          energy: -energyCost,
          quality: qualityGain,
          morale: moraleDelta,
          reputation: repDelta
        });

        state.lessonPlan = 0;
        if (checkCriticalStates()) return;

        currentClassStep = 'post';
        let reviewLine = '';
        if (res.accuracy >= 80) {
          reviewLine = `Hôm nay cả lớp học rất tập trung, giữ nhịp tốt (đạt ${res.accuracy}%) và tích cực xây dựng bài Toán! Thầy/cô khen cả lớp!`;
        } else if (res.accuracy >= 55) {
          reviewLine = `Tiết học hôm nay tạm ổn (đạt ${res.accuracy}%), tuy nhiên một số bạn bàn dưới còn hơi mất tập trung, tiết sau cần cố gắng hơn nhé!`;
        } else {
          reviewLine = `Hôm nay lớp hơi ồn và nhiều bạn chưa chú ý vào bài giảng Toán (chỉ đạt ${res.accuracy}%)! Cả lớp cần chấn chỉnh thái độ học ngay!`;
        }
        activeEvent = { res, energyCost, qualityGain, repDelta, extraMsg, reviewLine, closingLine: null, closingMode: null };
        saveState();
        renderApp();
      }
    );
  }

  function launchLessonPrepMinigame(contextLabel, energyBase, afterCallback) {
    uiMode = 'minigame';
    activeMinigame = 'lesson';
    renderApp();
    const zone = $('#action-zone');
    const isInspectTomorrow = state.day === 9 || (state.day === 10 && state.shift === 'afternoon' && state.slot === 'morning');
    window.GameMinigames.startLessonBuilder(
      zone,
      {
        day: state.day,
        isInspectTomorrow,
        isSleepDeprived: state.buffs.sleepDeprived,
        isExhausted: state.energy < 20,
        hasIpad: !!state.upgrades.ipadPro
      },
      (res) => {
        uiMode = 'playing';
        activeMinigame = null;
        const finalLevel = Math.max(state.lessonPlan, res.level);
        state.lessonPlan = finalLevel;
        if (finalLevel === 2) state.totalStats.lessonsPreppedPerfect++;

        applyDeltas({
          energy: -energyBase,
          morale: finalLevel === 2 ? 4 : 0,
          reputation: finalLevel === 2 ? 2 : 0,
          quality: res.hwBonus ? 2 : 0
        });
        if (checkCriticalStates()) return;

        const levelObj = window.GameData.LESSON_LEVELS[finalLevel];
        pendingOutcome = {
          title: `Kế hoạch dạy học đạt mức: ${levelObj.name}`,
          icon: levelObj.icon,
          text:
            finalLevel === 2
              ? `Hoàn thiện ${res.topic} (độ khớp ${res.fit}%).${res.hwBonus ? ' BTVN phân hóa giúp +2% Chất lượng lớp!' : ''}`
              : `KHDH (${res.topic}) đạt mức Sơ sài (${res.fit}%). Đủ đứng lớp ổn định nhưng chưa tối đa hiệu quả.`,
          onNext: () => {
            pendingOutcome = null;
            afterCallback();
          }
        };
        saveState();
        renderApp();
      }
    );
  }

  function pickTutorScenarios(count) {
    const all = (window.GameData && window.GameData.TUTORING_SCENARIOS) || [];
    if (!Array.isArray(state.usedTutorIds)) state.usedTutorIds = [];
    const picked = [];
    for (let i = 0; i < count; i++) {
      let pool = all.filter((sc) => !state.usedTutorIds.includes(sc.id) && !picked.some((p) => p.id === sc.id));
      if (!pool.length) {
        state.usedTutorIds = picked.map((p) => p.id);
        pool = all.filter((sc) => !picked.some((p) => p.id === sc.id));
      }
      if (!pool.length) break;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      picked.push(chosen);
      state.usedTutorIds.push(chosen.id);
    }
    return picked;
  }

  function launchTutoringMinigame(afterCallback) {
    uiMode = 'minigame';
    activeMinigame = 'tutoring';
    renderApp();
    const zone = $('#action-zone');
    const pickedScenarios = pickTutorScenarios(3);
    window.GameMinigames.startTutoringMinigame(
      zone,
      {
        isExhausted: state.energy < 20,
        isSleepDeprived: state.buffs.sleepDeprived,
        scenarios: pickedScenarios
      },
      (res) => {
        uiMode = 'playing';
        activeMinigame = null;
        const cost = getEveningEnergyCost(20);
        state.weeklyStats.tutorSessions++;
        state.weeklyStats.tutorIncome += res.earnings;
        state.totalStats.tutorSessions++;
        applyDeltas({
          money: res.earnings,
          quality: res.qualityBonus,
          energy: -cost,
          morale: res.comprehension >= 80 ? -4 : -10,
          reputation: res.comprehension >= 85 ? 3 : 0
        });
        if (checkCriticalStates()) return;

        pendingOutcome = {
          title: `Kết thúc ca dạy thêm Toán (18:00–21:00)`,
          icon: 'tutor',
          sceneOverride: 'tutoring',
          text: `Hoàn thành trọn vẹn ca dạy thêm tối — xử lý khéo léo các tình huống phát sinh, nhóm đạt ${res.comprehension}% mức hiểu bài! Thu nhập +${formatVND(res.earnings)}, +${res.qualityBonus}% Chất lượng.`,
          onNext: () => {
            pendingOutcome = null;
            afterCallback();
          }
        };
        saveState();
        renderApp();
      }
    );
  }

  function launchHSGPrepMinigame(energyCost, afterCallback) {
    uiMode = 'minigame';
    activeMinigame = 'hsgprep';
    renderApp();
    const zone = $('#action-zone');
    window.GameMinigames.startHSGPrepMinigame(zone, (res) => {
      uiMode = 'playing';
      activeMinigame = null;
      state.hsgPlan = res.perfect ? 2 : 1;
      state.hsgTopicName = res.topic;
      applyDeltas({
        energy: -energyCost,
        reputation: res.perfect ? 4 : 2,
        morale: res.perfect ? 3 : 0
      });
      if (checkCriticalStates()) return;
      pendingOutcome = {
        title: `Đã soạn xong Chuyên đề HSG (${res.hits}/${res.total} chuẩn)`,
        icon: 'trophy',
        text: `${res.topic} đã sẵn sàng cho buổi Bồi dưỡng Đội tuyển HSG trái ca Thứ 6!${res.perfect ? ' Hồ sơ đạt chuẩn Olympiad cấp Tỉnh (+4 Uy tín, +3 Tinh thần)!' : ''}`,
        onNext: () => {
          pendingOutcome = null;
          afterCallback();
        }
      };
      saveState();
      renderApp();
    });
  }

  function launchLixiMinigame(afterCallback) {
    uiMode = 'minigame';
    activeMinigame = 'lixi';
    renderApp();
    const zone = $('#action-zone');
    window.GameMinigames.startLixiMinigame(zone, (res) => {
      uiMode = 'playing';
      activeMinigame = null;
      const spend = Math.min(state.money, res.spent);
      if (spend > 0) state.money -= spend;
      const moraleGain = 10 + res.rightCount * 2;
      const repGain = 3 + res.rightCount;
      const qualGain = Math.min(5, 1 + res.rightCount);
      applyDeltas({ morale: moraleGain, reputation: repGain, quality: qualGain });
      if (checkCriticalStates()) return;
      pendingOutcome = {
        title: `Khai xuân rực rỡ — Phát ${res.rightCount}/${res.total} bao Lì xì!`,
        icon: 'sparkle',
        text: `Cả lớp cười giòn tan đầu năm mới! Bạn đã lì xì vui ${formatVND(spend)}, nhận lại +${moraleGain} Tinh thần, +${repGain} Uy tín và +${qualGain}% Chất lượng lớp!`,
        onNext: () => {
          pendingOutcome = null;
          afterCallback();
        }
      };
      saveState();
      renderApp();
    });
  }

  function launchCampMinigame(afterCallback) {
    uiMode = 'minigame';
    activeMinigame = 'camp';
    renderApp();
    const zone = $('#action-zone');
    window.GameMinigames.startCampMinigame(zone, (res) => {
      uiMode = 'playing';
      activeMinigame = null;
      const rank = res.totalScore >= 85 ? 'Giải Nhất toàn trường' : res.totalScore >= 60 ? 'Giải Nhì Hội trại' : 'Giải Khuyến khích';
      const moraleGain = res.totalScore >= 85 ? 22 : 14;
      const repGain = res.totalScore >= 85 ? 10 : 6;
      const qualGain = res.totalScore >= 85 ? 5 : 3;
      applyDeltas({ energy: -12, morale: moraleGain, reputation: repGain, quality: qualGain });
      if (checkCriticalStates()) return;
      pendingOutcome = {
        title: `Kết thúc Hội trại 26/3 — ${rank}!`,
        icon: 'trophy',
        sceneOverride: 'yard',
        text: `Tổng điểm trại: ${res.totalScore}/${res.maxScore}! Cả lớp ôm nhau chụp ảnh kỷ niệm dưới ánh lửa trại (+${moraleGain} Tinh thần, +${repGain} Uy tín, +${qualGain}% Chất lượng).`,
        onNext: () => {
          pendingOutcome = null;
          afterCallback();
        }
      };
      saveState();
      renderApp();
    });
  }

  function launchGradingMinigame(energyBase, moraleBase, afterCallback, quickCap = 0, preferSemesterExam = false) {
    const total = state.getTotalPapers();
    if (total <= 0) {
      spawnFloatingToast('Không còn bài kiểm tra tồn nào để chấm!');
      return;
    }
    const wantSemExam =
      preferSemesterExam ||
      (state.getSemesterExamRemaining() > 0 &&
        (state.getSemDay() >= 29 ||
          state.slot === 'exam_grade_am' ||
          state.slot === 'exam_grade_pm' ||
          state.slot === 'exam_grade_eve' ||
          state.getSemDay() === 1));
    const activeBatches = state.paperBatches
      .filter((b) => b.count > 0)
      .sort((a, b) => {
        if (wantSemExam) {
          const aSem = a.isSemesterExam ? 0 : 1;
          const bSem = b.isSemesterExam ? 0 : 1;
          if (aSem !== bSem) return aSem - bSem;
        }
        return a.dueDay - b.dueDay;
      });
    const frontBatch = activeBatches[0] || null;
    if (frontBatch && (!Array.isArray(frontBatch.templateIds) || !frontBatch.templateIds.length) && window.MathBank) {
      frontBatch.templateIds = window.MathBank.pickExamTemplates(5);
    }
    const isSemMode = Boolean(frontBatch && frontBatch.isSemesterExam);
    uiMode = 'minigame';
    activeMinigame = 'grading';
    renderApp();
    const overlay = $('#stage-overlay');
    window.GameMinigames.startSpeedGrading(
      overlay,
      {
        backlogCount: isSemMode ? frontBatch.count : total,
        hasRedPen: state.upgrades.redPen,
        isExhausted: state.energy < 20,
        isSleepDeprived: state.buffs.sleepDeprived,
        quickCap,
        templateIds: frontBatch ? frontBatch.templateIds : null,
        isSemesterExam: isSemMode,
        semester: frontBatch && frontBatch.semester ? frontBatch.semester : state.getSemester(),
        classQuality: state.quality
      },
      (res) => {
        uiMode = 'playing';
        activeMinigame = null;
        const { actuallyGraded, completedOnTime } = gradePapers(res.gradedCount, isSemMode);
        state.totalStats.misgradedPapers += res.wrongCount;

        // Chấm sai trừ điểm Uy tín (-2 mỗi bài nhầm) và Tinh thần!
        const wrongPenaltyRep = res.wrongCount * -2;
        const repDelta = completedOnTime * 4 + wrongPenaltyRep;
        const moraleDelta = -moraleBase + (res.wrongCount === 0 && res.correctCount >= 8 ? 4 : res.wrongCount >= 3 ? -4 : 0);

        applyDeltas({
          energy: -energyBase,
          morale: moraleDelta,
          reputation: repDelta
        });
        if (checkCriticalStates()) return;

        const rem = state.getTotalPapers();
        let details = `Chấm đúng chuẩn: ${res.correctCount} tờ • Chấm nhầm: ${res.wrongCount} tờ.\nCòn tồn trên bàn: ${rem} bài.`;
        if (res.wrongCount > 0) {
          details += `\nChấm sai đáp án Toán bị trừ ${res.wrongCount * 2} Uy tín!`;
        }
        if (completedOnTime > 0) {
          details += `\nHoàn thành đúng hạn ${completedOnTime} lô bài (+${completedOnTime * 4} Uy tín)!`;
        }

        pendingOutcome = {
          title: `Đã xử lý ${actuallyGraded} bài kiểm tra Toán`,
          icon: res.wrongCount > 0 ? 'warning' : 'check',
          text: details,
          onNext: () => {
            pendingOutcome = null;
            afterCallback();
          }
        };
        saveState();
        renderApp();
      }
    );
  }

  // =========================================================================
  // KẾT THÚC GAME & CỬA HÀNG
  // =========================================================================
  function evaluateEndingId() {
    if (state.morale <= 0) return 'burnout';
    if (state.quality >= 80 && state.reputation >= 80 && state.morale >= 50) return 'legend';
    if (state.quality >= 75 && state.reputation >= 60) return 'ferryman';
    if (state.money >= 3500000) return 'tutor_king';
    if (state.morale >= 75 && state.energy >= 65 && state.quality >= 55) return 'zen_teacher';
    if (state.quality >= 50 || state.reputation >= 50) return 'survivor';
    return 'stormy';
  }

  function triggerEnding(forcedId) {
    state.ended = forcedId || evaluateEndingId();
    uiMode = 'ending';
    activeMinigame = null;
    if (state.ended === 'burnout') {
      window.GameAudio && window.GameAudio.alert();
    } else {
      window.GameAudio && window.GameAudio.fanfare();
    }
    saveState();
    renderApp();
  }

  function launchYardCleanupMinigame(afterCallback) {
    uiMode = 'minigame';
    activeMinigame = 'yard';
    renderApp();
    const zone = $('#action-zone');
    const overlay = $('#stage-overlay');
    window.GameMinigames.startYardCleanupMinigame(zone, overlay, (res) => {
      uiMode = 'playing';
      activeMinigame = null;
      const ratio = res.cleaned / Math.max(1, res.goalClean);
      const repGain = ratio >= 0.9 ? 8 : ratio >= 0.6 ? 5 : 2;
      const moraleGain = ratio >= 0.7 ? 7 : 3;
      applyDeltas({ reputation: repGain, morale: moraleGain });
      if (checkCriticalStates()) return;
      pendingOutcome = {
        title: `Hoàn thành Tổng vệ sinh sân trường (${res.cleaned}/${res.goalClean})`,
        icon: 'broom',
        text:
          ratio >= 0.85
            ? `Sân trường sạch bóng! Đoàn trường tuyên dương lớp 11A nhanh nhất toàn khối (+${repGain} Uy tín, +${moraleGain} Tinh thần).`
            : `Thầy trò dọn dẹp gọn gàng khu vực được phân công (+${repGain} Uy tín, +${moraleGain} Tinh thần).`,
        onNext: () => {
          pendingOutcome = null;
          afterCallback();
        }
      };
      saveState();
      renderApp();
    });
  }

  function launchEquipmentBookCutscene(afterCallback) {
    uiMode = 'minigame';
    activeMinigame = 'equipbook';
    renderApp();
    const overlay = $('#stage-overlay');
    const zone = $('#action-zone');
    const week = state.getWeekNumber();
    window.GameMinigames.startEquipmentBookCutscene(overlay, zone, { week, day: state.day }, () => {
      uiMode = 'playing';
      activeMinigame = null;
      state.equipmentBookDoneWeek = week;
      applyDeltas({ energy: -8, reputation: 6 });
      if (checkCriticalStates()) return;
      saveState();
      afterCallback();
    });
  }

  function buyConsumable(id) {
    const item = window.GameData.SHOP_ITEMS.consumables.find((c) => c.id === id);
    if (!item) return;
    if (state.money < item.price) {
      window.GameAudio && window.GameAudio.miss();
      spawnFloatingToast('Ngân sách chưa đủ!');
      return;
    }
    state.money -= item.price;
    window.GameAudio && window.GameAudio.coin();

    if (id === 'coffee') {
      state.buffs.coffeeToday = true;
      applyDeltas({ energy: 25 });
    } else if (id === 'tea') {
      state.buffs.teaToday = true;
      applyDeltas({ morale: 20 });
    } else if (id === 'lozenge') {
      state.buffs.lozengeActive = true;
      spawnFloatingToast(`${ico('lozenge', 14)} Đã dùng viên ngậm: -50% Thể lực tiết tới!`);
    } else if (id === 'bread') {
      applyDeltas({ energy: 22, morale: 8 });
    } else if (id === 'drink') {
      applyDeltas({ energy: 30, morale: 10 });
    } else if (id === 'chalk') {
      state.buffs.chalkActive = true;
      spawnFloatingToast(`${ico('chalkboard', 14)} Phấn không bụi: +4% Chất lượng & +4 Uy tín tiết tới!`);
    }
    saveState();
    renderApp();
  }

  function buyUpgrade(id) {
    const item = window.GameData.SHOP_ITEMS.upgrades.find((u) => u.id === id);
    if (!item || state.upgrades[id]) return;
    if (state.money < item.price) {
      window.GameAudio && window.GameAudio.miss();
      spawnFloatingToast('Ngân sách chưa đủ!');
      return;
    }
    state.money -= item.price;
    state.upgrades[id] = true;
    window.GameAudio && window.GameAudio.fanfare();
    spawnFloatingToast(`${ico('sparkle', 14)} Đã nâng cấp: ${item.name}!`);
    saveState();
    renderApp();
  }

  // =========================================================================
  // RENDER TOÀN BỘ GIAO DIỆN 3D KHỐI HIỆN ĐẠI
  // =========================================================================
  function getActiveDialogueInfo() {
    if (uiMode !== 'playing') return null;
    if (pendingOutcome) {
      if (pendingOutcome.cue || pendingOutcome.dialogue) {
        return {
          speaker: pendingOutcome.speaker || pendingOutcome.title,
          dialogue: pendingOutcome.dialogue || '',
          cue: pendingOutcome.cue || 'idle',
          icon: pendingOutcome.icon || 'chat',
          hideDialogue: !pendingOutcome.dialogue
        };
      }
      return null;
    }
    if (currentClassStep === 'homeroom' && activeEvent) {
      if (activeEvent.step === 'intro') {
        return {
          speaker: 'Lớp trưởng',
          dialogue: `Thưa thầy/cô, tuần ${state.getWeekNumber()} lớp 11A có ${activeEvent.list.length} bạn vi phạm nội quy, em xin lên tổng kết và đọc danh sách để thầy/cô xử lý ạ!`,
          cue: 'monitor_walk',
          icon: 'book'
        };
      }
      const cur = activeEvent.list[activeEvent.idx];
      if (cur) {
        return {
          speaker: 'Lớp trưởng',
          dialogue: `Bạn ${cur.student}: ${cur.issue} Thầy/cô chọn hình thức xử lý nào ạ?`,
          cue: 'monitor_walk',
          icon: 'warning'
        };
      }
    }
    if (currentClassStep === 'collect_penalty' && activeEvent) {
      const names = activeEvent.students.join(', ');
      return {
        speaker: names,
        dialogue: `Thưa thầy/cô! Em đã chép phạt đủ 20 lần công thức Toán theo yêu cầu tiết Sinh Hoạt Thứ 6 tuần trước, em xin nộp ạ!`,
        cue: 'student_walk',
        icon: 'paper'
      };
    }
    if (currentClassStep === 'event' && activeEvent && activeEvent.dialogue) {
      if (activeEvent.requirePhoneTap && !activeEvent.phoneOpened) {
        return {
          speaker: '',
          dialogue: '',
          cue: activeEvent.cue || 'phone_buzz',
          icon: 'chat',
          hideDialogue: true,
          phoneNotify: activeEvent.phonePreview || 'Zalo • 1 tin nhắn mới'
        };
      }
      return {
        speaker: activeEvent.speaker || activeEvent.title,
        dialogue: activeEvent.dialogue,
        cue: activeEvent.cue || 'idle',
        icon: activeEvent.icon || 'chat'
      };
    }
    if (currentClassStep === 'post' && activeEvent && activeEvent.reviewLine) {
      if (activeEvent.closingLine) {
        return {
          speaker: 'Giáo viên',
          dialogue: activeEvent.closingLine,
          cue: 'teacher_closing',
          icon: 'bell'
        };
      }
      return {
        speaker: 'Giáo viên',
        dialogue: activeEvent.reviewLine,
        cue: 'teacher_review',
        icon: 'chalkboard'
      };
    }
    if (state && state.slot === 'exam_proctor') {
      const evList = window.GameData.EXAM_PROCTOR_EVENTS || [];
      const ev = evList[Math.min(state.examProctorStep || 0, Math.max(0, evList.length - 1))];
      if (ev && ev.dialogue) {
        return {
          speaker: ev.speaker || ev.title,
          dialogue: ev.dialogue,
          cue: 'idle',
          icon: 'calendar'
        };
      }
    }
    if (state && (state.slot === 'sat_morning' || state.slot === 'sat_afternoon')) {
      if (state.slot === 'sat_morning' && state.examDutyPhonePending && !state.examDutyPhoneOpened) {
        return {
          speaker: 'Điện thoại giáo viên',
          dialogue: '',
          cue: 'staff_phone_buzz',
          icon: 'chat',
          hideDialogue: true,
          examDutyPhoneNotify: `Zalo Tổ Toán • DS phân công Coi thi HK${state.getSemester()} (Ngày ${state.day + 2})`
        };
      }
      if (state.slot === 'sat_morning' && state.examDutyPhonePending && state.examDutyPhoneOpened) {
        return {
          speaker: 'Tổ trưởng Tổ Toán (Zalo)',
          dialogue: `Phân công coi thi HK${state.getSemester()} sáng Ngày ${state.day + 2}: Bạn coi tại ${state.examDutyRoom} (${state.examDutyRole}). Nhớ chấm xong xấp bài trong tối ${state.day + 2} và ngày ${state.day + 3} nhé!`,
          cue: 'staff_phone_open',
          icon: 'chat'
        };
      }
      const hasDeptMeeting = state.getWeekInSem() === 2 || state.getWeekInSem() === 4;
      const isParentSlot =
        (state.slot === 'sat_afternoon' && !state.satChillPending && state.weekendTasks.length > 0) ||
        (state.slot === 'sat_morning' && !hasDeptMeeting && state.weekendTasks.length > 0);
      if (isParentSlot) {
        const task = state.weekendTasks[0];
        return {
          speaker: task.speaker,
          dialogue: task.dialogue,
          cue: 'idle',
          icon: 'chat'
        };
      }
      const isSatChill =
        (state.slot === 'sat_afternoon' && state.satChillPending) ||
        (state.slot === 'sat_morning' && !hasDeptMeeting);
      const ev = isSatChill
        ? window.GameData.SATURDAY_EVENTS.chillWeekend
        : window.GameData.SATURDAY_EVENTS.deptMeeting;
      if (ev && ev.dialogue) {
        return {
          speaker: ev.speaker || ev.title,
          dialogue: ev.dialogue,
          cue: 'idle',
          icon: ev.icon || 'chat'
        };
      }
    }
    return null;
  }

  function stopStaffroomChatter() {
    if (staffChatterTimer) {
      clearInterval(staffChatterTimer);
      staffChatterTimer = null;
    }
  }

  function startStaffroomChatter() {
    stopStaffroomChatter();
    const overlay = $('#stage-overlay');
    if (!overlay || !window.World3D || !window.World3D.isAvailable()) return;
    const count = window.World3D.getStaffColleagueCount ? window.World3D.getStaffColleagueCount() : 0;
    if (count <= 0) return;

    const lines = window.GameData.STAFFROOM_CHATTER;
    function showOneBubble() {
      const ov = $('#stage-overlay');
      if (!ov || uiMode !== 'playing' || determineSceneType() !== 'staffroom' || getActiveDialogueInfo()) {
        stopStaffroomChatter();
        return;
      }
      const idx = Math.floor(Math.random() * count);
      const pos = window.World3D.projectStaffColleaguePct(idx);
      const line = lines[Math.floor(Math.random() * lines.length)];
      ov.innerHTML = `
        <div class="staff-chat-bubble" style="left:${pos.xPct.toFixed(1)}%;top:${pos.yPct.toFixed(1)}%">
          <span>"${line}"</span>
        </div>
      `;
    }

    setTimeout(showOneBubble, 650);
    staffChatterTimer = setInterval(showOneBubble, 3600);
  }

  function stopSceneBubbles() {
    if (sceneBubbleTimer) {
      clearInterval(sceneBubbleTimer);
      sceneBubbleTimer = null;
    }
  }

  function startSceneBubbles(dialogueInfo) {
    stopSceneBubbles();
    const ov = $('#stage-overlay');
    if (!ov || !window.World3D || !window.World3D.isAvailable()) return;

    // TH13 hoặc Zalo DS Coi thi T7 Tuần 4: Thông báo nhảy trên màn hình — bấm vào để mở tin nhắn!
    if (dialogueInfo && (dialogueInfo.phoneNotify || dialogueInfo.examDutyPhoneNotify)) {
      ov.classList.add('overlay-active');
      const isExamDuty = Boolean(dialogueInfo.examDutyPhoneNotify);
      const previewText = isExamDuty ? dialogueInfo.examDutyPhoneNotify : dialogueInfo.phoneNotify;
      const renderPhoneNotif = () => {
        const curOv = $('#stage-overlay');
        if (!curOv) {
          stopSceneBubbles();
          return;
        }
        if (isExamDuty && (!state || !state.examDutyPhonePending || state.examDutyPhoneOpened)) {
          stopSceneBubbles();
          return;
        }
        if (!isExamDuty && (!activeEvent || activeEvent.phoneOpened)) {
          stopSceneBubbles();
          return;
        }
        const p = window.World3D.projectDeskPhonePct
          ? window.World3D.projectDeskPhonePct()
          : { xPct: 50, yPct: 46 };
        let btn = $('#btn-tap-phone-notif');
        if (!btn) {
          curOv.innerHTML = `
            <button type="button" class="phone-notif-popup" id="btn-tap-phone-notif" style="left:${p.xPct.toFixed(1)}%;top:${Math.max(22, p.yPct - 10).toFixed(1)}%">
              <span class="pn-badge">${ico('chat', 13)} <b>${isExamDuty ? 'Zalo Tổ Toán' : 'Zalo mới'}</b></span>
              <span class="pn-preview">${previewText}</span>
              <span class="pn-tap">Chạm vào điện thoại để đọc →</span>
            </button>
          `;
          btn = $('#btn-tap-phone-notif');
          if (btn) {
            btn.addEventListener('click', () => {
              window.GameAudio.tap();
              if (isExamDuty && state) {
                state.examDutyPhoneOpened = true;
              } else if (activeEvent) {
                activeEvent.phoneOpened = true;
              }
              renderApp();
            });
          }
        } else {
          btn.style.left = `${p.xPct.toFixed(1)}%`;
          btn.style.top = `${Math.max(22, p.yPct - 10).toFixed(1)}%`;
        }
      };
      setTimeout(renderPhoneNotif, 140);
      sceneBubbleTimer = setInterval(renderPhoneNotif, 260);
      return;
    }

    // Đồng bộ bong bóng hội thoại chính bám NGANG TRÊN ĐẦU người nói + các bong bóng phụ trên đầu HS!
    const syncBubbles = () => {
      if (uiMode !== 'playing') {
        stopSceneBubbles();
        return;
      }
      const dlgEl = $('#dialogue-popup');
      if (dlgEl && !dlgEl.classList.contains('dlg-bottom-bar') && window.World3D.projectPrimarySpeakerPct) {
        const sp = window.World3D.projectPrimarySpeakerPct();
        // Giữ bong bóng gọn trong khung 3D, luôn nằm ngang trên đầu nhân vật (không cắt mép trên, không che bàn dưới!)
        const clampedX = Math.max(36, Math.min(64, sp.xPct));
        const clampedY = Math.max(36, Math.min(72, sp.yPct));
        dlgEl.style.left = `${clampedX.toFixed(1)}%`;
        dlgEl.style.top = `${clampedY.toFixed(1)}%`;
      }
      const curOv = $('#stage-overlay');
      if (curOv && window.World3D.getActiveSceneBubblesPct) {
        const list = window.World3D.getActiveSceneBubblesPct();
        if (list.length) {
          curOv.innerHTML = list.map((b) => `
            <div class="scene-mini-bubble" style="left:${b.xPct.toFixed(1)}%;top:${b.yPct.toFixed(1)}%">
              <span>"${personalizeText(b.text)}"</span>
            </div>
          `).join('');
        }
      }
    };
    setTimeout(syncBubbles, 90);
    sceneBubbleTimer = setInterval(syncBubbles, 180);
  }

  function renderApp() {
    stopStaffroomChatter();
    stopSceneBubbles();
    const app = $('#app');
    if (!app) return;

    if (uiMode === 'loading') {
      renderLoadingScreen(app);
      return;
    }
    if (uiMode === 'start') {
      renderStartScreen(app);
      return;
    }
    if (uiMode === 'onboarding') {
      renderOnboardingScreen(app);
      return;
    }
    if (uiMode === 'fxlab') {
      if (!isAdminMode) {
        uiMode = 'start';
        renderStartScreen(app);
        return;
      }
      renderFxLabScreen(app);
      return;
    }
    if (uiMode === 'day_end') {
      renderDayEndScreen(app);
      return;
    }
    if (uiMode === 'coming_soon') {
      renderComingSoonScreen(app);
      return;
    }
    if (uiMode === 'ending') {
      renderEndingScreen(app);
      return;
    }

    const slotMeta = SLOT_INFO[state.slot] || { label: '', short: '', icon: 'morning' };
    const totalPapers = state.getTotalPapers();
    const earliestDue = state.getEarliestDue();
    const planObj = window.GameData.LESSON_LEVELS[state.lessonPlan];
    const sceneType = determineSceneType();

    let dueLabel = 'Không nợ bài';
    let dueClass = 'pill-ok';
    if (totalPapers > 0 && earliestDue !== null) {
      const diff = earliestDue - state.day;
      if (diff < 0) {
        dueLabel = `${totalPapers} bài (QUÁ HẠN!)`;
        dueClass = 'pill-danger';
      } else if (diff === 0) {
        dueLabel = `${totalPapers} bài (Hạn hôm nay)`;
        dueClass = 'pill-warn';
      } else {
        dueLabel = `${totalPapers} bài (Còn ${diff} ngày)`;
        dueClass = totalPapers >= 40 ? 'pill-warn' : 'pill-info';
      }
    }

    const badges = [];
    if (state.energy < 20) badges.push(`<span class="status-chip chip-danger">${ico('warning', 12)} Kiệt sức</span>`);
    if (state.buffs.sleepDeprived) badges.push(`<span class="status-chip chip-warn">${ico('evening', 12)} Thiếu ngủ</span>`);
    if (state.buffs.lozengeActive) badges.push(`<span class="status-chip chip-good">${ico('lozenge', 12)} Bảo vệ giọng</span>`);
    if (state.buffs.weekBuff === 'inspired') badges.push(`<span class="status-chip chip-good">${ico('sparkle', 12)} Hứng khởi</span>`);
    if (state.buffs.weekBuff === 'refreshed') badges.push(`<span class="status-chip chip-good">${ico('chill', 12)} Tràn năng lượng</span>`);
    if (state.buffs.chalkActive) badges.push(`<span class="status-chip chip-good">${ico('chalkboard', 12)} Phấn cao cấp</span>`);
    if (state.equipmentBookDoneWeek < state.getWeekNumber() && state.getSemDay() <= 28) {
      badges.push(`<span class="status-chip chip-warn">${ico('book', 12)} Sổ đồ dùng T${state.getWeekInSem()}: Chưa ghi</span>`);
    }
    if (state.weeklyTestGivenWeek < state.getWeekNumber() && state.getDayOfWeek() <= 3 && state.getSemDay() <= 28) {
      const isThu = state.getDayOfWeek() === 3;
      badges.push(`<span class="status-chip ${isThu ? 'chip-danger' : 'chip-warn'}">${ico('paper', 12)} ${isThu ? 'Thứ 5: BẮT BUỘC kiểm tra!' : `Cột điểm T${state.getWeekInSem()}: Chưa ktra`}</span>`);
    }
    if (state.getSemesterExamRemaining() > 0) {
      badges.push(`<span class="status-chip chip-danger">${ico('penRed', 12)} Thi HK: còn ${state.getSemesterExamRemaining()} tờ</span>`);
    }
    if (state.getSemester() >= 2 && state.getSemDay() <= 28 && state.day !== 40 && state.day !== 41 && state.day !== 42) {
      badges.push(
        state.hsgPlan > 0
          ? `<span class="status-chip chip-good">${ico('trophy', 12)} Chuyên đề HSG T6: Đã soạn</span>`
          : `<span class="status-chip chip-warn">${ico('trophy', 12)} HSG T6: Chưa soạn chuyên đề</span>`
      );
    }
    if (state.mondayPenaltyChecks && state.mondayPenaltyChecks.length > 0) {
      badges.push(`<span class="status-chip chip-good">${ico('penRed', 12)} Thu chép phạt T2: ${state.mondayPenaltyChecks.length} bạn</span>`);
    }
    if (state.weekendTasks && state.weekendTasks.length > 0) {
      badges.push(`<span class="status-chip chip-warn">${ico('calendar', 12)} Lịch hẹn T7: ${state.weekendTasks.length}</span>`);
    }

    const shellModeClass =
      activeMinigame === 'grading'
        ? 'mode-grading-full'
        : activeMinigame === 'rhythm' || activeMinigame === 'yard' || activeMinigame === 'equipbook'
        ? 'mode-rhythm'
        : activeMinigame === 'tutoring'
        ? 'mode-tutor'
        : uiMode === 'minigame'
        ? 'mode-minigame'
        : '';

    const dialogueInfo = getActiveDialogueInfo();
    const use3D = window.World3D && window.World3D.isAvailable();

    app.innerHTML = personalizeText(`
      <div class="game-shell ${shellModeClass}">
        <div id="toast-layer" class="toast-layer"></div>

        <!-- TOP HUD 3D -->
        <header class="top-hud">
          <div class="hud-row-1">
            <div class="day-pill">
              <strong>HK${state.getSemester()} • Ngày ${state.day}</strong>
              <span>${state.getWeekdayName()}</span>
            </div>
            <div class="slot-pill">${ico(slotMeta.icon, 14)} <span>${slotMeta.short}</span></div>
            <div class="hud-icons">
              <button type="button" class="icon-btn-3d" id="btn-open-shop" title="Góc Tiếp Sức" ${uiMode === 'minigame' ? 'disabled' : ''}>${ico('bag', 16)}</button>
              <button type="button" class="icon-btn-3d" id="btn-open-menu" title="Tùy chọn" ${uiMode === 'minigame' ? 'disabled' : ''}>${ico('settings', 16)}</button>
            </div>
          </div>
          <div class="hud-stats">
            <div class="stat-box-3d ${state.energy < 20 ? 'stat-low' : ''}">
              <span class="st-ico">${ico('energy', 15)}</span>
              <div class="st-bar-wrap">
                <div class="st-val">${state.energy}</div>
                <div class="st-bar"><i style="width:${state.energy}%;background:linear-gradient(90deg,#FF844B,#FFD15C)"></i></div>
              </div>
            </div>
            <div class="stat-box-3d ${state.morale < 25 ? 'stat-low' : ''}">
              <span class="st-ico">${ico('morale', 15)}</span>
              <div class="st-bar-wrap">
                <div class="st-val">${state.morale}</div>
                <div class="st-bar"><i style="width:${state.morale}%;background:linear-gradient(90deg,#39B57D,#8EF0BE)"></i></div>
              </div>
            </div>
            <div class="stat-box-3d">
              <span class="st-ico">${ico('quality', 15)}</span>
              <div class="st-bar-wrap">
                <div class="st-val">${state.quality}%</div>
                <div class="st-bar"><i style="width:${state.quality}%;background:linear-gradient(90deg,#52B788,#A6F4D0)"></i></div>
              </div>
            </div>
            <div class="stat-box-3d">
              <span class="st-ico">${ico('reputation', 15)}</span>
              <div class="st-bar-wrap">
                <div class="st-val">${state.reputation}</div>
                <div class="st-bar"><i style="width:${state.reputation}%;background:linear-gradient(90deg,#E8A825,#FFF099)"></i></div>
              </div>
            </div>
            <div class="stat-box-3d stat-money">
              <span class="st-ico">${ico('money', 15)}</span>
              <div class="st-val-money">${formatShortVND(state.money)}</div>
            </div>
          </div>
        </header>

        <!-- MAIN STAGE 3D POV -->
        <section class="main-stage">
          <div class="stage-top-meta">
            <span class="time-full-badge">${ico(slotMeta.icon, 14)} <span>${slotMeta.label}</span></span>
            <span class="shift-badge">${sceneType === 'classroom' ? `Toán 11A • ${state.classSize} HS` : (state.shift === 'morning' ? 'Ca Sáng' : 'Ca Chiều')}</span>
          </div>
          <div class="scene-frame-3d">
            <div id="scene-canvas-host" class="scene-canvas-host">
              ${use3D ? '' : window.GameScenes.renderScene(sceneType, state)}
            </div>
            <div id="stage-overlay" class="stage-overlay"></div>
            ${dialogueInfo && !dialogueInfo.hideDialogue && dialogueInfo.dialogue ? `
              <div class="dialogue-popup-3d ${BOTTOM_BAR_CUES.has(dialogueInfo.cue) ? 'dlg-bottom-bar' : ''}" id="dialogue-popup">
                <div class="dlg-speaker">${ico(dialogueInfo.icon, 13)} <span>${dialogueInfo.speaker}</span></div>
                <div class="dlg-text">"${dialogueInfo.dialogue}"</div>
              </div>
            ` : ''}
          </div>
          <div class="backlog-strip">
            <span class="backlog-pill" style="background:${planObj.bg};color:${planObj.color}">
              ${ico(planObj.icon, 13)} <span>KHDH: <strong>${planObj.name}</strong></span>
            </span>
            <span class="backlog-pill ${dueClass}">
              ${ico('paper', 13)} <span>${dueLabel}</span>
            </span>
          </div>
          ${badges.length ? `<div class="status-chips-row">${badges.join('')}</div>` : ''}
        </section>

        <!-- ACTION & MINI-GAME ZONE 3D -->
        <section class="action-zone" id="action-zone">
          ${uiMode === 'minigame' ? '' : renderActionZoneHTML()}
        </section>

        ${shopOpen ? renderShopModalHTML() : ''}
        ${menuOpen ? renderMenuModalHTML() : ''}
        ${firstFridayTipOpen ? renderFirstFridayPopupHTML() : ''}
      </div>
    `);

    if (use3D) {
      const host = $('#scene-canvas-host');
      const cue = dialogueInfo ? dialogueInfo.cue : 'idle';
      window.World3D.mount(host, sceneType, state, cue);
      if (sceneType === 'staffroom' && uiMode === 'playing' && !dialogueInfo) {
        startStaffroomChatter();
      } else if (uiMode === 'playing' && (sceneType === 'classroom' || dialogueInfo)) {
        startSceneBubbles(dialogueInfo);
      }
    }

    bindHUDHandlers();
    if (uiMode !== 'minigame') bindActionZoneHandlers();
    if (shopOpen) bindShopHandlers();
    if (menuOpen) bindMenuHandlers();
    if (firstFridayTipOpen) bindFirstFridayPopupHandlers();
  }

  // =========================================================================
  // TAB RIÊNG: PHÒNG KIỂM THỬ TOÀN BỘ HIỆU ỨNG 3D (ĐẦU GIỜ • GIỮA GIỜ • DẠY THÊM)
  // =========================================================================
  function buildFxLabCatalog() {
    const opening = [];
    window.GameData.RANDOM_EVENTS.forEach((ev, idx) => {
      const thNum = idx + 1;
      opening.push({
        key: `op_${ev.id}`,
        badge: `TH${thNum}`,
        title: ev.title,
        sceneType: 'classroom',
        cue: ev.cue || 'idle',
        speaker: ev.speaker || ev.title,
        dialogue: ev.dialogue || ev.text,
        icon: ev.icon || 'chat',
        day: 2,
        requirePhoneTap: !!ev.requirePhoneTap,
        phonePreview: ev.phonePreview || ''
      });
      if (ev.choices) {
        ev.choices.forEach((c, cIdx) => {
          if (c.outcomeCue) {
            opening.push({
              key: `op_${ev.id}_pa${cIdx + 1}`,
              badge: `TH${thNum} • PA${cIdx + 1}`,
              title: c.label,
              sceneType: 'classroom',
              cue: c.outcomeCue,
              speaker: c.silentOutcome ? '' : (c.outcomeSpeaker || 'Giáo viên'),
              dialogue: c.silentOutcome ? '' : (c.outcomeDialogue || c.result),
              icon: ev.icon || 'sparkle',
              day: 2
            });
          }
        });
      }
    });
    const ms = window.GameData.MILESTONE_EVENTS;
    if (ms && ms.day10_dugio) {
      opening.push({
        key: 'op_day10',
        badge: 'Mốc 10',
        title: ms.day10_dugio.title,
        sceneType: 'classroom',
        cue: ms.day10_dugio.cue,
        speaker: ms.day10_dugio.speaker,
        dialogue: ms.day10_dugio.dialogue,
        icon: 'trophy',
        day: 10
      });
    }
    opening.push({
      key: 'op_post_review',
      badge: 'Cuối tiết',
      title: 'GV đứng góc phải nhận xét lớp học',
      sceneType: 'classroom',
      cue: 'teacher_review',
      speaker: 'Giáo viên',
      dialogue: 'Hôm nay các em hăng hái phát biểu rất tốt! Thầy/cô khen tinh thần học Toán của cả lớp!',
      icon: 'chalkboard',
      day: 2
    });

    const midclass = window.GameData.MIDCLASS_INCIDENTS.map((inc, idx) => ({
      key: `mid_${inc.id}`,
      badge: `GG${idx + 1}${inc.inspectCue ? ' • !' : ''}`,
      title: inc.title,
      sceneType: 'classroom',
      cue: inc.inspectCue || inc.cue || 'idle',
      inspectCue: inc.inspectCue || null,
      catchCue: inc.catchCue || null,
      suspectPrompt: inc.suspectPrompt || '',
      caughtText: inc.text || '',
      hasBubbles: !!inc.hasBubbles,
      speaker: '',
      dialogue: '',
      icon: 'warning',
      day: 2
    }));

    const tutoring = window.GameData.TUTORING_SCENARIOS.map((sc, idx) => ({
      key: `tut_${idx}`,
      badge: `DT${idx + 1}`,
      title: `${sc.student} — ${sc.tag}`,
      sceneType: 'tutoring',
      cue: `tutor_focus_${sc.stuIdx}_${sc.anim || 'speak'}`,
      speaker: sc.student,
      dialogue: sc.situation,
      icon: 'tutor',
      day: 2
    }));

    const exams = (window.MathBank ? window.MathBank.TEMPLATES : []).map((tpl) => ({
      key: `exam_${tpl.id}`,
      badge: `#${tpl.id}`,
      title: tpl.name,
      group: tpl.group,
      templateId: tpl.id,
      sceneType: 'home',
      cue: 'idle',
      speaker: '',
      dialogue: '',
      icon: 'penRed',
      day: 30
    }));

    return { opening, midclass, tutoring, exams };
  }

  function renderInlineKatexHTML(text) {
    const raw = String(text || '');
    return raw.replace(/\$([^$]+)\$/g, (_, tex) => {
      if (window.katex && typeof window.katex.renderToString === 'function') {
        try {
          return window.katex.renderToString(tex, { throwOnError: false, displayMode: false });
        } catch (e) {}
      }
      return tex;
    });
  }

  function buildFxLabExamCard(templateId, isFinal) {
    const gen = window.MathBank
      ? window.MathBank.generateFromTemplate(templateId)
      : { templateId: 1, prompt: 'Tính:', q: '2x = 8', correct: 'x = 4', wrong: 'x = 5' };
    const names = (window.GameData && window.GameData.STUDENT_NAMES) || ['Nguyễn Minh Anh'];
    const stu = names[templateId % names.length];
    const mcScore = 5.25 + ((templateId % 7) * 0.25);
    const totalExamTpls = window.MathBank ? window.MathBank.TEMPLATES.length : 115;
    return {
      student: stu,
      sheetLabel: isFinal
        ? `Test CK • Dạng #${gen.templateId} (TL 3đ)`
        : `Test Đề Thường • Dạng #${gen.templateId}/${totalExamTpls}`,
      prefix: gen.prompt,
      qTex: gen.q,
      scratchTex: null,
      finalTex: gen.correct,
      isSemesterExam: Boolean(isFinal),
      semester: 1,
      mcScore: Math.min(7, mcScore),
      sbd: String(1100 + (templateId % 44) + 1),
      examCode: String(101 + (templateId % 4)),
      omrSeed: 13 + templateId * 7
    };
  }

  function jumpToTestDay(targetDay) {
    const cleanDay = Math.max(1, Math.min(180, Math.round(Number(targetDay) || 1)));
    if (!state) {
      const saved = loadSavedState();
      state = saved || attachStateHelpers(createFreshState('morning'));
    }
    state.ended = null;
    state.day = cleanDay;
    state.energy = Math.max(state.energy, 85);
    state.morale = Math.max(state.morale, 80);
    state.lessonPlan = Math.max(state.lessonPlan, 1);
    state.buffs.sleepDeprived = false;
    state.buffs.sleepDeprivedTomorrow = false;
    state.examDutyPhonePending = false;
    state.examDutyPhoneOpened = false;
    state.satChillPending = false;
    state.semesterSummaryGrace = false;
    state.examProctorStep = 0;

    // Đặt mốc sổ đồ dùng & cột điểm tuần trước đã hoàn tất để nhảy ngày không dính phạt oan
    const curWeek = state.getWeekNumber();
    state.equipmentBookDoneWeek = Math.max(state.equipmentBookDoneWeek, curWeek - 1);
    state.weeklyTestGivenWeek = Math.max(state.weeklyTestGivenWeek, curWeek - 1);

    if (HK2_COMING_SOON && cleanDay === 31) {
      state.slot = 'coming_soon';
      pendingOutcome = null;
      currentClassStep = null;
      activeEvent = null;
      activeMinigame = null;
      shopOpen = false;
      menuOpen = false;
      uiMode = 'coming_soon';
      saveState();
      renderApp();
      return;
    }

    // Xóa cờ quá hạn cũ & đặt slot chuẩn theo ngày đích
    const semDay = state.getSemDay();
    const dow = state.getDayOfWeek();
    if (cleanDay === 40 || cleanDay === 41) {
      state.slot = 'tet_holiday';
      state.weeklyTestGivenWeek = Math.max(state.weeklyTestGivenWeek, curWeek);
      state.equipmentBookDoneWeek = Math.max(state.equipmentBookDoneWeek, curWeek);
    } else if (cleanDay === 52) {
      state.slot = 'camp_day';
    } else if (semDay === 29) {
      state.slot = 'exam_proctor';
      if (!state.examDutyRoom) {
        state.examDutyRoom = 'Phòng thi 08';
        state.examDutyRole = 'Giám thị 1';
      }
    } else if (semDay === 30) {
      state.slot = 'exam_grade_am';
      // Khi nhảy nhanh test Ngày 30: chỉ giữ lại xấp bài thi Học kỳ để thấy ngay phiếu OMR Trắc nghiệm 7đ + Tự luận 3đ!
      state.paperBatches = state.paperBatches.filter((b) => b.isSemesterExam && b.count > 0);
      addSemesterExamBatch();
    } else if (dow === 5) {
      state.slot = 'sat_morning';
    } else if (dow === 6) {
      state.slot = 'sunday';
    } else {
      state.slot = 'morning';
    }

    pendingOutcome = null;
    currentClassStep = null;
    activeEvent = null;
    activeMinigame = null;
    shopOpen = false;
    menuOpen = false;
    stopSceneBubbles();
    uiMode = 'playing';
    enterCurrentSlot();
  }

  function renderFxLabScreen(app) {
    stopStaffroomChatter();
    stopSceneBubbles();

    const prevListEl = $('.fxlab-list');
    if (prevListEl) fxLabScrollTop = prevListEl.scrollTop;

    const catalog = buildFxLabCatalog();
    const list = catalog[fxLabTab] || catalog.opening;
    if (!fxLabSelected || fxLabSelected.tab !== fxLabTab) {
      const first = list[0];
      fxLabSelected = { ...first, tab: fxLabTab, stage: first.inspectCue ? 'inspect' : 'main', phoneOpened: false };
    }

    const cur = fxLabSelected;
    const isExamTab = fxLabTab === 'exams';
    if (isExamTab && (!cur.examCard || cur.examCard.isSemesterExam !== fxLabExamIsFinal)) {
      cur.examCard = buildFxLabExamCard(cur.templateId || 1, fxLabExamIsFinal);
    }
    const isPhonePending = !isExamTab && cur.requirePhoneTap && !cur.phoneOpened;
    const isInspectPending = !isExamTab && cur.inspectCue && cur.stage === 'inspect';
    const activeCue = isInspectPending ? cur.inspectCue : (cur.catchCue && cur.stage === 'caught' ? cur.catchCue : cur.cue);
    const showDlg = !isExamTab && !isPhonePending && cur.dialogue && cur.dialogue.length > 0;
    const isBottomDlg = BOTTOM_BAR_CUES.has(activeCue);
    const curGameDay = state ? state.day : (loadSavedState()?.day || 1);
    const curSem = Math.floor((curGameDay - 1) / 30) + 1;

    app.innerHTML = `
      <div class="game-shell fxlab-screen">
        <header class="fxlab-header">
          <button type="button" class="fxlab-back-btn" id="btn-fxlab-back" aria-label="Quay lại">${ico('back', 18)}</button>
          <div class="fxlab-title">${ico('sparkle', 15)} <span>Kiểm thử Tình huống & ${catalog.exams.length} Đề thi</span></div>
          <button type="button" class="fxlab-replay-btn" id="btn-fxlab-replay">${isExamTab ? 'Đổi số' : 'Chạy lại'}</button>
        </header>

        <section class="fxlab-dayjump">
          <div class="fxdj-top">
            <span class="fxdj-label">${ico('calendar', 13)} Chuyển ngày nhanh <strong>(Hiện tại: HK${curSem} • N${curGameDay})</strong></span>
            <div class="fxdj-custom">
              <input type="number" id="inp-fxlab-day" class="fxdj-input" min="1" max="180" value="${curGameDay + 1}" />
              <button type="button" class="fxdj-go" id="btn-fxlab-day-go">Đi</button>
            </div>
          </div>
          <div class="fxdj-presets">
            <button type="button" class="fxdj-chip" data-jumpday="${curGameDay + 1}">+1 ngày</button>
            <button type="button" class="fxdj-chip" data-jumpday="27">T7 DS Coi thi (N27)</button>
            <button type="button" class="fxdj-chip" data-jumpday="29">Coi thi (N29)</button>
            <button type="button" class="fxdj-chip" data-jumpday="30">Chấm HK (N30)</button>
            <button type="button" class="fxdj-chip" data-jumpday="35">HSG T6 (N35)</button>
            <button type="button" class="fxdj-chip" data-jumpday="40">Nghỉ Tết (N40)</button>
            <button type="button" class="fxdj-chip" data-jumpday="42">Lì xì (N42)</button>
            <button type="button" class="fxdj-chip" data-jumpday="52">Hội trại (N52)</button>
            <button type="button" class="fxdj-chip fxdj-chip-yard" id="btn-fxlab-test-yard">Test Trực nhật Sân</button>
          </div>
        </section>

        <section class="fxlab-stage-wrap ${isExamTab ? 'fxlab-stage-exam' : ''}">
          <div class="scene-frame-3d fxlab-scene-frame">
            <div id="scene-canvas-host" class="scene-canvas-host"></div>
            <div id="stage-overlay" class="stage-overlay ${isPhonePending || isInspectPending ? 'overlay-active' : ''}"></div>
            ${showDlg ? `
              <div class="dialogue-popup-3d ${isBottomDlg ? 'dlg-bottom-bar' : ''}" id="dialogue-popup">
                <div class="dlg-speaker">${ico(cur.icon || 'chat', 12)} <span>${cur.speaker}</span></div>
                <div class="dlg-text">"${cur.dialogue}"</div>
              </div>
            ` : ''}
          </div>
          <div class="fxlab-now-bar">
            <span class="fxlab-now-badge">${cur.badge}</span>
            <span class="fxlab-now-txt">${isExamTab ? renderInlineKatexHTML(`${cur.group}: ${cur.title}`) : (isInspectPending ? 'Chạm dấu ! trên HS ngẫu nhiên để GV đi xuống!' : (cur.stage === 'caught' ? cur.caughtText : cur.title))}</span>
            ${isExamTab ? `
              <button type="button" class="fxlab-mini-act fxlab-mini-toggle" id="btn-fxlab-exam-mode">${fxLabExamIsFinal ? 'Mẫu: CK (7+3đ)' : 'Mẫu: Thường (10đ)'}</button>
              <button type="button" class="fxlab-mini-act" id="btn-fxlab-exam-stamp">Chấm thử</button>
            ` : ''}
            ${isInspectPending ? '<button type="button" class="fxlab-mini-act" id="btn-fxlab-walk">Đi xuống →</button>' : ''}
            ${isPhonePending ? '<button type="button" class="fxlab-mini-act" id="btn-fxlab-phone">Mở Zalo</button>' : ''}
          </div>
        </section>

        <nav class="fxlab-tabs">
          <button type="button" class="fxlab-tab ${fxLabTab === 'opening' ? 'active' : ''}" data-fxtab="opening">Đầu giờ (${catalog.opening.length})</button>
          <button type="button" class="fxlab-tab ${fxLabTab === 'midclass' ? 'active' : ''}" data-fxtab="midclass">Giữa giờ (${catalog.midclass.length})</button>
          <button type="button" class="fxlab-tab ${fxLabTab === 'tutoring' ? 'active' : ''}" data-fxtab="tutoring">Dạy thêm (${catalog.tutoring.length})</button>
          <button type="button" class="fxlab-tab ${fxLabTab === 'exams' ? 'active' : ''}" data-fxtab="exams">Đề thi (${catalog.exams.length})</button>
        </nav>

        <section class="fxlab-list">
          ${list.map((item) => `
            <button type="button" class="fxlab-item ${cur.key === item.key ? 'active' : ''}" data-fxkey="${item.key}">
              <span class="fxi-badge">${item.badge}</span>
              <span class="fxi-title">${isExamTab ? renderInlineKatexHTML(item.title) : item.title}</span>
            </button>
          `).join('')}
        </section>
      </div>
    `;

    // Mount 3D scene tương ứng (classroom, tutoring hoặc home desk 3D chấm bài cho tab Đề thi 100 dạng!)
    if (window.World3D && window.World3D.isAvailable()) {
      const dummyState = {
        day: cur.day || 2,
        slot: cur.sceneType === 'tutoring' ? 'evening1' : 'morning',
        lessonPlan: 2,
        classSize: 42,
        upgrades: { smartBoard: false, redPen: true, deskLamp: true },
        getTotalPapers: () => (isExamTab ? 10 : 0)
      };
      const host = $('#scene-canvas-host');
      window.World3D.mount(host, cur.sceneType, dummyState, activeCue, !isExamTab);

      if (isExamTab) {
        if (window.World3D.setGradingCamera) window.World3D.setGradingCamera(true);
        if (window.World3D.updateActivePaper3D && cur.examCard) {
          window.World3D.updateActivePaper3D(cur.examCard);
        }
        const modeBtn = $('#btn-fxlab-exam-mode');
        if (modeBtn) {
          modeBtn.addEventListener('click', () => {
            window.GameAudio && window.GameAudio.tap();
            fxLabExamIsFinal = !fxLabExamIsFinal;
            cur.examCard = buildFxLabExamCard(cur.templateId || 1, fxLabExamIsFinal);
            renderApp();
          });
        }
        const stampBtn = $('#btn-fxlab-exam-stamp');
        if (stampBtn) {
          stampBtn.addEventListener('click', () => {
            window.GameAudio && window.GameAudio.penTick(true);
            if (window.World3D.stampScoreOnPaper3D && cur.examCard) {
              if (cur.examCard.isSemesterExam) {
                const tot = Number(cur.examCard.mcScore || 5.5) + 3;
                window.World3D.stampScoreOnPaper3D(cur.examCard, `${tot.toFixed(2)}đ`, {
                  essayScoreText: '3.0',
                  totalScoreText: `${tot.toFixed(2)}đ`
                });
              } else {
                window.World3D.stampScoreOnPaper3D(cur.examCard, '10đ');
              }
            }
          });
        }
      } else {
        if (window.World3D.setGradingCamera) window.World3D.setGradingCamera(false);
      }

      const triggerWalk = () => {
        window.GameAudio && window.GameAudio.tap();
        fxLabSelected.stage = 'caught';
        renderApp();
      };
      const triggerOpenPhone = () => {
        window.GameAudio && window.GameAudio.tap();
        fxLabSelected.phoneOpened = true;
        renderApp();
      };

      const syncLabOverlays = () => {
        if (uiMode !== 'fxlab') {
          stopSceneBubbles();
          return;
        }
        const dlgEl = $('#dialogue-popup');
        if (dlgEl && !dlgEl.classList.contains('dlg-bottom-bar') && window.World3D.projectPrimarySpeakerPct) {
          const sp = window.World3D.projectPrimarySpeakerPct();
          dlgEl.style.left = `${Math.max(36, Math.min(64, sp.xPct)).toFixed(1)}%`;
          dlgEl.style.top = `${Math.max(36, Math.min(72, sp.yPct)).toFixed(1)}%`;
        }
        const ov = $('#stage-overlay');
        if (!ov) return;

        if (isPhonePending) {
          const p = window.World3D.projectDeskPhonePct ? window.World3D.projectDeskPhonePct() : { xPct: 50, yPct: 48 };
          let btn = $('#btn-tap-phone-notif');
          if (!btn) {
            ov.innerHTML = `
              <button type="button" class="phone-notif-popup" id="btn-tap-phone-notif" style="left:${p.xPct.toFixed(1)}%;top:${Math.max(22, p.yPct - 10).toFixed(1)}%">
                <span class="pn-badge">${ico('chat', 12)} <b>Zalo mới</b></span>
                <span class="pn-preview">${cur.phonePreview}</span>
                <span class="pn-tap">Chạm vào điện thoại để đọc →</span>
              </button>
            `;
            btn = $('#btn-tap-phone-notif');
            if (btn) btn.addEventListener('click', triggerOpenPhone);
          } else {
            btn.style.left = `${p.xPct.toFixed(1)}%`;
            btn.style.top = `${Math.max(22, p.yPct - 10).toFixed(1)}%`;
          }
          return;
        }

        const bubbles = window.World3D.getActiveSceneBubblesPct ? window.World3D.getActiveSceneBubblesPct() : [];
        if (isInspectPending) {
          const pos = window.World3D.projectSuspectPct ? window.World3D.projectSuspectPct() : { xPct: 48, yPct: 45 };
          let pin = $('#btn-inspect-suspect');
          if (!pin) {
            const bHtml = bubbles.map((b) => `
              <div class="scene-mini-bubble arg-bubble" style="left:${b.xPct.toFixed(1)}%;top:${Math.max(18, b.yPct - 12).toFixed(1)}%">
                <span>"${b.text}"</span>
              </div>
            `).join('');
            ov.innerHTML = `
              ${bHtml}
              <button type="button" class="suspect-alert-pin" id="btn-inspect-suspect" style="left:${pos.xPct.toFixed(1)}%;top:${pos.yPct.toFixed(1)}%">
                <span class="sap-mark">!</span>
                <span class="sap-lbl">Kiểm tra</span>
              </button>
            `;
            pin = $('#btn-inspect-suspect');
            if (pin) pin.addEventListener('click', triggerWalk);
          } else {
            pin.style.left = `${pos.xPct.toFixed(1)}%`;
            pin.style.top = `${pos.yPct.toFixed(1)}%`;
          }
          return;
        }

        if (bubbles.length) {
          ov.innerHTML = bubbles.map((b) => `
            <div class="scene-mini-bubble ${cur.tab === 'midclass' ? 'arg-bubble' : ''}" style="left:${b.xPct.toFixed(1)}%;top:${b.yPct.toFixed(1)}%">
              <span>"${b.text}"</span>
            </div>
          `).join('');
        }
      };

      setTimeout(syncLabOverlays, 90);
      sceneBubbleTimer = setInterval(syncLabOverlays, 180);

      const walkBtn = $('#btn-fxlab-walk');
      if (walkBtn) walkBtn.addEventListener('click', triggerWalk);
      const phoneBtn = $('#btn-fxlab-phone');
      if (phoneBtn) phoneBtn.addEventListener('click', triggerOpenPhone);
    }

    $('#btn-fxlab-back').addEventListener('click', () => {
      window.GameAudio && window.GameAudio.tap();
      stopSceneBubbles();
      if (window.World3D && window.World3D.setGradingCamera) window.World3D.setGradingCamera(false);
      uiMode = fxLabReturnMode || 'start';
      renderApp();
    });

    $('#btn-fxlab-replay').addEventListener('click', () => {
      window.GameAudio && window.GameAudio.tap();
      if (fxLabSelected) {
        if (fxLabTab === 'exams') {
          fxLabSelected.examCard = buildFxLabExamCard(fxLabSelected.templateId || 1, fxLabExamIsFinal);
        } else {
          fxLabSelected.stage = fxLabSelected.inspectCue ? 'inspect' : 'main';
          fxLabSelected.phoneOpened = false;
        }
      }
      renderApp();
    });

    app.querySelectorAll('[data-jumpday]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        jumpToTestDay(Number(btn.dataset.jumpday));
      });
    });

    const testYardBtn = $('#btn-fxlab-test-yard');
    if (testYardBtn) {
      testYardBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        stopSceneBubbles();
        if (window.World3D && window.World3D.setGradingCamera) window.World3D.setGradingCamera(false);
        if (!state) {
          state = loadSavedState() || attachStateHelpers(createFreshState('morning'));
        }
        launchYardCleanupMinigame(() => {
          uiMode = 'fxlab';
          renderApp();
        });
      });
    }

    const dayGoBtn = $('#btn-fxlab-day-go');
    const dayInp = $('#inp-fxlab-day');
    if (dayGoBtn && dayInp) {
      dayGoBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        jumpToTestDay(Number(dayInp.value));
      });
      dayInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          window.GameAudio && window.GameAudio.schoolBell();
          jumpToTestDay(Number(dayInp.value));
        }
      });
    }

    const listEl = $('.fxlab-list');
    if (listEl) {
      listEl.scrollTop = fxLabScrollTop;
      listEl.addEventListener('scroll', () => { fxLabScrollTop = listEl.scrollTop; }, { passive: true });
    }

    app.querySelectorAll('[data-fxtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        fxLabTab = btn.dataset.fxtab;
        fxLabSelected = null;
        fxLabScrollTop = 0;
        renderApp();
      });
    });

    app.querySelectorAll('[data-fxkey]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        const curList = $('.fxlab-list');
        if (curList) fxLabScrollTop = curList.scrollTop;
        const found = list.find((x) => x.key === btn.dataset.fxkey);
        if (found) {
          fxLabSelected = { ...found, tab: fxLabTab, stage: found.inspectCue ? 'inspect' : 'main', phoneOpened: false };
          renderApp();
        }
      });
    });
  }

  function renderLoadingScreen(app) {
    app.innerHTML = `
      <div class="game-shell loading-screen">
        <div class="loading-inner">
          <div class="loading-emblem" aria-hidden="true">
            <svg viewBox="0 0 128 128" width="82" height="82" fill="none">
              <rect width="128" height="128" rx="28" fill="#183E37"/>
              <rect x="14" y="22" width="100" height="76" rx="10" fill="#E8D6B3"/>
              <rect x="20" y="28" width="88" height="64" rx="6" fill="#21544B"/>
              <rect x="36" y="102" width="56" height="7" rx="3.5" fill="#E0A23B"/>
              <rect x="68" y="98" width="16" height="4" rx="2" fill="#FAF5EA"/>
              <path class="chalk-stroke-anim" d="M75 65 Q87 39 99 65" stroke="#FFE380" stroke-width="3.4" stroke-linecap="round" fill="none"/>
              <line x1="76" y1="75" x2="98" y2="75" stroke="#CFE5DD" stroke-width="3" stroke-linecap="round"/>
              <line x1="76" y1="82" x2="91" y2="82" stroke="#CFE5DD" stroke-width="3" stroke-linecap="round"/>
              <path d="M31 92 C31 76.5 39.5 70.5 51.5 70.5 C63.5 70.5 72 76.5 72 92 Z" fill="#FAF5EA" stroke="#183E37" stroke-width="2" stroke-linejoin="round"/>
              <rect x="48.5" y="65" width="6" height="6.5" rx="2" fill="#F9DFC4"/>
              <path d="M51.5 72 L48.3 84.5 L51.5 90 L54.7 84.5 Z" fill="#D95B38"/>
              <path d="M45 71 L51.5 76.5 L58 71" stroke="#183E37" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
              <circle cx="51.5" cy="55.5" r="12.2" fill="#F9DFC4" stroke="#183E37" stroke-width="2"/>
              <path d="M39.4 53.2 C39.4 45.2 44.8 42.2 51.5 42.2 C58.2 42.2 63.6 45.2 63.6 53.2 C60.8 49.4 56.5 48.5 51.5 48.5 C46.2 48.5 42.2 50.4 39.4 53.2 Z" fill="#183E37"/>
              <circle cx="46.6" cy="56.4" r="3.7" fill="#FAF5EA" stroke="#183E37" stroke-width="1.4"/>
              <circle cx="56.4" cy="56.4" r="3.7" fill="#FAF5EA" stroke="#183E37" stroke-width="1.4"/>
              <circle cx="46.6" cy="56.4" r="1.15" fill="#183E37"/>
              <circle cx="56.4" cy="56.4" r="1.15" fill="#183E37"/>
              <line x1="50.3" y1="56.4" x2="52.7" y2="56.4" stroke="#183E37" stroke-width="1.5"/>
              <path d="M48.8 62.5 Q51.5 64.6 54.2 62.5" stroke="#183E37" stroke-width="1.7" stroke-linecap="round" fill="none"/>
            </svg>
          </div>
          <div class="loading-kicker">MÔ PHỎNG GIÁO VIÊN TOÁN THPT</div>
          <h1 class="loading-title">MỘT NGÀY LÀM GIÁO VIÊN</h1>
          <div class="loading-bar-track">
            <div class="loading-bar-fill" id="loading-bar-fill"></div>
          </div>
          <div class="loading-status" id="loading-status">Đang chuẩn bị phòng học...</div>
        </div>
      </div>
    `;

    const bar = $('#loading-bar-fill');
    const st = $('#loading-status');
    const steps = [
      { at: 60, pct: 32, text: 'Đang mở cửa lớp học...' },
      { at: 520, pct: 68, text: 'Đang sắp xếp Kế hoạch dạy học & lịch giảng dạy...' },
      { at: 1050, pct: 100, text: 'Sẵn sàng lên bục giảng' }
    ];
    steps.forEach((item) => {
      setTimeout(() => {
        if (uiMode !== 'loading') return;
        if (bar) bar.style.width = item.pct + '%';
        if (st) st.textContent = item.text;
      }, item.at);
    });
    setTimeout(() => {
      if (uiMode !== 'loading') return;
      uiMode = 'start';
      if (!installGuideAutoPrompted) {
        installGuideAutoPrompted = true;
        const isStandalone =
          (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
          window.navigator.standalone === true;
        let seenGuide = false;
        try { seenGuide = localStorage.getItem(INSTALL_GUIDE_SEEN_KEY) === '1'; } catch (e) {}
        if (!isStandalone && !seenGuide) {
          installGuideOpen = true;
        }
      }
      renderApp();
    }, 1580);
  }

  function renderInstallGuideModalHTML() {
    const isAndroid = installGuideTab !== 'ios';
    const steps = isAndroid
      ? [
          {
            icoName: 'chromeMenu',
            title: 'Mở menu trình duyệt',
            desc: 'Mở game bằng Chrome, chạm biểu tượng 3 chấm dọc (⋮) ở góc trên bên phải.'
          },
          {
            icoName: 'addHome',
            title: 'Chọn "Thêm vào Màn hình chính"',
            desc: 'Cuộn nhẹ trong menu rồi chọn mục Thêm vào Màn hình chính (hoặc Cài đặt ứng dụng).'
          },
          {
            icoName: 'appAdded',
            title: 'Xác nhận "Thêm" & mở app',
            desc: 'Biểu tượng Bảng phấn & Thầy giáo sẽ xuất hiện ngoài màn hình để mở toàn màn hình.'
          }
        ]
      : [
          {
            icoName: 'iosShare',
            title: 'Chạm nút Chia sẻ trên Safari',
            desc: 'Mở link game bằng Safari, chạm biểu tượng Chia sẻ (ô vuông mũi tên lên) ở thanh dưới.'
          },
          {
            icoName: 'addHome',
            title: 'Chọn "Thêm vào Màn hình chính"',
            desc: 'Vuốt danh sách xuống dưới một chút rồi bấm Thêm vào MHP (Add to Home Screen).'
          },
          {
            icoName: 'appAdded',
            title: 'Bấm "Thêm" ở góc trên phải',
            desc: 'Mở game từ icon mới ngoài màn hình chính trước khi bấm Bắt đầu để giữ ổn định dữ liệu lưu.'
          }
        ];

    return `
      <div class="modal-backdrop" id="install-guide-backdrop">
        <div class="modal-sheet-3d modal-compact install-modal-sheet">
          <div class="modal-head">
            <h3 class="mh-row">${ico('phoneApp', 19)} <span>Xuất game ra màn hình chính</span></h3>
            <button type="button" class="modal-close-3d" id="btn-close-install-guide" aria-label="Đóng">${ico('cross', 16)}</button>
          </div>
          <p class="install-intro">Cài game ra màn hình chính để mở nhanh như ứng dụng và chơi toàn màn hình.</p>

          <div class="install-os-tabs" role="tablist">
            <button type="button" class="install-os-tab ${isAndroid ? 'active' : ''}" data-install-tab="android" role="tab" aria-selected="${isAndroid ? 'true' : 'false'}">
              Android (Chrome)
            </button>
            <button type="button" class="install-os-tab ${!isAndroid ? 'active' : ''}" data-install-tab="ios" role="tab" aria-selected="${!isAndroid ? 'true' : 'false'}">
              iOS (Safari)
            </button>
          </div>

          <div class="install-steps-list">
            ${steps.map((st, idx) => `
              <div class="install-step-card">
                <div class="isc-ico-box">
                  ${ico(st.icoName, 22)}
                  <span class="isc-num">${idx + 1}</span>
                </div>
                <div class="isc-txt">
                  <strong>${st.title}</strong>
                  <p>${st.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="install-tip-strip">
            ${ico('check', 14)} <span>Xuất ra màn hình chính trước khi bắt đầu chơi để lưu tiến trình ổn định nhất.</span>
          </div>

          <button type="button" class="btn-primary-3d" id="btn-ok-install-guide">Đã hiểu</button>
        </div>
      </div>
    `;
  }

  function renderCodeModalHTML() {
    return `
      <div class="modal-backdrop" id="code-modal-backdrop">
        <div class="modal-sheet-3d modal-compact code-modal-sheet">
          <div class="modal-head">
            <h3 class="mh-row">${ico('book', 18)} <span>Nhập mã hồ sơ</span></h3>
            <button type="button" class="modal-close-3d" id="btn-close-code-modal">${ico('cross', 16)}</button>
          </div>
          <p class="code-modal-desc">Nhập <b>mã 5 ký tự</b> (gồm chữ hoa, chữ thường, số) đã lưu để tiếp tục tiến trình của bạn.</p>
          <div class="code-input-row">
            <input type="text" id="inp-save-code" class="code-input-box" maxlength="5" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="VD: K7m4P" />
            <button type="button" class="btn-primary-3d code-submit-btn" id="btn-submit-save-code">Xác nhận</button>
          </div>
          ${codeModalError ? `<div class="code-modal-err">${codeModalError}</div>` : ''}
          <div class="code-modal-hint">Phân biệt đúng chữ in hoa và chữ in thường.</div>
        </div>
      </div>
    `;
  }

  function renderStartScreen(app) {
    const saved = loadSavedState();
    const hasActiveSave = !!(saved && !saved.ended);

    app.innerHTML = `
      <div class="game-shell start-screen start-minimal">
        <div class="start-hero-minimal">
          <div class="start-top-meta">
            <span class="start-kicker">GIÁO VIÊN TOÁN THPT</span>
            ${isAdminMode ? '<span class="admin-pill">ADMIN</span>' : ''}
          </div>
          <div class="start-emblem-min" aria-hidden="true">
            <img src="icon.svg" alt="Một Ngày Làm Giáo Viên" width="68" height="68" style="display:block;border-radius:16px;" />
          </div>
          <h1 class="start-title-main">MỘT NGÀY LÀM GIÁO VIÊN</h1>
          <p class="start-subtitle">Lên bục giảng, giữ nhịp lớp học, chấm từng xấp bài Toán và cân bằng cuộc sống qua từng học kỳ.</p>
        </div>

        <div class="start-body start-body-minimal">
          ${hasActiveSave ? `
            <div class="start-actions-stack">
              <button type="button" class="btn-start-primary" id="btn-start-resume">
                <span class="bsp-main">Bắt đầu</span>
                <span class="bsp-sub">${getTeacherDisplayName(saved)} • HK${saved.getSemester()} • Ngày ${saved.day} (${saved.getWeekdayName()}) • Mã ${saved.saveCode}</span>
              </button>
              <div class="start-secondary-links">
                <button type="button" class="btn-text-link" id="btn-start-fresh-confirm">Chơi mới từ đầu</button>
                <span class="link-dot">•</span>
                <button type="button" class="btn-text-link" id="btn-open-code-modal">Nhập mã hồ sơ</button>
              </div>
            </div>
          ` : `
            <div class="start-actions-stack">
              <button type="button" class="btn-start-primary" id="btn-start-new">
                <span class="bsp-main">Bắt đầu</span>
                <span class="bsp-sub">Chơi mới từ Ngày 1 • Nhận mã lưu hồ sơ</span>
              </button>
              <button type="button" class="btn-start-secondary" id="btn-open-code-modal">
                <span class="bss-main">Chơi tiếp</span>
                <span class="bss-sub">Nhập mã 5 ký tự để khôi phục tiến trình</span>
              </button>
            </div>
          `}

          <div class="start-autosave-note">
            ${ico('check', 14)} <span>Tự động lưu mỗi 5 phút & khi thoát ứng dụng trên thiết bị này.</span>
          </div>

          <button type="button" class="btn-install-guide-link" id="btn-open-install-guide">
            ${ico('phoneApp', 15)} <span>Hướng dẫn xuất ra màn hình chính (Android / iOS)</span>
          </button>

          ${isAdminMode ? `
            <div class="admin-panel-box">
              <div class="admin-panel-head">
                <span>Khu vực Quản trị (Mã ${ADMIN_CODE})</span>
                <button type="button" class="btn-admin-exit" id="btn-exit-admin">Thoát Admin</button>
              </div>
              <button type="button" class="btn-fxlab-entry" id="btn-open-fx-lab">
                ${ico('sparkle', 16)} <span>Kiểm Thử Tình Huống (Đầu giờ • Giữa giờ • Dạy thêm)</span>
              </button>
              <button type="button" class="btn-fxlab-entry btn-exam-test-entry" id="btn-open-exam-tester">
                ${ico('penRed', 16)} <span>Test ${window.MathBank ? window.MathBank.TEMPLATES.length : 115} Dạng Đề Thi (Đề Thường & Đề Cuối Kỳ OMR)</span>
              </button>
            </div>
          ` : ''}

          <footer class="start-credit-footer">Phát triển bởi <strong>Lê Viết Hoàng</strong></footer>
        </div>
        ${codeModalOpen ? renderCodeModalHTML() : ''}
        ${installGuideOpen ? renderInstallGuideModalHTML() : ''}
      </div>
    `;

    const resumeBtn = $('#btn-start-resume');
    if (resumeBtn && saved) {
      resumeBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        state = saved;
        uiMode = 'playing';
        enterCurrentSlot();
      });
    }

    const startNewFlow = () => {
      window.GameAudio && window.GameAudio.tap();
      onboardingStep = 1;
      onboardingShift = 'morning';
      onboardingName = '';
      onboardingGender = 'male';
      onboardingCode = generateSaveCode();
      onboardingCopied = false;
      firstFridayTipOpen = false;
      uiMode = 'onboarding';
      renderApp();
    };

    const newBtn = $('#btn-start-new');
    if (newBtn) newBtn.addEventListener('click', startNewFlow);

    const freshLink = $('#btn-start-fresh-confirm');
    if (freshLink) freshLink.addEventListener('click', startNewFlow);

    const openInstallBtn = $('#btn-open-install-guide');
    if (openInstallBtn) {
      openInstallBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        installGuideOpen = true;
        renderApp();
      });
    }

    if (installGuideOpen) {
      const closeInstallGuide = () => {
        window.GameAudio && window.GameAudio.tap();
        installGuideOpen = false;
        try { localStorage.setItem(INSTALL_GUIDE_SEEN_KEY, '1'); } catch (e) {}
        renderApp();
      };
      const igClose = $('#btn-close-install-guide');
      if (igClose) igClose.addEventListener('click', closeInstallGuide);
      const igOk = $('#btn-ok-install-guide');
      if (igOk) igOk.addEventListener('click', closeInstallGuide);
      const igBackdrop = $('#install-guide-backdrop');
      if (igBackdrop) {
        igBackdrop.addEventListener('click', (e) => {
          if (e.target.id === 'install-guide-backdrop') closeInstallGuide();
        });
      }
      app.querySelectorAll('[data-install-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          window.GameAudio && window.GameAudio.tap();
          installGuideTab = tabBtn.dataset.installTab === 'ios' ? 'ios' : 'android';
          renderApp();
        });
      });
    }

    const openCodeBtn = $('#btn-open-code-modal');
    if (openCodeBtn) {
      openCodeBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        codeModalOpen = true;
        codeModalError = '';
        renderApp();
        setTimeout(() => {
          const inp = $('#inp-save-code');
          if (inp) inp.focus();
        }, 40);
      });
    }

    if (codeModalOpen) {
      const closeCodeModal = () => {
        codeModalOpen = false;
        codeModalError = '';
        renderApp();
      };
      const closeBtn = $('#btn-close-code-modal');
      if (closeBtn) closeBtn.addEventListener('click', closeCodeModal);
      const backdrop = $('#code-modal-backdrop');
      if (backdrop) {
        backdrop.addEventListener('click', (e) => {
          if (e.target.id === 'code-modal-backdrop') closeCodeModal();
        });
      }
      const handleCodeSubmit = () => {
        const inp = $('#inp-save-code');
        const val = inp ? inp.value.trim() : '';
        if (val === ADMIN_CODE) {
          window.GameAudio && window.GameAudio.coin();
          setAdminMode(true);
          codeModalOpen = false;
          codeModalError = '';
          renderApp();
          return;
        }
        if (val.length !== 5) {
          window.GameAudio && window.GameAudio.miss();
          codeModalError = 'Vui lòng nhập đủ 5 ký tự (chữ hoa, chữ thường, số).';
          renderApp();
          return;
        }
        const restored = loadStateByCode(val);
        if (restored) {
          window.GameAudio && window.GameAudio.schoolBell();
          codeModalOpen = false;
          codeModalError = '';
          state = restored;
          uiMode = restored.ended ? 'ending' : 'playing';
          if (uiMode === 'playing') enterCurrentSlot();
          else renderApp();
        } else {
          window.GameAudio && window.GameAudio.miss();
          codeModalError = `Không tìm thấy hồ sơ cho mã "${val}" trên thiết bị này. Kiểm tra lại chữ hoa/thường nhé.`;
          renderApp();
        }
      };
      const submitBtn = $('#btn-submit-save-code');
      if (submitBtn) submitBtn.addEventListener('click', handleCodeSubmit);
      const inpEl = $('#inp-save-code');
      if (inpEl) {
        inpEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') handleCodeSubmit();
        });
      }
    }

    const exitAdminBtn = $('#btn-exit-admin');
    if (exitAdminBtn) {
      exitAdminBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        setAdminMode(false);
        renderApp();
      });
    }

    const fxLabBtn = $('#btn-open-fx-lab');
    if (fxLabBtn && isAdminMode) {
      fxLabBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        fxLabReturnMode = 'start';
        fxLabTab = 'opening';
        fxLabSelected = null;
        uiMode = 'fxlab';
        renderApp();
      });
    }

    const examTestBtn = $('#btn-open-exam-tester');
    if (examTestBtn && isAdminMode) {
      examTestBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        fxLabReturnMode = 'start';
        fxLabTab = 'exams';
        fxLabSelected = null;
        fxLabScrollTop = 0;
        uiMode = 'fxlab';
        renderApp();
      });
    }
  }

  function renderOnboardingScreen(app) {
    if (!onboardingCode) onboardingCode = generateSaveCode();
    const safeName = onboardingName.split('"').join('&quot;').split('<').join('&lt;');
    const hon = onboardingGender === 'female' ? 'Cô' : 'Thầy';
    const greetName = onboardingName.trim() ? `${hon} ${onboardingName.trim()}` : `${hon} giáo Toán`;

    app.innerHTML = `
      <div class="game-shell onboarding-screen">
        <header class="ob-header">
          <button type="button" class="ob-back-btn" id="btn-ob-back" aria-label="Quay lại">${ico('back', 19)}</button>
          <div class="ob-step-dots">
            <span class="ob-dot ${onboardingStep === 1 ? 'active' : 'done'}"></span>
            <span class="ob-dot ${onboardingStep === 2 ? 'active' : ''}"></span>
          </div>
          <span class="ob-step-label">Bước ${onboardingStep}/2</span>
        </header>

        <div class="ob-body">
          ${onboardingStep === 1 ? `
            <div class="ob-section">
              <div class="ob-kicker">THIẾT LẬP HỒ SƠ MỚI</div>
              <h2 class="ob-heading">Thông tin giáo viên & Ca giảng dạy</h2>

              <div class="ob-profile-card">
                <div class="ob-field-group">
                  <label class="ob-field-label" for="inp-ob-name">Tên giáo viên</label>
                  <input type="text" id="inp-ob-name" class="ob-input-name" maxlength="24" placeholder="VD: Minh, Lan, Hoàng..." value="${safeName}" autocomplete="off" />
                </div>
                <div class="ob-field-group">
                  <span class="ob-field-label">Xưng hô trên lớp</span>
                  <div class="ob-gender-row">
                    <button type="button" class="ob-gender-btn ${onboardingGender === 'male' ? 'active' : ''}" data-ob-gender="male">Thầy</button>
                    <button type="button" class="ob-gender-btn ${onboardingGender === 'female' ? 'active' : ''}" data-ob-gender="female">Cô</button>
                  </div>
                </div>
              </div>

              <div class="ob-label">Lịch đứng lớp chính khóa (Thứ 2 – Thứ 6)</div>
              <div class="shift-cards">
                <button type="button" class="shift-card-3d ${onboardingShift === 'morning' ? 'ob-shift-selected' : ''}" data-ob-shift="morning">
                  <div class="shift-ico-3d">${ico('morning', 26)}</div>
                  <div class="shift-info">
                    <strong>Ca Sáng (07:00 – 11:30)</strong>
                    <span>Sáng lên lớp dạy Toán, buổi chiều tự do nghỉ ngơi, soạn KHDH hoặc chấm bài.</span>
                  </div>
                </button>
                <button type="button" class="shift-card-3d ${onboardingShift === 'afternoon' ? 'ob-shift-selected' : ''}" data-ob-shift="afternoon">
                  <div class="shift-ico-3d">${ico('afternoon', 26)}</div>
                  <div class="shift-info">
                    <strong>Ca Chiều (13:30 – 17:30)</strong>
                    <span>Buổi sáng tự do ngủ bù hoặc soạn KHDH, buổi chiều lên lớp giảng dạy.</span>
                  </div>
                </button>
              </div>

              <div class="ob-code-card">
                <div class="ob-code-head">
                  <span>Mã lưu hồ sơ của bạn</span>
                  <span class="ob-code-tag">5 ký tự</span>
                </div>
                <div class="ob-code-display">
                  <strong class="ob-code-val" id="ob-code-val">${onboardingCode}</strong>
                  <button type="button" class="btn-copy-code ${onboardingCopied ? 'copied' : ''}" id="btn-copy-ob-code">
                    ${onboardingCopied ? 'Đã sao chép' : 'Sao chép mã'}
                  </button>
                </div>
                <p class="ob-code-note">Game sẽ tự động lưu mỗi <b>5 phút</b> và khi bạn thoát ứng dụng. Hãy sao chép và cất giữ mã này để khôi phục tiến trình khi cần.</p>
              </div>
            </div>
          ` : `
            <div class="ob-section">
              <div class="ob-kicker">CỐT TRUYỆN & HƯỚNG DẪN NHANH</div>
              <h2 class="ob-heading">Chào mừng ${greetName} đến lớp Toán 11A</h2>

              <div class="ob-story-card">
                <div class="ob-card-title">${ico('chalkboard', 16)} <span>Bạn là ai?</span></div>
                <p>Bạn là <b>${greetName}</b> — một giáo viên Toán THPT trẻ vừa được phân công phụ trách lớp <b>Toán 11A (40–44 học sinh)</b>, bắt đầu hành trình thực tế từng ngày trên bục giảng với nhiều bất ngờ đang chờ phía trước.</p>
              </div>

              <div class="ob-story-card">
                <div class="ob-card-title">${ico('lesson', 16)} <span>Nhiệm vụ của bạn</span></div>
                <ul class="ob-list">
                  <li><b>Đứng lớp & xử lý tình huống:</b> Giảng dạy chính khóa, ứng biến linh hoạt các sự cố đầu giờ & giữa giờ, giữ nhịp tiết học 45 phút.</li>
                  <li><b>Sổ đồ dùng dạy học:</b> Mỗi tuần cần ghé <b>Phòng Giáo Viên</b> để <b>ghi Sổ đồ dùng</b> (nhận thước mét, khối chóp, máy chiếu...) ít nhất <b>1 lần/tuần</b> trước khi hết tuần — quên ghi sẽ bị Ban Giám Hiệu nhắc nhở & trừ Uy tín.</li>
                  <li><b>Bài Kiểm tra Thường xuyên (KTTX):</b> Mỗi tuần bạn phải chủ động cho lớp làm <b>ít nhất 1 lần KTTX</b> trong các buổi dạy Thứ 2 – Thứ 5. Nếu hết tuần chưa giao bài sẽ bị nhắc nhở & trừ Uy tín; xấp bài thu về cần chấm xong trong hạn <b>3 ngày</b>.</li>
                  <li><b>Soạn KHDH & cân bằng nhịp sống:</b> Soạn <b>Kế hoạch dạy học (KHDH)</b> trước buổi dạy, chấm bài cẩn thận tránh nhầm điểm, linh hoạt nhận dạy thêm buổi tối khi cần thu nhập và giữ sức cho các lịch họp hay sự kiện bất ngờ trong năm học.</li>
                </ul>
              </div>

              <div class="ob-story-card">
                <div class="ob-card-title">${ico('quality', 16)} <span>5 Thanh chỉ số cần duy trì</span></div>
                <div class="ob-metrics-list">
                  <div class="ob-metric-item">
                    <span class="ob-m-ico">${ico('energy', 16)}</span>
                    <div><b>Thể lực:</b> Về 0 sẽ ốm nghỉ mất 1 ngày & trừ Uy tín; dưới 20 bị Kiệt sức.</div>
                  </div>
                  <div class="ob-metric-item">
                    <span class="ob-m-ico">${ico('morale', 16)}</span>
                    <div><b>Tinh thần:</b> Về 0 phải xin nghỉ phép dài hạn (kết thúc sớm hành trình).</div>
                  </div>
                  <div class="ob-metric-item">
                    <span class="ob-m-ico">${ico('quality', 16)}</span>
                    <div><b>Chất lượng:</b> Mức độ hiểu bài của cả lớp — quyết định xếp loại cuối Học kỳ.</div>
                  </div>
                  <div class="ob-metric-item">
                    <span class="ob-m-ico">${ico('reputation', 16)}</span>
                    <div><b>Uy tín:</b> Chấm nhầm bài hoặc để tồn quá hạn sẽ bị trừ; xử lý tình huống khéo sẽ được cộng.</div>
                  </div>
                  <div class="ob-metric-item">
                    <span class="ob-m-ico">${ico('money', 16)}</span>
                    <div><b>Tài chính:</b> Nhận lương tuần, dạy thêm buổi tối và mua đồ tiếp sức cuối ngày.</div>
                  </div>
                </div>
              </div>
            </div>
          `}
        </div>

        <footer class="ob-footer">
          ${onboardingStep === 1 ? `
            <button type="button" class="btn-primary-3d" id="btn-ob-next">Tiếp tục xem hướng dẫn →</button>
          ` : `
            <button type="button" class="btn-primary-3d" id="btn-ob-begin">Bắt đầu Ngày 1 →</button>
          `}
        </footer>
      </div>
    `;

    $('#btn-ob-back').addEventListener('click', () => {
      window.GameAudio && window.GameAudio.tap();
      if (onboardingStep === 2) {
        onboardingStep = 1;
      } else {
        uiMode = 'start';
      }
      renderApp();
    });

    const nameInp = $('#inp-ob-name');
    if (nameInp) {
      nameInp.addEventListener('input', () => {
        onboardingName = nameInp.value.slice(0, 24);
      });
    }

    app.querySelectorAll('[data-ob-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        onboardingGender = btn.dataset.obGender === 'female' ? 'female' : 'male';
        renderApp();
      });
    });

    app.querySelectorAll('[data-ob-shift]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        onboardingShift = btn.dataset.obShift;
        renderApp();
      });
    });

    const copyBtn = $('#btn-copy-ob-code');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        copyTextToClipboard(onboardingCode, () => {
          onboardingCopied = true;
          renderApp();
        });
      });
    }

    const nextBtn = $('#btn-ob-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        onboardingStep = 2;
        renderApp();
      });
    }

    const beginBtn = $('#btn-ob-begin');
    if (beginBtn) {
      beginBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        state = attachStateHelpers(createFreshState(onboardingShift, onboardingCode, onboardingName, onboardingGender));
        saveState();
        uiMode = 'playing';
        activeMinigame = null;
        pendingOutcome = null;
        firstFridayTipOpen = false;
        enterCurrentSlot();
      });
    }
  }

  function renderActionZoneHTML() {
    if (pendingOutcome) {
      return `
        <div class="card-panel-3d outcome-panel">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico(pendingOutcome.icon || 'sparkle', 20)}</span>
            <h3>${pendingOutcome.title}</h3>
          </div>
          <p class="panel-text">${pendingOutcome.text.replace(/\n/g, '<br>')}</p>
          <button type="button" class="btn-primary-3d" id="btn-outcome-next">Tiếp tục</button>
        </div>
      `;
    }

    if (state.slot === 'tet_holiday') {
      const tetDayNum = state.day === 40 ? 1 : 2;
      const totalPapers = state.getTotalPapers();
      return `
        <div class="card-panel-3d chill-panel">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('sparkle', 20)}</span>
            <h3>Kỳ nghỉ Tết Nguyên Đán — Đợt ${tetDayNum}/2 (Ngày ${state.day})</h3>
          </div>
          <p class="panel-text">Trường cho nghỉ trọn tuần Tết (gói gọn trong Ngày 40–41, miễn kiểm tra & sổ sách tuần này). Bạn được tự động nạp thêm +20 Thể lực, +15 Tinh thần! Chọn hoạt động đón Tết:</p>
          <div class="choice-list">
            <button type="button" class="choice-btn-3d" data-tet-act="family">
              <span class="cb-row">${ico('home', 16)} <b>Sum họp gói bánh chưng & nghỉ ngơi trọn vẹn</b></span>
              <small>+25 Thể lực, +18 Tinh thần</small>
            </button>
            <button type="button" class="choice-btn-3d" data-tet-act="visit">
              <span class="cb-row">${ico('chat', 16)} <b>Chúc Tết đồng nghiệp Tổ Toán & học sinh cũ</b></span>
              <small>+12 Tinh thần, +8 Uy tín (-30k mua trà bánh)</small>
            </button>
            ${totalPapers > 0 ? `
              <button type="button" class="choice-btn-3d" data-tet-act="grade">
                <span class="cb-row">${ico('penRed', 16)} <b>Thong thả chấm bớt bài tồn (${totalPapers} tờ)</b></span>
                <small>Xử lý gọn nhẹ trước khi khai xuân Ngày 42</small>
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }

    if (state.slot === 'camp_day') {
      return `
        <div class="card-panel-3d milestone-panel">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('trophy', 20)}</span>
            <h3>Hội trại Thanh niên 26/3 — Ngày ${state.day} (Thứ 2)</h3>
          </div>
          <p class="panel-text">Vì Ngày 50 rơi vào Thứ 7 nên nhà trường tổ chức Hội trại toàn trường vào <strong>Thứ 2 Ngày 52</strong>! Cả lớp đang đợi thầy/cô ra sân trường dựng cổng trại, mở gian hàng và giải mật thư Toán học!</p>
          <button type="button" class="btn-primary-3d" id="btn-start-camp">Tham gia Mini-game Hội trại 26/3 →</button>
        </div>
      `;
    }

    if (state.slot === 'exam_proctor') {
      const evList = window.GameData.EXAM_PROCTOR_EVENTS || [];
      const stepIdx = Math.min(state.examProctorStep || 0, Math.max(0, evList.length - 1));
      const ev = evList[stepIdx];
      const sem = state.getSemester();
      return `
        <div class="card-panel-3d milestone-panel">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('calendar', 20)}</span>
            <h3>Ngày ${state.day} — Coi thi HK${sem} (${state.examDutyRoom || 'Phòng thi 08'} • ${state.examDutyRole || 'Giám thị 1'})</h3>
          </div>
          <div class="exam-step-pill">Tình huống coi thi ${stepIdx + 1}/${evList.length}: <strong>${ev.title}</strong></div>
          <p class="panel-text">${ev.text}</p>
          <div class="choice-list">
            ${ev.choices.map((c, idx) => `
              <button type="button" class="choice-btn-3d" data-proctor-choice="${idx}">
                <span>${c.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    if (state.slot === 'exam_grade_am' || state.slot === 'exam_grade_pm' || state.slot === 'exam_grade_eve') {
      const sem = state.getSemester();
      const semLeft = state.getSemesterExamRemaining();
      const totalPapers = state.getTotalPapers();
      const totalTarget = state.classSize || 42;
      const doneCount = Math.max(0, totalTarget - semLeft);
      const pct = Math.min(100, Math.round((doneCount / totalTarget) * 100));
      const slotTitle =
        state.slot === 'exam_grade_am'
          ? 'Sáng Ngày ' + state.day + ': Chấm thi Học kỳ ' + sem
          : state.slot === 'exam_grade_pm'
          ? 'Chiều Ngày ' + state.day + ': Tăng tốc chấm thi HK' + sem
          : 'Tối Ngày ' + state.day + ': Chốt xấp bài & phát điểm HK' + sem;
      const workCost = getEveningEnergyCost(14);
      return `
        <div class="card-panel-3d milestone-panel">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('penRed', 20)}</span>
            <h3>${slotTitle}</h3>
          </div>
          <div class="exam-grade-progress">
            <div class="egp-head">
              <span>Tiến độ xấp bài thi HK${sem}</span>
              <strong>${semLeft === 0 ? 'ĐÃ XONG!' : `Còn ${semLeft} / ${totalTarget} tờ`}</strong>
            </div>
            <div class="egp-bar"><i style="width:${pct}%"></i></div>
            <div class="egp-note">
              ${semLeft === 0
                ? 'Bạn đã chấm xong toàn bộ bài thi Học kỳ đúng hạn Ngày ' + state.day + '!'
                : 'Tranh thủ chấm xong trong hôm nay để phát bài đúng hạn (+8 Uy tín, +150k). Nếu quá tải có thể du di sang Ngày ' + (state.day + 1) + ' (đầu HK mới).'}
            </div>
          </div>
          ${semLeft === 0 ? `
            <button type="button" class="btn-primary-3d" id="btn-eg-finish-now">Phát bài & Tổng kết Học kỳ ${sem} →</button>
          ` : `
            <div class="action-grid-2">
              <button type="button" class="act-btn-3d act-accent" id="btn-eg-grade" ${totalPapers === 0 ? 'disabled' : ''}>
                <span class="ab-ico">${ico('penRed', 20)}</span>
                <strong>Chấm bài thi Học kỳ</strong>
                <small>Còn ${totalPapers} tờ • -${workCost} TL</small>
              </button>
              <button type="button" class="act-btn-3d act-rest" id="btn-eg-rest">
                <span class="ab-ico">${ico('chill', 20)}</span>
                <strong>Chợp mắt hồi sức</strong>
                <small>+25 Thể lực, +12 Tinh thần</small>
              </button>
            </div>
          `}
        </div>
      `;
    }

    if (state.slot === 'semester_summary' || state.slot === 'final_exam') {
      const sem = state.getSemester();
      const nextSem = sem + 1;
      const nextStartDay = sem * 30 + 1;
      const semLeft = state.getSemesterExamRemaining();
      const avgScore = Math.min(9.8, Math.max(4.5, 4.2 + (state.quality / 100) * 5.4)).toFixed(1);
      const passRate = Math.min(100, Math.max(55, Math.round(45 + state.quality * 0.58)));
      return `
        <div class="card-panel-3d milestone-panel semester-summary-box">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('trophy', 20)}</span>
            <h3>TỔNG KẾT HỌC KỲ ${sem} (NGÀY ${state.day})</h3>
          </div>
          <p class="panel-text">
            ${HK2_COMING_SOON && sem === 1
              ? (state.semesterSummaryGrace && semLeft > 0
                  ? `Học kỳ 1 đã khép lại ở Ngày ${state.day} (còn ${semLeft} tờ chưa chấm). Tiến trình của bạn đã được tự động lưu sẵn sàng chờ Học kỳ 2!`
                  : `Xuất sắc! Bạn đã hoàn thành trọn vẹn Học kỳ 1 (30 ngày) và trả xong toàn bộ bài thi đúng hạn (+8 Uy tín, +6 Tinh thần, +150k thưởng tiến độ)!`)
              : (state.semesterSummaryGrace && semLeft > 0
                  ? `Xấp bài thi HK${sem} vẫn còn <strong>${semLeft} tờ</strong> chưa chấm xong. Ban Giám Hiệu <strong>du di gia hạn sang Ngày ${nextStartDay}</strong> (đầu HK${nextSem}) để thầy/cô hoàn tất trả bài cho lớp!`
                  : `Xuất sắc! Bạn đã hoàn thành trọn vẹn 4 tuần đứng lớp, coi thi và trả xong toàn bộ bài thi Học kỳ ${sem} đúng hạn (+8 Uy tín, +6 Tinh thần, +150k thưởng tiến độ)!`)}
          </p>
          <div class="weekly-summary-grid">
            <div><span>Điểm TB Toán:</span><strong>${avgScore}/10</strong></div>
            <div><span>Tỉ lệ đạt:</span><strong>${passRate}%</strong></div>
            <div><span>Chất lượng / Uy tín:</span><strong>${state.quality}% / ${state.reputation}</strong></div>
            <div><span>Bài đã chấm:</span><strong>${state.totalStats.gradedPapers} tờ</strong></div>
          </div>
          <div class="choice-list">
            <button type="button" class="btn-primary-3d" id="btn-next-semester">Bước sang Học kỳ ${nextSem} (Ngày ${nextStartDay}) →</button>
            <button type="button" class="choice-btn-3d choice-soft" id="btn-finish-semester">
              <span class="cb-row">${ico('trophy', 15)} <b>Dừng ở đây & Xem Danh Hiệu Học Kỳ ${sem}</b></span>
            </button>
          </div>
        </div>
      `;
    }

    if (state.slot === 'sat_morning' || state.slot === 'sat_afternoon') {
      if (state.slot === 'sat_morning' && state.examDutyPhonePending) {
        const sem = state.getSemester();
        if (!state.examDutyPhoneOpened) {
          return `
            <div class="card-panel-3d milestone-panel">
              <div class="panel-head">
                <span class="panel-ico-3d">${ico('chat', 19)}</span>
                <h3>Tin nhắn mới trên điện thoại!</h3>
              </div>
              <p class="panel-text">Vừa xong buổi Họp Tổ Chuyên Môn thì điện thoại rung liên hồi: nhóm <strong>Zalo Tổ Toán</strong> vừa gửi <strong>Danh sách phân công Coi thi Học kỳ ${sem}</strong>!</p>
              <button type="button" class="btn-primary-3d" id="btn-open-exam-duty-phone">Mở điện thoại xem DS Coi thi →</button>
            </div>
          `;
        }
        return `
          <div class="card-panel-3d milestone-panel exam-duty-card">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico('calendar', 19)}</span>
              <h3>DS Phân Công Coi Thi Học Kỳ ${sem}</h3>
            </div>
            <div class="weekly-summary-grid">
              <div><span>Phòng coi thi:</span><strong>${state.examDutyRoom}</strong></div>
              <div><span>Nhiệm vụ:</span><strong>${state.examDutyRole}</strong></div>
              <div><span>Lịch coi thi:</span><strong>Sáng Ngày ${state.day + 2}</strong></div>
              <div><span>Hạn chấm & trả bài:</span><strong>Tối ${state.day + 2} & Ngày ${state.day + 3}</strong></div>
            </div>
            <p class="panel-text">Tối Ngày ${state.day + 2} và nguyên Ngày ${state.day + 3} tranh thủ chấm dứt điểm xấp bài thi Học kỳ để trả cho lớp (khó quá được du di sang Ngày ${state.day + 4} đầu HK mới).</p>
            <button type="button" class="btn-primary-3d" id="btn-confirm-exam-duty">Xác nhận lịch coi thi →</button>
          </div>
        `;
      }

      const hasDeptMeeting = state.getWeekInSem() === 2 || state.getWeekInSem() === 4;
      const hasTask = state.weekendTasks && state.weekendTasks.length > 0;
      const runParentTask =
        (state.slot === 'sat_afternoon' && !state.satChillPending && hasTask) ||
        (state.slot === 'sat_morning' && !hasDeptMeeting && hasTask);

      if (runParentTask) {
        const task = state.weekendTasks[0];
        const whenNote = hasDeptMeeting
          ? 'Sau buổi Họp Tổ Chuyên Môn sáng nay, bạn tiếp phụ huynh theo lịch hẹn vào Chiều Thứ 7.'
          : 'Tuần này không họp Tổ chuyên môn nên bạn tiếp phụ huynh ngay Sáng Thứ 7.';
        return `
          <div class="card-panel-3d milestone-panel">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico('calendar', 19)}</span>
              <h3>${task.title}</h3>
            </div>
            <p class="panel-text">${whenNote}</p>
            <div class="choice-list">
              <button type="button" class="choice-btn-3d" data-wk-task="detail">
                <span class="cb-row">${ico('book', 15)} <b>Phân tích chi tiết bài làm & lộ trình ôn Toán</b></span>
                <small>-10 Thể lực, +9 Uy tín, +4 Tinh thần</small>
              </button>
              <button type="button" class="choice-btn-3d" data-wk-task="quick">
                <span class="cb-row">${ico('chat', 15)} <b>Trao đổi nhanh gọn & động viên gia đình</b></span>
                <small>-5 Thể lực, +5 Uy tín</small>
              </button>
            </div>
          </div>
        `;
      }

      const isChill =
        (state.slot === 'sat_afternoon' && state.satChillPending) ||
        (state.slot === 'sat_morning' && !hasDeptMeeting);
      const ev = isChill ? window.GameData.SATURDAY_EVENTS.chillWeekend : window.GameData.SATURDAY_EVENTS.deptMeeting;
      const isWeek4Sat = !isChill && state.getSemDay() === 27;

      return `
        <div class="card-panel-3d ${isChill ? 'chill-panel' : ''}">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico(ev.icon, 19)}</span>
            <h3>${isWeek4Sat ? `Sáng Thứ 7 (Tuần 4): Họp Tổ CM chốt thi HK${state.getSemester()}` : ev.title}</h3>
          </div>
          <p class="panel-text">${isWeek4Sat ? 'Tổ Toán họp chốt ma trận đề và phổ biến quy chế coi thi cuối học kỳ. Danh sách phân công coi thi sẽ gửi qua điện thoại ngay sau buổi họp.' : ev.text}</p>
          ${isChill ? `<div class="chill-bonus-tag">${ico('sparkle', 14)} Tự động hồi phục +40 Thể lực & +30 Tinh thần — Chọn hoạt động chill:</div>` : ''}
          <div class="choice-list">
            ${ev.choices.map((c, idx) => `
              <button type="button" class="choice-btn-3d" data-sat-choice="${idx}">
                <span>${c.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    if (state.slot === 'sunday') {
      const week = state.getWeekNumber();
      const totalPapers = state.getTotalPapers();
      const repBonus = state.reputation >= 80 ? 100000 : 0;
      const willGrade = totalPapers > 0 && state.lessonPlan >= 1;
      return `
        <div class="card-panel-3d sunday-panel">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('home', 20)}</span>
            <h3>Tổng kết Tuần ${week} — Chủ nhật</h3>
          </div>
          <div class="weekly-summary-grid">
            <div><span>Lương tuần:</span><strong>+${formatShortVND(800000 + repBonus)}</strong></div>
            <div><span>Dạy thêm (${state.weeklyStats.tutorSessions} ca):</span><strong>+${formatShortVND(state.weeklyStats.tutorIncome)}</strong></div>
            <div><span>Bài đã chấm:</span><strong>${state.weeklyStats.gradedPapers} tờ</strong></div>
            <div><span>Bài còn tồn:</span><strong>${totalPapers} tờ</strong></div>
          </div>
          <div class="action-grid-2">
            <button type="button" class="act-btn-3d act-accent" id="btn-sun-shop">
              <span class="ab-ico">${ico('bag', 20)}</span>
              <strong>Góc Tiếp Sức</strong>
              <small>Mua đồ & Nâng cấp</small>
            </button>
            <button type="button" class="act-btn-3d" id="btn-sun-prep" ${state.sundayActionUsed ? 'disabled' : ''}>
              <span class="ab-ico">${ico(willGrade ? 'penRed' : 'lesson', 20)}</span>
              <strong>${state.sundayActionUsed ? 'Đã chuẩn bị xong' : (willGrade ? 'Chấm bài tồn' : 'Soạn KHDH T2')}</strong>
              <small>${state.sundayActionUsed ? 'Nghỉ ngơi thôi!' : (willGrade ? `Xử lý bớt ${totalPapers} bài` : 'Chuẩn bị tuần mới')}</small>
            </button>
          </div>
          <button type="button" class="btn-primary-3d" id="btn-next-week">
            ${state.getSemDay() === 28 ? `Sang Ngày ${state.day + 1}: Đi Coi thi Học kỳ ${state.getSemester()} →` : `Sang Thứ 2 Tuần Mới (Ngày ${state.day + 1})`}
          </button>
        </div>
      `;
    }

    const isTeachingSlot =
      (state.slot === 'morning' && state.shift === 'morning') ||
      (state.slot === 'afternoon' && state.shift === 'afternoon');

    if (isTeachingSlot) {
      if (currentClassStep === 'lixi') {
        return `
          <div class="card-panel-3d milestone-panel">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico('sparkle', 20)}</span>
              <h3>Khai xuân Ngày 42 — Hái lộc Lì xì Toán học!</h3>
            </div>
            <p class="panel-text">Ngày đầu tiên trở lại trường sau kỳ nghỉ Tết Nguyên Đán! Thay vì tiết sinh hoạt thông thường, cả lớp háo hức xin thầy/cô tổ chức <strong>Mini-game Đố vui Lì xì đầu xuân</strong>!</p>
            <button type="button" class="btn-primary-3d" id="btn-start-lixi">Mở 5 bao Lì xì Toán học cùng lớp →</button>
          </div>
        `;
      }

      if (currentClassStep === 'homeroom' && activeEvent) {
        if (activeEvent.step === 'intro') {
          return `
            <div class="card-panel-3d milestone-panel">
              <div class="panel-head">
                <span class="panel-ico-3d">${ico('book', 19)}</span>
                <h3>Tiết Sinh Hoạt Lớp Thứ 6 (Tuần ${state.getWeekNumber()})</h3>
              </div>
              <p class="panel-text">Thứ 6 không giảng bài mới. Lớp trưởng đã lên bục giảng báo cáo tổng kết tuần và chuẩn bị đọc danh sách <strong>${activeEvent.list.length} bạn vi phạm</strong> để bạn xử lý.</p>
              <button type="button" class="btn-primary-3d" id="btn-hr-start">Xem danh sách vi phạm & Xử lý</button>
            </div>
          `;
        }
        const cur = activeEvent.list[activeEvent.idx];
        return `
          <div class="card-panel-3d">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico('warning', 19)}</span>
              <h3>Vi phạm ${activeEvent.idx + 1}/${activeEvent.list.length}: ${cur.student}</h3>
            </div>
            <p class="panel-text">${cur.issue}</p>
            <div class="action-grid-2">
              <button type="button" class="act-btn-3d" data-hr-act="parent">
                <strong>Gọi báo Phụ huynh</strong>
                <small>+4 Uy tín, -3 Tinh thần</small>
              </button>
              <button type="button" class="act-btn-3d act-accent" data-hr-act="copy">
                <strong>Chép phạt (Thu Thứ 2)</strong>
                <small>+3% CL, +2 Uy tín</small>
              </button>
              <button type="button" class="act-btn-3d" data-hr-act="duty">
                <strong>Phạt trực nhật 3 ngày</strong>
                <small>+3 Uy tín, +2 Tinh thần</small>
              </button>
              <button type="button" class="act-btn-3d act-rest" data-hr-act="warn">
                <strong>Nhắc nhở tạo cơ hội</strong>
                <small>+4 Tinh thần, +1 Uy tín</small>
              </button>
            </div>
          </div>
        `;
      }

      if (currentClassStep === 'collect_penalty' && activeEvent) {
        return `
          <div class="card-panel-3d milestone-panel">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico('penRed', 19)}</span>
              <h3>Đầu giờ Thứ 2: Thu bài Chép Phạt</h3>
            </div>
            <p class="panel-text">Các bạn bị chép phạt công thức từ tiết Sinh Hoạt Thứ 6 (<strong>${activeEvent.students.join(', ')}</strong>) đã mang bài lên nộp đầy đủ và cam kết không tái phạm!</p>
            <button type="button" class="btn-primary-3d" id="btn-collect-pen">Thu bài chép phạt & Vào tiết Toán</button>
          </div>
        `;
      }

      if (currentClassStep === 'event' && activeEvent) {
        if (activeEvent.checkLessonPlan) {
          const ready = state.lessonPlan === 2;
          return `
            <div class="card-panel-3d milestone-panel">
              <div class="panel-head">
                <span class="panel-ico-3d">${ico(activeEvent.icon, 20)}</span>
                <h3>${activeEvent.title}</h3>
              </div>
              <p class="panel-text">${activeEvent.text}<br>
              ${ready ? 'Tuyệt vời! Bạn đã chuẩn bị Kế hoạch dạy học <b>Chuẩn chỉnh</b>!' : 'Lưu ý: KHDH chưa đạt mức <b>Chuẩn chỉnh</b> — hãy tập trung quan sát cả lớp!'}</p>
              <button type="button" class="btn-primary-3d" id="btn-start-rhythm">Bắt đầu Tiết Dự Giờ (45 phút)</button>
            </div>
          `;
        }
        if (activeEvent.requirePhoneTap && !activeEvent.phoneOpened) {
          return `
            <div class="card-panel-3d event-panel">
              <div class="panel-head">
                <span class="panel-ico-3d">${ico('chat', 20)}</span>
                <h3>${activeEvent.title}</h3>
              </div>
              <p class="panel-text">${activeEvent.text}<br>Chạm vào <strong>thông báo nhảy trên điện thoại</strong> phía trên để đọc nội dung tin nhắn!</p>
              <button type="button" class="btn-primary-3d" id="btn-open-phone-notif">Mở thông báo Zalo trên điện thoại</button>
            </div>
          `;
        }
        return `
          <div class="card-panel-3d event-panel">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico(activeEvent.icon, 20)}</span>
              <h3>${activeEvent.title}</h3>
            </div>
            <p class="panel-text">${activeEvent.text}</p>
            <div class="choice-list">
              ${activeEvent.choices.map((c, idx) => `
                <button type="button" class="choice-btn-3d" data-ev-choice="${idx}">
                  <span>${c.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      if (currentClassStep === 'post' && activeEvent) {
        const { res, energyCost, qualityGain, extraMsg, closingLine, closingMode } = activeEvent;
        const quizPapers = state.classSize || 42;

        // Giai đoạn 2: Người chơi đã chọn PA -> GV nói lời chốt tiết ngay trên bong bóng 3D rồi bấm rời lớp!
        if (closingLine) {
          return `
            <div class="card-panel-3d milestone-panel">
              <div class="panel-head">
                <span class="panel-ico-3d">${ico(closingMode === 'quiz' ? 'paper' : 'morale', 19)}</span>
                <h3>${closingMode === 'quiz' ? `Đã phát đề kiểm tra 15 phút (+${quizPapers} bài)` : 'Kết thúc tiết học Toán'}</h3>
              </div>
              <p class="panel-text">${closingMode === 'quiz'
                ? `Học sinh nghiêm túc làm bài (+4% Chất lượng, +3 Uy tín). Xấp +${quizPapers} bài đã được xếp lên bàn làm việc ở nhà (hạn 3 ngày).`
                : 'Cả lớp đồng thanh đứng dậy chào thầy/cô (+3 Tinh thần, không phát sinh bài chấm).'}</p>
              <button type="button" class="btn-primary-3d" id="btn-post-leave">Rời lớp →</button>
            </div>
          `;
        }

        // Giai đoạn 1: GV đang đứng góc phải nhận xét lớp -> Đợi người chơi bấm chọn PA!
        const mustTestToday = state.getDayOfWeek() === 3 && state.weeklyTestGivenWeek < state.getWeekNumber();
        return `
          <div class="card-panel-3d">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico('bell', 19)}</span>
              <h3>Hết 45 phút! (Đạt ${res.accuracy}% • Combo x${res.maxCombo})</h3>
            </div>
            <p class="panel-text">
              Kết quả tiết Toán: <strong>-${energyCost} Thể lực</strong>, <strong>+${qualityGain}% Chất lượng</strong>.${extraMsg ? '<br>' + extraMsg.trim().replace(/\n/g, '<br>') : ''}
            </p>
            <div class="choice-list">
              <button type="button" class="choice-btn-3d ${mustTestToday ? 'choice-danger' : ''}" id="btn-pop-quiz">
                <span class="cb-row">${ico('paper', 16)} <b>Kiểm tra Toán 15 phút ${mustTestToday ? '(BẮT BUỘC ĐỦ CỘT TUẦN!)' : ''}</b></span>
                <small>+4% Chất lượng, +3 Uy tín • Phát sinh +${quizPapers} bài chấm (hạn 3 ngày)</small>
              </button>
              <button type="button" class="choice-btn-3d" id="btn-calm-end">
                <span class="cb-row">${ico('morale', 16)} <b>Dặn dò bài tập về nhà & kết thúc tiết</b></span>
                <small>${mustTestToday ? 'Cảnh báo: Bỏ qua sẽ bị thiếu cột điểm tuần!' : '+3 Tinh thần, không phát sinh bài chấm'}</small>
              </button>
            </div>
          </div>
        `;
      }
    }

    if (state.slot === 'morning' || state.slot === 'afternoon') {
      if (isHSGSessionSlot()) {
        const hasPlan = state.hsgPlan > 0;
        return `
          <div class="card-panel-3d milestone-panel">
            <div class="panel-head">
              <span class="panel-ico-3d">${ico('trophy', 20)}</span>
              <h3>Bồi dưỡng Đội tuyển HSG Toán (Trái ca Thứ 6)</h3>
            </div>
            <p class="panel-text">
              ${hasPlan
                ? `Bạn đã soạn sẵn <strong>${state.hsgTopicName || 'Chuyên đề HSG nâng cao'}</strong>! Các học sinh đội tuyển đang ngồi chờ sẵn tài liệu Olympiad.`
                : 'Cảnh báo: Bạn <strong>chưa soạn Chuyên đề HSG</strong> (khác với KHDH thường)! Bạn có thể soạn gấp ngay bây giờ hoặc ứng biến trên lớp.'}
            </p>
            <div class="choice-list">
              ${hasPlan ? `
                <button type="button" class="btn-primary-3d" id="btn-hsg-teach-ready">
                  Giảng Chuyên đề HSG đã soạn (+95k • +5% CL • +7 Uy tín)
                </button>
              ` : `
                <button type="button" class="choice-btn-3d act-accent" id="btn-hsg-cram-prep">
                  <span class="cb-row">${ico('trophy', 16)} <b>Soạn gấp Chuyên đề HSG ngay trước giờ vào lớp</b></span>
                  <small>Mở Mini-game Soạn Chuyên đề HSG (-10 TL) rồi lên lớp đội tuyển!</small>
                </button>
                <button type="button" class="choice-btn-3d" id="btn-hsg-improv">
                  <span class="cb-row">${ico('warning', 16)} <b>Vào lớp ứng biến bài tập nâng cao không chuyên đề</b></span>
                  <small>+35k phụ cấp • -18 Thể lực, -4 Uy tín</small>
                </button>
              `}
            </div>
          </div>
        `;
      }

      const isMorningFree = state.slot === 'morning';
      const totalPapers = state.getTotalPapers();
      const dow = state.getDayOfWeek();
      // Chiều Thứ 5 (Ca Sáng) & Chiều Thứ 6 không cần soạn giáo án Toán thường cho ngày mai!
      const skipTomorrowRegularPrep = !isMorningFree && (dow === 3 || dow === 4);
      const canPrepHSG = state.getSemester() >= 2 && state.hsgPlan === 0 && state.day !== 41 && state.day !== 42;
      return `
        <div class="card-panel-3d">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('home', 20)}</span>
            <h3>${isMorningFree ? 'Buổi Sáng tự do ở nhà (Ca Chiều)' : 'Buổi Chiều tự do ở nhà (Ca Sáng)'}</h3>
          </div>
          <div class="choice-list">
            <button type="button" class="choice-btn-3d" id="btn-free-rest">
              <span class="cb-row">${ico('chill', 16)} <b>${isMorningFree ? 'Ngủ bù hồi sức' : 'Nghỉ ngơi thư giãn'}</b></span>
              <small>${isMorningFree ? '+25 Thể lực, +10 Tinh thần' : '+20 Thể lực, +15 Tinh thần'}</small>
            </button>
            ${!skipTomorrowRegularPrep ? `
              <button type="button" class="choice-btn-3d" id="btn-free-prep">
                <span class="cb-row">${ico('lesson', 16)} <b>${isMorningFree ? 'Soạn KHDH Toán buổi chiều' : 'Soạn KHDH Toán ngày mai'}</b></span>
                <small>Mini-game Ghép thẻ Toán • -15 Thể lực</small>
              </button>
            ` : `
              <button type="button" class="choice-btn-3d" disabled>
                <span class="cb-row">${ico('lesson', 16)} <b>${dow === 3 ? 'Ngày mai Thứ 6 (Sinh hoạt lớp) — Không cần soạn KHDH' : 'Ngày mai Thứ 7 — Không cần soạn KHDH'}</b></span>
                <small>${dow === 3 && state.getSemester() >= 2 ? 'HK2 chỉ cần soạn Chuyên đề Bồi dưỡng HSG cho Thứ 6!' : 'Thảnh thơi nghỉ ngơi hoặc chấm bài tồn'}</small>
              </button>
            `}
            ${canPrepHSG ? `
              <button type="button" class="choice-btn-3d act-accent" id="btn-prep-hsg">
                <span class="cb-row">${ico('trophy', 16)} <b>Soạn Chuyên đề Đội tuyển HSG (Cho Thứ 6)</b></span>
                <small>Lắp ráp 3 tầng Olympiad (Bổ đề • Kỹ thuật • Bài cấp Tỉnh) • -12 TL</small>
              </button>
            ` : ''}
            <button type="button" class="choice-btn-3d" id="btn-free-grade" ${totalPapers === 0 ? 'disabled' : ''}>
              <span class="cb-row">${ico('penRed', 16)} <b>Chấm bài Toán tồn (${totalPapers} tờ)</b></span>
              <small>${totalPapers > 0 ? 'Mini-game Chấm bài Toán • -15 Thể lực, -10 Tinh thần' : 'Hiện không có bài tồn'}</small>
            </button>
          </div>
        </div>
      `;
    }

    if (state.slot === 'noon') {
      const totalPapers = state.getTotalPapers();
      const week = state.getWeekNumber();
      const equipDone = state.equipmentBookDoneWeek >= week;
      return `
        <div class="card-panel-3d">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('noon', 19)}</span>
            <h3>Phòng Giáo Viên — Giờ trưa (11:30–13:30)</h3>
          </div>
          <div class="action-grid-2">
            <button type="button" class="act-btn-3d act-rest" id="btn-noon-nap">
              <span class="ab-ico">${ico('tea', 18)}</span>
              <strong>Ăn trưa & chợp mắt</strong>
              <small>+20 TL, +10 TT</small>
            </button>
            <button type="button" class="act-btn-3d" id="btn-noon-grade" ${totalPapers === 0 ? 'disabled' : ''}>
              <span class="ab-ico">${ico('penRed', 18)}</span>
              <strong>Chấm nhanh 10 bài</strong>
              <small>${totalPapers > 0 ? `${Math.min(10, totalPapers)} tờ • -10 TL` : 'Hết bài tồn'}</small>
            </button>
            <button type="button" class="act-btn-3d" id="btn-noon-parent">
              <span class="ab-ico">${ico('chat', 18)}</span>
              <strong>Nhắn phụ huynh</strong>
              <small>-10 TT, +5 Uy tín</small>
            </button>
            <button type="button" class="act-btn-3d act-accent" id="btn-noon-equip" ${equipDone ? 'disabled' : ''}>
              <span class="ab-ico">${ico('book', 18)}</span>
              <strong>${equipDone ? 'Đã ghi Sổ ĐD' : `Ghi Sổ đồ dùng T${week}`}</strong>
              <small>${equipDone ? 'Xong tuần này' : 'Hạn 1 tuần • -8 TL, +6 Uy tín'}</small>
            </button>
          </div>
        </div>
      `;
    }

    if (state.slot === 'evening1') {
      const totalPapers = state.getTotalPapers();
      const semExamLeft = state.getSemesterExamRemaining();
      const isDay29 = state.getSemDay() === 29;
      const dow = state.getDayOfWeek();
      const noRegularPrepTonight = dow === 3 || dow === 4 || isDay29;
      const needsHsgPrepTonight = dow === 3 && state.getSemester() >= 2 && state.day !== 41 && state.hsgPlan === 0;
      const tutCost = getEveningEnergyCost(20);
      const workCost = getEveningEnergyCost(15);
      const hsgCost = getEveningEnergyCost(12);
      const chairTag = state.upgrades.ergoChair ? ' (Ghế êm)' : '';
      return `
        <div class="card-panel-3d">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('evening', 19)}</span>
            <h3>${isDay29 ? `Tối Ngày ${state.day} — Bắt đầu chấm bài thi HK${state.getSemester()}` : 'Buổi Tối — Ca 1 (18:00 – 21:00)'}</h3>
          </div>
          ${isDay29 && semExamLeft > 0 ? `<p class="panel-text">Bạn vừa mang xấp <strong>${semExamLeft} bài thi Học kỳ ${state.getSemester()}</strong> về bàn! Tranh thủ chấm bớt tối nay để Ngày ${state.day + 1} kịp trả bài cho lớp.</p>` : ''}
          <div class="action-grid-2">
            <button type="button" class="act-btn-3d act-tutor" id="btn-eve-tutor">
              <span class="ab-ico">${ico('tutor', 19)}</span>
              <strong>Đi dạy thêm Toán</strong>
              <small>Mini-game • 55k–85k<br>-${tutCost} TL${chairTag}</small>
            </button>
            ${needsHsgPrepTonight ? `
              <button type="button" class="act-btn-3d act-accent" id="btn-prep-hsg">
                <span class="ab-ico">${ico('trophy', 19)}</span>
                <strong>Soạn HSG Thứ 6</strong>
                <small>Chuyên đề đội tuyển<br>-${hsgCost} TL${chairTag}</small>
              </button>
            ` : noRegularPrepTonight ? `
              <button type="button" class="act-btn-3d" disabled>
                <span class="ab-ico">${ico('lesson', 19)}</span>
                <strong>Khỏi soạn bài</strong>
                <small>${dow === 3 ? 'T6 Sinh hoạt lớp' : isDay29 ? 'Ngày 30 chấm thi' : 'Mai nghỉ Thứ 7'}</small>
              </button>
            ` : `
              <button type="button" class="act-btn-3d" id="btn-eve-prep">
                <span class="ab-ico">${ico('lesson', 19)}</span>
                <strong>Soạn KHDH</strong>
                <small>Ghép thẻ Toán<br>-${workCost} TL${chairTag}</small>
              </button>
            `}
            <button type="button" class="act-btn-3d ${isDay29 && semExamLeft > 0 ? 'act-accent' : ''}" id="btn-eve-grade" ${totalPapers === 0 ? 'disabled' : ''}>
              <span class="ab-ico">${ico('penRed', 19)}</span>
              <strong>Chấm bài (${totalPapers})</strong>
              <small>${totalPapers > 0 ? `Ghi điểm trực tiếp • -${workCost} TL` : 'Bàn đã sạch bài!'}</small>
            </button>
            <button type="button" class="act-btn-3d act-rest" id="btn-eve-sleep">
              <span class="ab-ico">${ico('chill', 19)}</span>
              <strong>Nghỉ ngơi thư giãn</strong>
              <small>+30 Thể lực<br>+15 Tinh thần</small>
            </button>
          </div>
        </div>
      `;
    }

    if (state.slot === 'evening2') {
      const totalPapers = state.getTotalPapers();
      const dow = state.getDayOfWeek();
      const isDay29 = state.getSemDay() === 29;
      const noRegularPrepTonight = dow === 3 || dow === 4 || isDay29;
      const workCost = getEveningEnergyCost(15);
      const chairTag = state.upgrades.ergoChair ? ' (Ghế êm)' : '';
      return `
        <div class="card-panel-3d">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('evening', 19)}</span>
            <h3>Buổi Tối — Ca 2 (21:00 – 23:00)</h3>
          </div>
          <div class="choice-list">
            ${!noRegularPrepTonight ? `
              <button type="button" class="choice-btn-3d" id="btn-eve-prep">
                <span class="cb-row">${ico('lesson', 16)} <b>Soạn Kế hoạch dạy học ngày mai</b></span>
                <small>Mini-game Soạn KHDH • -${workCost} Thể lực${chairTag}</small>
              </button>
            ` : `
              <button type="button" class="choice-btn-3d" disabled>
                <span class="cb-row">${ico('lesson', 16)} <b>${dow === 3 ? 'Thứ 6 Sinh hoạt lớp — Không cần soạn KHDH Toán' : isDay29 ? 'Ngày mai dành nguyên ngày chấm thi HK' : 'Ngày mai Thứ 7 — Không cần soạn KHDH'}</b></span>
                <small>${dow === 3 && state.getSemester() >= 2 ? 'Chỉ cần soạn Chuyên đề Đội tuyển HSG bên dưới (nếu chưa soạn)' : 'Bạn không phải soạn bài chính khóa tối nay'}</small>
              </button>
            `}
            ${state.getSemester() >= 2 && state.hsgPlan === 0 && !isDay29 && state.day !== 41 ? `
              <button type="button" class="choice-btn-3d act-accent" id="btn-prep-hsg">
                <span class="cb-row">${ico('trophy', 16)} <b>Soạn Chuyên đề Đội tuyển HSG (Cho Thứ 6)</b></span>
                <small>Lắp ráp 3 tầng Olympiad • -${getEveningEnergyCost(12)} Thể lực${chairTag}</small>
              </button>
            ` : ''}
            <button type="button" class="choice-btn-3d" id="btn-eve-grade" ${totalPapers === 0 ? 'disabled' : ''}>
              <span class="cb-row">${ico('penRed', 16)} <b>Chấm bài Toán tồn (${totalPapers} tờ)</b></span>
              <small>${totalPapers > 0 ? `Chấm trực tiếp trên bàn làm việc • -${workCost} Thể lực, -10 Tinh thần` : 'Bàn đã sạch bài!'}</small>
            </button>
            <button type="button" class="choice-btn-3d" id="btn-eve-sleep">
              <span class="cb-row">${ico('chill', 16)} <b>Nghỉ ngơi & đi ngủ sớm</b></span>
              <small>+30 Thể lực, +15 Tinh thần (Khuyên dùng để giữ sức)</small>
            </button>
          </div>
        </div>
      `;
    }

    if (state.slot === 'latenight') {
      const totalPapers = state.getTotalPapers();
      const isDay30 = state.getSemDay() === 30;
      const isDay29 = state.getSemDay() === 29;
      const dow = state.getDayOfWeek();
      const showRegularLatePrep = !isDay30 && !isDay29 && dow < 3;
      const showHsgLatePrep = !isDay30 && !isDay29 && dow === 3 && state.getSemester() >= 2 && state.day !== 41 && state.hsgPlan === 0;
      const semLeft = state.getSemesterExamRemaining();
      return `
        <div class="card-panel-3d latenight-panel">
          <div class="panel-head">
            <span class="panel-ico-3d">${ico('evening', 20)}</span>
            <h3>${isDay30 ? `Cày đêm Ngày ${state.day} — Chốt bài thi HK${state.getSemester()}!` : 'Cày đêm (23:00 – 01:00) — Sắp trễ hạn!'}</h3>
          </div>
          <p class="panel-text">${isDay30
            ? `Còn <strong>${semLeft} bài thi Học kỳ</strong> trên bàn! Bạn có thể cày đêm chấm dứt điểm ngay để nhận thưởng đúng hạn, hoặc đi ngủ và <strong>du di gia hạn sang Ngày ${state.day + 1} (đầu HK mới)</strong>.`
            : 'Còn việc tồn gấp! Cày đêm giúp giải quyết thêm 1 việc nhưng sáng mai bị <strong>Thiếu ngủ (-20 Thể lực & mini-game nhanh hơn)</strong>.'}</p>
          <div class="choice-list">
            ${showRegularLatePrep ? `
              <button type="button" class="choice-btn-3d" id="btn-late-prep">
                <span class="cb-row">${ico('lesson', 16)} <b>Bật đèn soạn KHDH Toán ngày mai</b></span>
                <small>-12 Thể lực • Sáng mai bị Thiếu ngủ</small>
              </button>
            ` : ''}
            ${showHsgLatePrep ? `
              <button type="button" class="choice-btn-3d act-accent" id="btn-late-hsg">
                <span class="cb-row">${ico('trophy', 16)} <b>Cày đêm soạn Chuyên đề HSG cho Thứ 6</b></span>
                <small>-10 Thể lực • Sáng mai bị Thiếu ngủ</small>
              </button>
            ` : ''}
            <button type="button" class="choice-btn-3d" id="btn-late-grade" ${totalPapers === 0 ? 'disabled' : ''}>
              <span class="cb-row">${ico('penRed', 16)} <b>Cày đêm chấm gấp bài Toán (${totalPapers} tờ)</b></span>
              <small>${totalPapers > 0 ? '-12 Thể lực, -8 Tinh thần • Sáng mai Thiếu ngủ' : 'Không còn bài tồn'}</small>
            </button>
            <button type="button" class="choice-btn-3d choice-soft" id="btn-late-skip">
              <span class="cb-row">${ico('chill', 16)} <b>${isDay30 ? `Đi ngủ giữ sức — Xin du di sang Ngày ${state.day + 1}` : 'Thôi đi ngủ giữ sức, mai tính tiếp'}</b></span>
              <small>${isDay30 ? 'Không bị Thiếu ngủ, hạn bài thi HK gia hạn sang đầu Học kỳ mới' : 'Không bị hiệu ứng Thiếu ngủ sáng mai'}</small>
            </button>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderShopModalHTML() {
    const { consumables, upgrades } = window.GameData.SHOP_ITEMS;
    return `
      <div class="modal-backdrop" id="shop-backdrop">
        <div class="modal-sheet-3d">
          <div class="modal-head">
            <div>
              <h3 class="mh-row">${ico('bag', 20)} <span>Cửa hàng "Góc Tiếp Sức"</span></h3>
              <div class="shop-balance">Ngân sách hiện có: <strong>${formatVND(state.money)}</strong></div>
            </div>
            <button type="button" class="modal-close-3d" id="btn-close-shop">${ico('cross', 16)}</button>
          </div>
          <div class="modal-scroll">
            <div class="shop-cat-title">Vật phẩm tiêu hao (Dùng ngay)</div>
            <div class="shop-list">
              ${consumables.map((c) => `
                <div class="shop-item-3d">
                  <div class="si-ico-3d">${ico(c.icon, 24)}</div>
                  <div class="si-info">
                    <strong>${c.name}</strong>
                    <p>${c.desc}</p>
                  </div>
                  <button type="button" class="si-buy-3d" data-buy-cons="${c.id}" ${state.money < c.price ? 'disabled' : ''}>
                    ${formatShortVND(c.price)}
                  </button>
                </div>
              `).join('')}
            </div>

            <div class="shop-cat-title">Nâng cấp góc làm việc (Vĩnh viễn)</div>
            <div class="shop-list">
              ${upgrades.map((u) => {
                const owned = state.upgrades[u.id];
                return `
                  <div class="shop-item-3d ${owned ? 'owned' : ''}">
                    <div class="si-ico-3d">${ico(u.icon, 24)}</div>
                    <div class="si-info">
                      <strong>${u.name}</strong>
                      <p>${u.desc}</p>
                    </div>
                    <button type="button" class="si-buy-3d ${owned ? 'btn-owned' : ''}" data-buy-upg="${u.id}" ${owned || state.money < u.price ? 'disabled' : ''}>
                      ${owned ? 'Đã có' : formatShortVND(u.price)}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFirstFridayPopupHTML() {
    return `
      <div class="modal-backdrop" id="fri-tip-backdrop">
        <div class="modal-sheet-3d modal-compact">
          <div class="modal-head">
            <h3 class="mh-row">${ico('calendar', 18)} <span>Thứ 6 — Tiết Sinh hoạt lớp (SHL)</span></h3>
            <button type="button" class="modal-close-3d" id="btn-close-fri-tip">${ico('cross', 16)}</button>
          </div>
          <p class="code-modal-desc">
            Hôm nay là <b>Thứ 6 đầu tiên</b>! Vào ngày Thứ 6, bạn <b>không dạy Toán chính khóa</b> mà sẽ phụ trách <b>tiết Sinh hoạt lớp (SHL)</b> — tổng kết thi đua và xử lý các vi phạm kỷ luật của học sinh lớp 11A.
          </p>
          <p class="code-modal-desc" style="margin-bottom:14px;">
            Vì không dạy Toán nên tối Thứ 5 bạn cũng không cần soạn KHDH chính khóa, có thể tranh thủ chấm bài tồn hoặc nghỉ ngơi.
          </p>
          <button type="button" class="btn-primary-3d" id="btn-ok-fri-tip">Đã hiểu</button>
        </div>
      </div>
    `;
  }

  function bindFirstFridayPopupHandlers() {
    const closeTip = () => {
      window.GameAudio && window.GameAudio.tap();
      firstFridayTipOpen = false;
      renderApp();
    };
    const okBtn = $('#btn-ok-fri-tip');
    if (okBtn) okBtn.addEventListener('click', closeTip);
    const xBtn = $('#btn-close-fri-tip');
    if (xBtn) xBtn.addEventListener('click', closeTip);
    const bg = $('#fri-tip-backdrop');
    if (bg) {
      bg.addEventListener('click', (e) => {
        if (e.target.id === 'fri-tip-backdrop') closeTip();
      });
    }
  }

  function renderMenuModalHTML() {
    const isMuted = window.GameAudio && window.GameAudio.isMuted();
    return `
      <div class="modal-backdrop" id="menu-backdrop">
        <div class="modal-sheet-3d modal-compact">
          <div class="modal-head">
            <h3 class="mh-row">${ico('settings', 20)} <span>Tùy chọn & Tiến trình</span></h3>
            <button type="button" class="modal-close-3d" id="btn-close-menu">${ico('cross', 16)}</button>
          </div>
          <div class="menu-code-banner">
            <div class="mcb-left">
              <small>Mã lưu hồ sơ (tự lưu mỗi 5 phút • ${formatSavedTime(state.lastSavedAt)})</small>
              <strong>${state.saveCode || '-----'}</strong>
            </div>
            <button type="button" class="btn-copy-code" id="btn-menu-copy-code">Sao chép</button>
          </div>
          <div class="menu-stats-mini">
            <div>Giáo viên: <b>${getTeacherDisplayName()}</b> • Lớp: <b>Toán 11A (${state.classSize} HS)</b></div>
            <div>Bài đã chấm: <b>${state.totalStats.gradedPapers}</b> (Nhầm: <b>${state.totalStats.misgradedPapers}</b>) • Dạy thêm: <b>${state.totalStats.tutorSessions} ca</b></div>
            <div>Cày đêm: <b>${state.totalStats.allNighters} lần</b> • Ngày nghỉ ốm: <b>${state.totalStats.sickDays} ngày</b></div>
          </div>
          <div class="choice-list">
            <button type="button" class="choice-btn-3d" id="btn-toggle-sound">
              <span class="cb-row">${ico(isMuted ? 'soundOff' : 'soundOn', 16)} <b>Âm thanh: ${isMuted ? 'Đang tắt' : 'Đang bật'}</b></span>
            </button>
            ${isAdminMode ? `
              <button type="button" class="choice-btn-3d" id="btn-menu-fxlab"><span class="cb-row">${ico('sparkle', 16)} <b>Mở Khu Kiểm Thử Tình Huống</b></span></button>
              <button type="button" class="choice-btn-3d" id="btn-menu-exam-tester"><span class="cb-row">${ico('penRed', 16)} <b>Test ${window.MathBank ? window.MathBank.TEMPLATES.length : 115} Dạng Đề Thi (Thường & Cuối Kỳ)</b></span></button>
              <button type="button" class="choice-btn-3d" id="btn-menu-exit-admin"><span class="cb-row">${ico('cross', 16)} <b>Thoát chế độ Admin</b></span></button>
            ` : ''}
            <button type="button" class="choice-btn-3d" id="btn-menu-home"><span class="cb-row">${ico('home', 16)} <b>Về màn hình chính</b></span></button>
            <button type="button" class="choice-btn-3d choice-danger" id="btn-menu-reset"><span class="cb-row">${ico('warning', 16)} <b>Chơi lại từ Ngày 1</b></span></button>
          </div>
        </div>
      </div>
    `;
  }

  function renderDayEndScreen(app) {
    if (!dayEndData || !state) {
      uiMode = 'playing';
      renderApp();
      return;
    }
    const d = dayEndData;

    if (d.phase === 'sleep') {
      app.innerHTML = `
        <div class="game-shell day-end-screen day-end-sleeping" id="sleep-stage-wrap">
          <button type="button" class="sleep-skip-btn" id="btn-skip-sleep">Bỏ qua</button>
          <div class="sleep-scene-box">
            <div class="sleep-room-frame">
              <div class="sleep-lamp-glow"></div>
              <div class="sleep-moon-badge">${ico('evening', 24)}</div>
              <div class="sleep-zzz" aria-hidden="true">
                <span class="zzz-1">Z</span>
                <span class="zzz-2">z</span>
                <span class="zzz-3">z</span>
              </div>

              <!-- Cảnh phòng ngủ phẳng tối giản + hiệu ứng kéo chăn đi ngủ -->
              <svg class="sleep-bed-svg" viewBox="0 0 240 164" fill="none" aria-hidden="true">
                <!-- Bàn đầu giường & Đèn ngủ -->
                <rect x="176" y="88" width="44" height="44" rx="6" fill="#C9A87C" stroke="#183E37" stroke-width="2"/>
                <line x1="184" y1="104" x2="212" y2="104" stroke="#183E37" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M198 88V68" stroke="#183E37" stroke-width="2.4" stroke-linecap="round"/>
                <path class="sleep-lampshade" d="M182 68L189 48H207L214 68H182Z" fill="#F2B83B" stroke="#183E37" stroke-width="2" stroke-linejoin="round"/>
                <rect x="188" y="84" width="20" height="4" rx="2" fill="#183E37"/>

                <!-- Khung đầu giường & Nệm -->
                <rect x="20" y="54" width="144" height="18" rx="6" fill="#B58E5E" stroke="#183E37" stroke-width="2"/>
                <rect x="24" y="70" width="136" height="72" rx="10" fill="#FAF5EA" stroke="#183E37" stroke-width="2"/>
                <!-- Gối mềm -->
                <rect x="46" y="76" width="92" height="24" rx="10" fill="#FCECC8" stroke="#183E37" stroke-width="1.8"/>

                <!-- Nhân vật giáo viên nằm nhắm mắt nghỉ ngơi -->
                <circle cx="92" cy="88" r="15" fill="#F9DFC4" stroke="#183E37" stroke-width="2"/>
                <path d="M77.5 85 C78 75 84 72 92 72 C100 72 106 75 106.5 85 C103 80.5 98 79.5 92 79.5 C86 79.5 81 81 77.5 85 Z" fill="#183E37"/>
                <!-- Hai mắt nhắm ngủ bình yên -->
                <path d="M84 89 Q86.8 91.5 89.6 89" stroke="#183E37" stroke-width="1.9" stroke-linecap="round"/>
                <path d="M94.4 89 Q97.2 91.5 100 89" stroke="#183E37" stroke-width="1.9" stroke-linecap="round"/>
                <path d="M89.2 95.5 Q92 97.2 94.8 95.5" stroke="#183E37" stroke-width="1.6" stroke-linecap="round"/>
                <!-- Vai áo ngủ -->
                <path d="M62 126 C62 108 74 103 92 103 C110 103 122 108 122 126 Z" fill="#D4EFE4" stroke="#183E37" stroke-width="2"/>

                <!-- Tấm chăn kéo trượt từ dưới lên đắp kín ngang vai! -->
                <g class="sleep-blanket-group">
                  <rect x="24" y="102" width="136" height="44" rx="9" fill="#21544B" stroke="#183E37" stroke-width="2"/>
                  <rect x="24" y="102" width="136" height="12" rx="5" fill="#E8D6B3" stroke="#183E37" stroke-width="2"/>
                  <line x1="42" y1="126" x2="142" y2="126" stroke="#2F6E61" stroke-width="2" stroke-linecap="round"/>
                </g>

                <!-- Chân giường -->
                <rect x="26" y="142" width="10" height="10" rx="3" fill="#183E37"/>
                <rect x="148" y="142" width="10" height="10" rx="3" fill="#183E37"/>
              </svg>

              <!-- Màn tắt đèn chuyển dần sang bóng tối ban đêm -->
              <div class="sleep-dark-curtain"></div>
            </div>

            <div class="sleep-status-pill" id="sleep-status-pill">
              ${ico('bed', 16)} <span id="sleep-status-txt">Kéo chăn nghỉ ngơi...</span>
            </div>
            <div class="sleep-day-sub">Kết thúc Ngày ${d.finishedDay} • ${d.finishedWeekday}</div>
          </div>
        </div>
      `;

      const txtEl = $('#sleep-status-txt');
      const pillEl = $('#sleep-status-pill');
      const toLightsOut = setTimeout(() => {
        if (uiMode !== 'day_end' || !dayEndData || dayEndData.phase !== 'sleep') return;
        if (txtEl) txtEl.textContent = 'Tắt đèn đi ngủ...';
        if (pillEl) pillEl.innerHTML = `${ico('lampOff', 16)} <span>Tắt đèn đi ngủ...</span>`;
      }, 950);

      dayEndTimer = setTimeout(() => {
        clearTimeout(toLightsOut);
        if (uiMode !== 'day_end' || !dayEndData) return;
        dayEndData.phase = 'summary';
        renderApp();
      }, 2150);

      const skipBtn = $('#btn-skip-sleep');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          clearTimeout(toLightsOut);
          if (dayEndTimer) { clearTimeout(dayEndTimer); dayEndTimer = null; }
          if (dayEndData) {
            dayEndData.phase = 'summary';
            renderApp();
          }
        });
      }
      return;
    }

    // PHASE 2: TỔNG KẾT TRONG NGÀY + NÚT NEXT SANG NGÀY TIẾP THEO
    const fmtDelta = (val, suffix = '') => {
      if (!val) return '<span class="ds-delta neutral">0</span>';
      const cls = val > 0 ? 'pos' : 'neg';
      const sign = val > 0 ? '+' : '';
      return `<span class="ds-delta ${cls}">${sign}${val}${suffix}</span>`;
    };
    const fmtMoneyDelta = (val) => {
      if (!val) return '<span class="ds-delta neutral">0đ</span>';
      const cls = val > 0 ? 'pos' : 'neg';
      const sign = val > 0 ? '+' : '-';
      return `<span class="ds-delta ${cls}">${sign}${formatShortVND(Math.abs(val))}</span>`;
    };

    app.innerHTML = `
      <div class="game-shell day-end-screen day-end-summary">
        <div class="ds-card">
          <div class="ds-head">
            <div class="ds-title-row">
              <span class="ds-head-ico">${ico('bed', 20)}</span>
              <div>
                <div class="ds-kicker">HK${d.finishedSem} • ${d.finishedWeekday.toUpperCase()}</div>
                <h2 class="ds-title">Tổng kết Ngày ${d.finishedDay}</h2>
              </div>
            </div>
            <span class="ds-night-chip">${ico('evening', 14)} Hết ngày</span>
          </div>

          <div class="ds-stats-list">
            <div class="ds-stat-row">
              <span class="ds-s-left">${ico('energy', 17)} <span>Thể lực</span></span>
              <span class="ds-s-right"><strong>${d.stats.energy}/100</strong> ${fmtDelta(d.deltas.energy)}</span>
            </div>
            <div class="ds-stat-row">
              <span class="ds-s-left">${ico('morale', 17)} <span>Tinh thần</span></span>
              <span class="ds-s-right"><strong>${d.stats.morale}/100</strong> ${fmtDelta(d.deltas.morale)}</span>
            </div>
            <div class="ds-stat-row">
              <span class="ds-s-left">${ico('quality', 17)} <span>Chất lượng lớp</span></span>
              <span class="ds-s-right"><strong>${d.stats.quality}%</strong> ${fmtDelta(d.deltas.quality, '%')}</span>
            </div>
            <div class="ds-stat-row">
              <span class="ds-s-left">${ico('reputation', 17)} <span>Uy tín</span></span>
              <span class="ds-s-right"><strong>${d.stats.reputation}/100</strong> ${fmtDelta(d.deltas.reputation)}</span>
            </div>
            <div class="ds-stat-row">
              <span class="ds-s-left">${ico('money', 17)} <span>Tài chính</span></span>
              <span class="ds-s-right"><strong>${formatShortVND(d.stats.money)}</strong> ${fmtMoneyDelta(d.deltas.money)}</span>
            </div>
          </div>

          <div class="ds-activity-grid">
            <div class="ds-act-box">
              <span class="ds-act-ico">${ico('penRed', 16)}</span>
              <div class="ds-act-txt"><small>Chấm hôm nay</small><strong>${d.gradedToday} tờ</strong></div>
            </div>
            <div class="ds-act-box">
              <span class="ds-act-ico">${ico('lesson', 16)}</span>
              <div class="ds-act-txt"><small>KHDH chuẩn bị</small><strong>${d.lessonPlanName}</strong></div>
            </div>
            <div class="ds-act-box">
              <span class="ds-act-ico">${ico('tutor', 16)}</span>
              <div class="ds-act-txt"><small>Dạy thêm tối</small><strong>${d.tutorToday} ca</strong></div>
            </div>
            <div class="ds-act-box">
              <span class="ds-act-ico">${ico('paper', 16)}</span>
              <div class="ds-act-txt"><small>Bài còn tồn</small><strong>${d.totalPapersLeft} tờ</strong></div>
            </div>
          </div>

          <div class="ds-sleep-banner ${d.sleepDeprivedTomorrow ? 'warn' : ''}">
            ${ico(d.sleepDeprivedTomorrow ? 'warning' : 'lampOff', 16)}
            <span>${d.sleepDeprivedTomorrow
              ? `Đêm nay cày khuya — sáng Ngày ${d.nextDay} sẽ bị Thiếu ngủ & hồi sức kém hơn!`
              : `Giấc ngủ đêm nay giúp hồi phục <b>+${d.nightSleepPreview} Thể lực</b> cho sáng Ngày ${d.nextDay}.`}</span>
          </div>

          <button type="button" class="btn-primary-3d btn-day-next" id="btn-day-end-next">
            <span>Next • Sang Ngày ${d.nextDay}</span>
            ${ico('arrowRight', 18)}
          </button>
        </div>
      </div>
    `;

    const nextBtn = $('#btn-day-end-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        commitAdvanceToNextDay(false);
      });
    }
  }

  function renderComingSoonScreen(app) {
    if (!state) {
      uiMode = 'start';
      renderStartScreen(app);
      return;
    }
    const avgScore = Math.min(9.8, Math.max(4.5, 4.2 + (state.quality / 100) * 5.4)).toFixed(1);
    const passRate = Math.min(100, Math.max(55, Math.round(45 + state.quality * 0.58)));

    app.innerHTML = `
      <div class="game-shell coming-soon-screen">
        <div class="cs-card">
          <div class="cs-kicker">HỌC KỲ 2 • NGÀY 31</div>
          <div class="cs-emblem" aria-hidden="true">
            <img src="icon.svg" alt="Một Ngày Làm Giáo Viên" width="76" height="76" style="display:block;border-radius:18px;" />
          </div>
          <div class="cs-badge">COMING SOON</div>
          <h2 class="cs-title">Hẹn gặp ở Học kỳ 2</h2>
          <p class="cs-desc">
            Chúc mừng <b>${getTeacherDisplayName()}</b> đã hoàn thành trọn vẹn <b>Học kỳ 1 (Ngày 1 – 30)</b> cùng lớp Toán 11A! Chặng đường từ Ngày 31 đang được hoàn thiện và sẽ sớm ra mắt ở bản cập nhật tới.
          </p>

          <div class="cs-metrics">
            <div class="em-box"><span>Điểm TB Toán</span><strong>${avgScore}/10</strong></div>
            <div class="em-box"><span>Tỉ lệ đạt</span><strong>${passRate}%</strong></div>
            <div class="em-box"><span>Chất lượng</span><strong>${state.quality}%</strong></div>
            <div class="em-box"><span>Uy tín</span><strong>${state.reputation}/100</strong></div>
            <div class="em-box"><span>Tiết kiệm</span><strong>${formatShortVND(state.money)}</strong></div>
            <div class="em-box"><span>Bài đã chấm</span><strong>${state.totalStats.gradedPapers} tờ</strong></div>
          </div>

          <div class="cs-code-box">
            <div class="cs-code-info">
              <small>Giữ lại mã hồ sơ để chờ cập nhật HK2</small>
              <strong>${state.saveCode || '-----'}</strong>
            </div>
            <button type="button" class="btn-copy-code" id="btn-cs-copy-code">Sao chép</button>
          </div>

          <div class="choice-list" style="width:100%">
            <button type="button" class="btn-primary-3d" id="btn-cs-ending">Xem Danh Hiệu Tổng Kết HK1 →</button>
            <button type="button" class="choice-btn-3d" id="btn-cs-home">
              <span class="cb-row">${ico('home', 16)} <b>Về màn hình chính</b></span>
            </button>
          </div>
        </div>
      </div>
    `;

    const csCopyBtn = $('#btn-cs-copy-code');
    if (csCopyBtn && state.saveCode) {
      csCopyBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        copyTextToClipboard(state.saveCode, () => {
          csCopyBtn.textContent = 'Đã chép';
          csCopyBtn.classList.add('copied');
        });
      });
    }

    $('#btn-cs-ending').addEventListener('click', () => {
      window.GameAudio && window.GameAudio.fanfare();
      triggerEnding();
    });

    $('#btn-cs-home').addEventListener('click', () => {
      window.GameAudio && window.GameAudio.tap();
      saveState();
      uiMode = 'start';
      renderApp();
    });
  }

  function renderEndingScreen(app) {
    const ending = window.GameData.ENDINGS.find((e) => e.id === state.ended) || window.GameData.ENDINGS[4];
    const avgScore = Math.min(9.8, Math.max(4.5, 4.2 + (state.quality / 100) * 5.4)).toFixed(1);
    const passRate = Math.min(100, Math.max(55, Math.round(45 + state.quality * 0.58)));

    app.innerHTML = `
      <div class="game-shell ending-screen">
        <div class="ending-card-3d">
          <div class="ending-ico-big">${ico(ending.icon || 'trophy', 44)}</div>
          <div class="ending-badge">${ending.badge}</div>
          <h2 class="ending-title">${ending.title}</h2>
          <p class="ending-desc">${ending.desc}</p>

          <div class="ending-metrics">
            <div class="em-box"><span>Điểm TB Toán</span><strong>${avgScore}/10</strong></div>
            <div class="em-box"><span>Tỉ lệ đạt</span><strong>${passRate}%</strong></div>
            <div class="em-box"><span>Chất lượng</span><strong>${state.quality}%</strong></div>
            <div class="em-box"><span>Uy tín</span><strong>${state.reputation}/100</strong></div>
            <div class="em-box"><span>Tiết kiệm</span><strong>${formatShortVND(state.money)}</strong></div>
            <div class="em-box"><span>Bài đã chấm</span><strong>${state.totalStats.gradedPapers} tờ</strong></div>
          </div>

          <div class="ending-footnote">
            Lớp <b>${state.classSize} HS</b> • ${state.shift === 'morning' ? 'Ca Sáng' : 'Ca Chiều'} •
            Dạy thêm: <b>${state.totalStats.tutorSessions} ca</b> •
            Chấm nhầm: <b>${state.totalStats.misgradedPapers}</b> •
            Cày đêm: <b>${state.totalStats.allNighters}</b>
          </div>

          <button type="button" class="btn-primary-3d" id="btn-play-again">Bắt Đầu Học Kỳ Mới</button>
        </div>
      </div>
    `;

    $('#btn-play-again').addEventListener('click', () => {
      window.GameAudio && window.GameAudio.tap();
      clearSave();
      state = null;
      uiMode = 'start';
      renderApp();
    });
  }

  // =========================================================================
  // SỰ KIỆN TƯƠNG TÁC
  // =========================================================================
  function bindHUDHandlers() {
    const shopBtn = $('#btn-open-shop');
    if (shopBtn) {
      shopBtn.addEventListener('click', () => {
        window.GameAudio.tap();
        shopOpen = true;
        renderApp();
      });
    }
    const menuBtn = $('#btn-open-menu');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        window.GameAudio.tap();
        menuOpen = true;
        renderApp();
      });
    }
  }

  function bindShopHandlers() {
    $('#btn-close-shop').addEventListener('click', () => {
      window.GameAudio.tap();
      shopOpen = false;
      renderApp();
    });
    $('#shop-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'shop-backdrop') {
        shopOpen = false;
        renderApp();
      }
    });
    document.querySelectorAll('[data-buy-cons]').forEach((btn) => {
      btn.addEventListener('click', () => buyConsumable(btn.dataset.buyCons));
    });
    document.querySelectorAll('[data-buy-upg]').forEach((btn) => {
      btn.addEventListener('click', () => buyUpgrade(btn.dataset.buyUpg));
    });
  }

  function bindMenuHandlers() {
    $('#btn-close-menu').addEventListener('click', () => {
      window.GameAudio.tap();
      menuOpen = false;
      renderApp();
    });
    $('#menu-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'menu-backdrop') {
        menuOpen = false;
        renderApp();
      }
    });
    const soundBtn = $('#btn-toggle-sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        window.GameAudio.toggleMute();
        renderApp();
      });
    }
    const copyMenuBtn = $('#btn-menu-copy-code');
    if (copyMenuBtn && state && state.saveCode) {
      copyMenuBtn.addEventListener('click', () => {
        window.GameAudio.tap();
        copyTextToClipboard(state.saveCode, () => {
          copyMenuBtn.textContent = 'Đã chép';
          copyMenuBtn.classList.add('copied');
        });
      });
    }
    const exitAdminMenuBtn = $('#btn-menu-exit-admin');
    if (exitAdminMenuBtn) {
      exitAdminMenuBtn.addEventListener('click', () => {
        window.GameAudio.tap();
        setAdminMode(false);
        renderApp();
      });
    }
    const fxMenuBtn = $('#btn-menu-fxlab');
    if (fxMenuBtn) {
      fxMenuBtn.addEventListener('click', () => {
        window.GameAudio.tap();
        saveState();
        menuOpen = false;
        fxLabReturnMode = 'playing';
        fxLabTab = 'opening';
        fxLabSelected = null;
        uiMode = 'fxlab';
        renderApp();
      });
    }
    const examMenuBtn = $('#btn-menu-exam-tester');
    if (examMenuBtn) {
      examMenuBtn.addEventListener('click', () => {
        window.GameAudio.tap();
        saveState();
        menuOpen = false;
        fxLabReturnMode = 'playing';
        fxLabTab = 'exams';
        fxLabSelected = null;
        fxLabScrollTop = 0;
        uiMode = 'fxlab';
        renderApp();
      });
    }
    $('#btn-menu-home').addEventListener('click', () => {
      window.GameAudio.tap();
      saveState();
      menuOpen = false;
      uiMode = 'start';
      renderApp();
    });
    $('#btn-menu-reset').addEventListener('click', () => {
      window.GameAudio.tap();
      clearSave();
      menuOpen = false;
      state = null;
      uiMode = 'start';
      renderApp();
    });
  }

  function bindActionZoneHandlers() {
    const outNext = $('#btn-outcome-next');
    if (outNext && pendingOutcome) {
      outNext.addEventListener('click', () => {
        window.GameAudio.tap();
        const cb = pendingOutcome.onNext;
        pendingOutcome = null;
        if (cb) cb();
      });
      return;
    }

    const finishBtn = $('#btn-finish-semester');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => triggerEnding());
    }

    const nextSemBtn = $('#btn-next-semester');
    if (nextSemBtn) {
      nextSemBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        advanceSlot();
      });
      return;
    }

    const openDutyPhoneBtn = $('#btn-open-exam-duty-phone');
    if (openDutyPhoneBtn) {
      openDutyPhoneBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        state.examDutyPhoneOpened = true;
        saveState();
        renderApp();
      });
      return;
    }

    const confirmDutyBtn = $('#btn-confirm-exam-duty');
    if (confirmDutyBtn) {
      confirmDutyBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        state.examDutyPhonePending = false;
        state.examDutyPhoneOpened = false;
        saveState();
        advanceSlot();
      });
      return;
    }

    document.querySelectorAll('[data-proctor-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        const evList = window.GameData.EXAM_PROCTOR_EVENTS || [];
        const stepIdx = Math.min(state.examProctorStep || 0, Math.max(0, evList.length - 1));
        const ev = evList[stepIdx];
        const choice = ev.choices[Number(btn.dataset.proctorChoice)];
        if (choice && choice.effect) applyDeltas(choice.effect);
        if (checkCriticalStates()) return;

        const isLast = stepIdx >= evList.length - 1;
        if (isLast) {
          applyDeltas({ money: 70000 });
          addSemesterExamBatch();
          window.GameAudio && window.GameAudio.coin();
          pendingOutcome = {
            title: `Hoàn thành ca coi thi HK${state.getSemester()} (+70k phụ cấp)`,
            icon: 'check',
            text: `${choice.result}\n\nĐã nhận xấp ${state.classSize} bài thi Học kỳ ${state.getSemester()} về bàn làm việc! Tranh thủ chấm ngay từ tối nay (Ngày ${state.day}) và nguyên Ngày ${state.day + 1}!`,
            onNext: () => advanceSlot()
          };
        } else {
          state.examProctorStep = stepIdx + 1;
          pendingOutcome = {
            title: ev.title,
            icon: 'calendar',
            text: choice.result,
            onNext: () => renderApp()
          };
        }
        saveState();
        renderApp();
      });
    });

    const egGradeBtn = $('#btn-eg-grade');
    if (egGradeBtn) {
      egGradeBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        launchGradingMinigame(getEveningEnergyCost(14), 8, () => {
          if (state.getSemesterExamRemaining() === 0) {
            renderApp();
          } else {
            advanceSlot();
          }
        }, 0, true);
      });
    }

    const egRestBtn = $('#btn-eg-rest');
    if (egRestBtn) {
      egRestBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.chill();
        applyDeltas({ energy: 25, morale: 12 });
        pendingOutcome = {
          title: 'Chợp mắt hồi sức giữa buổi chấm thi',
          icon: 'chill',
          text: 'Bạn ngả lưng nghỉ ngơi đôi chút để lấy lại tỉnh táo cho xấp bài thi Học kỳ (+25 Thể lực, +12 Tinh thần).',
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
    }

    const egFinishNow = $('#btn-eg-finish-now');
    if (egFinishNow) {
      egFinishNow.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        openSemesterSummary(false);
      });
      return;
    }

    document.querySelectorAll('[data-tet-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.tetAct;
        if (act === 'grade') {
          window.GameAudio && window.GameAudio.tap();
          launchGradingMinigame(8, 2, () => advanceSlot(), 10);
          return;
        }
        if (act === 'visit') {
          window.GameAudio && window.GameAudio.chill();
          if (state.money >= 30000) state.money -= 30000;
          applyDeltas({ morale: 12, reputation: 8 });
          pendingOutcome = {
            title: 'Du xuân chúc Tết Tổ Toán & học sinh cũ',
            icon: 'sparkle',
            text: 'Không khí đầu xuân rộn ràng tiếng cười, tình cảm thầy trò và đồng nghiệp thêm gắn bó (+12 Tinh thần, +8 Uy tín)!',
            onNext: () => advanceSlot()
          };
        } else {
          window.GameAudio && window.GameAudio.chill();
          applyDeltas({ energy: 25, morale: 18 });
          pendingOutcome = {
            title: 'Sum họp gia đình đón Tết ấm áp',
            icon: 'home',
            text: 'Nồi bánh chưng xanh thơm lừng và những ngày nghỉ trọn vẹn giúp bạn sạc đầy năng lượng cho chặng đường HK2 (+25 Thể lực, +18 Tinh thần)!',
            onNext: () => advanceSlot()
          };
        }
        saveState();
        renderApp();
      });
    });

    const startCampBtn = $('#btn-start-camp');
    if (startCampBtn) {
      startCampBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.schoolBell();
        launchCampMinigame(() => advanceSlot());
      });
      return;
    }

    const startLixiBtn = $('#btn-start-lixi');
    if (startLixiBtn) {
      startLixiBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.coin();
        launchLixiMinigame(() => advanceSlot());
      });
      return;
    }

    const prepHsgBtn = $('#btn-prep-hsg');
    if (prepHsgBtn) {
      prepHsgBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        const cost = (state.slot === 'evening1' || state.slot === 'evening2') ? getEveningEnergyCost(12) : 12;
        launchHSGPrepMinigame(cost, () => advanceSlot());
      });
    }

    const hsgReadyBtn = $('#btn-hsg-teach-ready');
    if (hsgReadyBtn) {
      hsgReadyBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.coin();
        const isPerfect = state.hsgPlan >= 2;
        const topicName = state.hsgTopicName || 'Chuyên đề HSG Toán';
        state.hsgPlan = 0;
        state.hsgTopicName = '';
        applyDeltas({
          energy: -14,
          money: isPerfect ? 95000 : 75000,
          quality: isPerfect ? 5 : 3,
          reputation: isPerfect ? 7 : 4,
          morale: 4
        });
        if (checkCriticalStates()) return;
        pendingOutcome = {
          title: 'Hoàn thành buổi Bồi dưỡng HSG Toán!',
          icon: 'trophy',
          sceneOverride: 'tutoring',
          text: `Đội tuyển HSG mê mẩn lời giải sắc sảo trong "${topicName}"! Bạn nhận phụ cấp +${isPerfect ? '95k' : '75k'}, +${isPerfect ? 5 : 3}% Chất lượng, +${isPerfect ? 7 : 4} Uy tín!`,
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
      return;
    }

    const hsgCramBtn = $('#btn-hsg-cram-prep');
    if (hsgCramBtn) {
      hsgCramBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.tap();
        launchHSGPrepMinigame(10, () => renderApp());
      });
      return;
    }

    const hsgImprovBtn = $('#btn-hsg-improv');
    if (hsgImprovBtn) {
      hsgImprovBtn.addEventListener('click', () => {
        window.GameAudio && window.GameAudio.miss();
        applyDeltas({ energy: -18, money: 35000, reputation: -4, morale: -4 });
        if (checkCriticalStates()) return;
        pendingOutcome = {
          title: 'Buổi Bồi dưỡng HSG hơi chệch nhịp',
          icon: 'warning',
          sceneOverride: 'tutoring',
          text: 'Chưa soạn trước Chuyên đề HSG khiến bài giảng thiếu chiều sâu Olympiad (+35k phụ cấp, -18 Thể lực, -4 Uy tín). Tuần tới nhớ soạn trước Chuyên đề nhé!',
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
      return;
    }

    const startRhythmBtn = $('#btn-start-rhythm');
    if (startRhythmBtn) {
      startRhythmBtn.addEventListener('click', () => {
        window.GameAudio.schoolBell();
        startTeachingMinigame();
      });
      return;
    }

    const openPhoneBtn = $('#btn-open-phone-notif');
    if (openPhoneBtn && activeEvent) {
      openPhoneBtn.addEventListener('click', () => {
        window.GameAudio.tap();
        activeEvent.phoneOpened = true;
        renderApp();
      });
      return;
    }

    document.querySelectorAll('[data-ev-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio.tap();
        const choice = activeEvent.choices[Number(btn.dataset.evChoice)];
        applyDeltas(choice.effect);
        if (choice.scheduleWeekendTask) {
          const exists = state.weekendTasks.some((t) => t.id === choice.scheduleWeekendTask.id);
          if (!exists) state.weekendTasks.push(choice.scheduleWeekendTask);
        }
        if (checkCriticalStates()) return;
        if (choice.triggerYardGame) {
          pendingOutcome = {
            title: activeEvent.title,
            icon: activeEvent.icon,
            text: choice.result,
            onNext: () => launchYardCleanupMinigame(() => startTeachingMinigame())
          };
          saveState();
          renderApp();
          return;
        }
        pendingOutcome = {
          title: activeEvent.title,
          icon: activeEvent.icon,
          cue: choice.outcomeCue || null,
          speaker: choice.outcomeSpeaker || null,
          dialogue: choice.outcomeDialogue || null,
          text: choice.result + '\n\nChuẩn bị vào 45 phút giảng Toán — chạm trực tiếp các bạn học sinh tại chỗ ngồi!',
          onNext: () => startTeachingMinigame()
        };
        saveState();
        renderApp();
      });
    });

    const hrStart = $('#btn-hr-start');
    if (hrStart && activeEvent) {
      hrStart.addEventListener('click', () => {
        window.GameAudio.tap();
        activeEvent.step = 'list';
        renderApp();
      });
      return;
    }

    document.querySelectorAll('[data-hr-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio.tap();
        const act = btn.dataset.hrAct;
        const cur = activeEvent.list[activeEvent.idx];
        if (act === 'parent') {
          applyDeltas({ reputation: 4, morale: -3 });
          activeEvent.log.push(`${cur.student}: Gọi phụ huynh`);
        } else if (act === 'copy') {
          applyDeltas({ quality: 3, reputation: 2 });
          if (!state.mondayPenaltyChecks.includes(cur.student)) {
            state.mondayPenaltyChecks.push(cur.student);
          }
          activeEvent.log.push(`${cur.student}: Chép phạt (Thu Thứ 2)`);
        } else if (act === 'duty') {
          applyDeltas({ reputation: 3, morale: 2 });
          activeEvent.log.push(`${cur.student}: Phạt trực nhật`);
        } else {
          applyDeltas({ morale: 4, reputation: 1 });
          activeEvent.log.push(`${cur.student}: Nhắc nhở riêng`);
        }
        if (checkCriticalStates()) return;

        activeEvent.idx++;
        if (activeEvent.idx >= activeEvent.list.length) {
          applyDeltas({ energy: -8 });
          if (checkCriticalStates()) return;
          const summary = activeEvent.log.join('\n• ');
          currentClassStep = null;
          activeEvent = null;
          pendingOutcome = {
            title: `Kết thúc Tiết Sinh Hoạt Lớp Thứ 6`,
            icon: 'check',
            text: `Đã xử lý xong toàn bộ danh sách tuần:\n• ${summary}${state.mondayPenaltyChecks.length ? '\n\n(Nhớ thu bài chép phạt vào đầu giờ Thứ 2 tuần sau!)' : ''}`,
            onNext: () => advanceSlot()
          };
        }
        saveState();
        renderApp();
      });
    });

    const collectPen = $('#btn-collect-pen');
    if (collectPen) {
      collectPen.addEventListener('click', () => {
        window.GameAudio.coin();
        const n = state.mondayPenaltyChecks.length;
        state.mondayPenaltyChecks = [];
        applyDeltas({ quality: Math.min(6, n * 2 + 1), reputation: 3, morale: 3 });
        currentClassStep = 'event';
        activeEvent = pickClassEvent();
        saveState();
        renderApp();
      });
      return;
    }

    const popQuiz = $('#btn-pop-quiz');
    if (popQuiz) {
      popQuiz.addEventListener('click', () => {
        window.GameAudio.tap();
        const cnt = state.classSize || 42;
        state.weeklyTestGivenWeek = state.getWeekNumber();
        addPaperBatch(cnt, `Kiểm tra Toán 15p Day ${state.day}`);
        applyDeltas({ quality: 4, reputation: 3 });
        activeEvent.closingMode = 'quiz';
        activeEvent.closingLine = 'Nào, cả lớp cất hết sách vở, lấy giấy đôi ra làm bài kiểm tra Toán 15 phút nhé! Nghiêm túc làm bài!';
        saveState();
        renderApp();
      });
    }
    const calmEnd = $('#btn-calm-end');
    if (calmEnd) {
      calmEnd.addEventListener('click', () => {
        window.GameAudio.tap();
        applyDeltas({ morale: 3 });
        activeEvent.closingMode = 'calm';
        activeEvent.closingLine = 'Các em ghi bài tập về nhà trong sách giáo khoa và ôn lại công thức trọng tâm cho tiết sau. Cả lớp nghỉ nhé!';
        saveState();
        renderApp();
      });
    }
    const postLeave = $('#btn-post-leave');
    if (postLeave) {
      postLeave.addEventListener('click', () => {
        window.GameAudio.tap();
        advanceSlot();
      });
    }

    const freeRest = $('#btn-free-rest');
    if (freeRest) {
      freeRest.addEventListener('click', () => {
        window.GameAudio.chill();
        const isMorning = state.slot === 'morning';
        applyDeltas(isMorning ? { energy: 25, morale: 10 } : { energy: 20, morale: 15 });
        pendingOutcome = {
          title: isMorning ? 'Giấc ngủ bù sảng khoái!' : 'Buổi chiều thư giãn nhẹ nhàng',
          icon: 'chill',
          text: isMorning
            ? 'Bạn ngủ thêm một giấc sâu trước khi lên lớp Ca Chiều. Năng lượng đã đầy trở lại!'
            : 'Một buổi chiều thảnh thơi sau giờ đứng lớp giúp bạn nạp lại pin cực nhanh.',
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
    }
    const freePrep = $('#btn-free-prep');
    if (freePrep) {
      freePrep.addEventListener('click', () => {
        window.GameAudio.tap();
        launchLessonPrepMinigame('ở nhà', 15, () => advanceSlot());
      });
    }
    const freeGrade = $('#btn-free-grade');
    if (freeGrade) {
      freeGrade.addEventListener('click', () => {
        window.GameAudio.tap();
        launchGradingMinigame(15, 10, () => advanceSlot());
      });
    }

    const noonNap = $('#btn-noon-nap');
    if (noonNap) {
      noonNap.addEventListener('click', () => {
        window.GameAudio.tap();
        applyDeltas({ energy: 20, morale: 10 });
        advanceSlot();
      });
    }
    const noonGrade = $('#btn-noon-grade');
    if (noonGrade) {
      noonGrade.addEventListener('click', () => {
        window.GameAudio.tap();
        launchGradingMinigame(10, 0, () => advanceSlot(), 10);
      });
    }
    const noonParent = $('#btn-noon-parent');
    if (noonParent) {
      noonParent.addEventListener('click', () => {
        window.GameAudio.tap();
        applyDeltas({ morale: -10, reputation: 5 });
        if (checkCriticalStates()) return;
        pendingOutcome = {
          title: 'Trả lời phụ huynh & ký sổ đầu bài',
          icon: 'chat',
          text: 'Giải đáp tận tình các tin nhắn phụ huynh và hoàn tất sổ sách. Hơi tốn tinh thần nhưng Uy tín tăng rõ rệt (+5 Uy tín)!',
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
    }
    const noonEquip = $('#btn-noon-equip');
    if (noonEquip) {
      noonEquip.addEventListener('click', () => {
        window.GameAudio.tap();
        launchEquipmentBookCutscene(() => advanceSlot());
      });
    }

    const eveTutor = $('#btn-eve-tutor');
    if (eveTutor) {
      eveTutor.addEventListener('click', () => {
        window.GameAudio.tap();
        launchTutoringMinigame(() => advanceSlot());
      });
    }
    const evePrep = $('#btn-eve-prep');
    if (evePrep) {
      evePrep.addEventListener('click', () => {
        window.GameAudio.tap();
        launchLessonPrepMinigame('buổi tối', getEveningEnergyCost(15), () => advanceSlot());
      });
    }
    const eveGrade = $('#btn-eve-grade');
    if (eveGrade) {
      eveGrade.addEventListener('click', () => {
        window.GameAudio.tap();
        launchGradingMinigame(getEveningEnergyCost(15), 10, () => advanceSlot());
      });
    }
    const eveSleep = $('#btn-eve-sleep');
    if (eveSleep) {
      eveSleep.addEventListener('click', () => {
        window.GameAudio.chill();
        applyDeltas({ energy: 30, morale: 15 });
        pendingOutcome = {
          title: 'Nghỉ ngơi & ngủ sớm dưỡng sức',
          icon: 'chill',
          text: 'Bạn gác lại mọi bộn bề, nghỉ ngơi trọn vẹn buổi tối (+30 Thể lực, +15 Tinh thần).',
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
    }

    const latePrep = $('#btn-late-prep');
    if (latePrep) {
      latePrep.addEventListener('click', () => {
        window.GameAudio.tap();
        state.buffs.sleepDeprivedTomorrow = true;
        state.totalStats.allNighters++;
        launchLessonPrepMinigame('cày đêm', 12, () => advanceSlot());
      });
    }
    const lateHsg = $('#btn-late-hsg');
    if (lateHsg) {
      lateHsg.addEventListener('click', () => {
        window.GameAudio.tap();
        state.buffs.sleepDeprivedTomorrow = true;
        state.totalStats.allNighters++;
        launchHSGPrepMinigame(10, () => advanceSlot());
      });
    }
    const lateGrade = $('#btn-late-grade');
    if (lateGrade) {
      lateGrade.addEventListener('click', () => {
        window.GameAudio.tap();
        state.buffs.sleepDeprivedTomorrow = true;
        state.totalStats.allNighters++;
        launchGradingMinigame(12, 8, () => advanceSlot());
      });
    }
    const lateSkip = $('#btn-late-skip');
    if (lateSkip) {
      lateSkip.addEventListener('click', () => {
        window.GameAudio.tap();
        advanceSlot();
      });
    }

    document.querySelectorAll('[data-wk-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.GameAudio.tap();
        const mode = btn.dataset.wkTask;
        const doneTask = state.weekendTasks.shift();
        if (mode === 'detail') {
          applyDeltas({ energy: -10, reputation: 9, morale: 4 });
        } else {
          applyDeltas({ energy: -5, reputation: 5 });
        }
        if (checkCriticalStates()) return;

        // Nếu đang ở Sáng T7 Tuần 1 hoặc Tuần 3 (không có họp Tổ), sau khi tiếp phụ huynh xong sẽ chuyển sang Chiều T7 Chill!
        const hasDeptMeeting = state.getWeekInSem() === 2 || state.getWeekInSem() === 4;
        if (state.slot === 'sat_morning' && !hasDeptMeeting && state.weekendTasks.length === 0) {
          state.satChillPending = true;
        }

        pendingOutcome = {
          title: doneTask ? `Đã hoàn thành: ${doneTask.title}` : 'Hoàn thành lịch hẹn cuối tuần',
          icon: 'check',
          text:
            mode === 'detail'
              ? 'Phụ huynh rất hài lòng trước bảng phân tích chi tiết bài Toán và phối hợp kèm con học ở nhà (+9 Uy tín, +4 Tinh thần)!'
              : 'Buổi trao đổi diễn ra nhanh gọn, gia đình yên tâm và tin tưởng bạn (+5 Uy tín).',
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
    });

    document.querySelectorAll('[data-sat-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hasDeptMeeting = state.getWeekInSem() === 2 || state.getWeekInSem() === 4;
        const isChill =
          (state.slot === 'sat_afternoon' && state.satChillPending) ||
          (state.slot === 'sat_morning' && !hasDeptMeeting);
        const ev = isChill ? window.GameData.SATURDAY_EVENTS.chillWeekend : window.GameData.SATURDAY_EVENTS.deptMeeting;
        const choice = ev.choices[Number(btn.dataset.satChoice)];

        if (choice.cost && state.money < choice.cost) {
          window.GameAudio.miss();
          spawnFloatingToast('Ngân sách không đủ cho lựa chọn này!');
          return;
        }
        if (choice.cost) state.money -= choice.cost;

        window.GameAudio.tap();
        if (choice.effect) applyDeltas(choice.effect);
        if (choice.buff) state.buffs.weekBuff = choice.buff;
        if (checkCriticalStates()) return;

        // Thứ 7 Tuần 4 (semDay === 27): Sau buổi Họp Tổ CM -> gửi Danh sách phân công Coi thi HK qua điện thoại!
        if (!isChill && state.slot === 'sat_morning' && state.getSemDay() === 27) {
          const rooms = ['Phòng thi 04', 'Phòng thi 08', 'Phòng thi 11', 'Phòng thi 15'];
          state.examDutyRoom = rooms[Math.floor(Math.random() * rooms.length)];
          state.examDutyRole = Math.random() < 0.5 ? 'Giám thị 1' : 'Giám thị 2';
          state.examDutyPhonePending = true;
          state.examDutyPhoneOpened = false;
          pendingOutcome = {
            title: `Kết thúc Họp Tổ CM cuối HK${state.getSemester()}`,
            icon: 'book',
            text: `${choice.result}\n\nTổ trưởng vừa thông báo sẽ gửi ngay Danh sách phân công Coi thi Học kỳ vào nhóm Zalo trên điện thoại!`,
            onNext: () => renderApp()
          };
          saveState();
          renderApp();
          return;
        }

        pendingOutcome = {
          title: ev.title,
          icon: ev.icon,
          text: choice.result,
          onNext: () => advanceSlot()
        };
        saveState();
        renderApp();
      });
    });

    const sunShop = $('#btn-sun-shop');
    if (sunShop) {
      sunShop.addEventListener('click', () => {
        window.GameAudio.tap();
        shopOpen = true;
        renderApp();
      });
    }
    const sunPrep = $('#btn-sun-prep');
    if (sunPrep) {
      sunPrep.addEventListener('click', () => {
        window.GameAudio.tap();
        if (state.getTotalPapers() > 0 && state.lessonPlan >= 1) {
          state.sundayActionUsed = true;
          launchGradingMinigame(10, 5, () => renderApp());
        } else {
          state.sundayActionUsed = true;
          launchLessonPrepMinigame('Chủ nhật', 10, () => renderApp());
        }
      });
    }
    const nextWeek = $('#btn-next-week');
    if (nextWeek) {
      nextWeek.addEventListener('click', () => {
        window.GameAudio.schoolBell();
        advanceSlot();
      });
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    setupAutoSaveListeners();
    renderApp();
  });
})();
