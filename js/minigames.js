// js/minigames.js - 5 Mini-game tương tác 3D (Lớp đa chế độ + Sự cố giữa tiết, Chấm bài Full-screen 3D 60s, Soạn GA Toán, Dạy thêm, Quét sân trường 3D)
window.GameMinigames = (function () {
  let activeCleanup = null;

  function ico(name, size = 18) {
    return window.GameIcons ? window.GameIcons.icon(name, size) : '';
  }

  function renderLatex(tex) {
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(tex, { throwOnError: false, displayMode: false });
      } catch (e) {}
    }
    return tex;
  }

  function cleanupActive() {
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }
  }

  // =========================================================================
  // MINI-GAME 1: TIẾT HỌC 45 PHÚT ĐA DẠNG (GIẢNG BÀI / HOẠT ĐỘNG NHÓM + SỰ CỐ GIỮA TIẾT!)
  // =========================================================================
  function startRhythm45(actionContainer, stageOverlay, options, onComplete) {
    cleanupActive();
    const {
      day = 1,
      classSize = 42,
      lessonPlan = 1,
      isExhausted = false,
      isSleepDeprived = false,
      hasSmartBoard = false,
      isInspect = false,
      pickMidclassIncident = null
    } = options;

    const deskCount = Math.max(20, Math.min(22, Math.floor(classSize / 2)));
    const fallbackDesks = window.GameScenes.computeClassroomLayout(classSize);
    const use3D = window.World3D && window.World3D.isAvailable();

    // Ngẫu nhiên chế độ tiết học: ~38% là Hoạt động Nhóm (từ Day 2 trở đi), còn lại là Giảng bài toàn lớp
    const isGroupMode = day >= 2 && !isInspect && Math.random() < 0.38;

    const speedPool = [
      { id: 'slow', label: 'Nhịp Chậm', spawnMs: 1120, lifeMs: 3150, maxConc: 3, burst: 0.05, cls: 'tier-1' },
      { id: 'normal', label: 'Bình thường', spawnMs: 780, lifeMs: 2550, maxConc: 4, burst: 0.22, cls: 'tier-2' },
      { id: 'fast', label: 'Nhịp Nhanh', spawnMs: 520, lifeMs: 2050, maxConc: 5, burst: 0.4, cls: 'tier-4' }
    ];
    const rSpd = Math.random();
    const speedProfile = rSpd < 0.32 ? speedPool[0] : rSpd < 0.68 ? speedPool[1] : speedPool[2];

    const ratioPool = [
      { id: 'sleepy', label: 'Lớp hay ngủ gật — Cần LA gọi dậy', weights: [0.16, 0.2, 0.64] },
      { id: 'eager', label: 'Lớp hăng hái — Tích cực KHEN', weights: [0.66, 0.2, 0.14] },
      { id: 'chatty', label: 'Lớp ồn ào — Nhắc trật tự liên tục', weights: [0.24, 0.6, 0.16] },
      { id: 'balanced', label: 'Tâm lý lớp cân bằng', weights: [0.36, 0.34, 0.3] }
    ];
    const ratioProfile = ratioPool[Math.floor(Math.random() * ratioPool.length)];

    const durationMs = lessonPlan === 2 ? 18500 : lessonPlan === 1 ? 17000 : 15000;
    let spawnIntervalMs = (isGroupMode ? speedProfile.spawnMs + 160 : speedProfile.spawnMs) + (lessonPlan === 2 ? 80 : lessonPlan === 0 ? -80 : 0);
    let bubbleLifeMs = (isGroupMode ? speedProfile.lifeMs + 350 : speedProfile.lifeMs) + (lessonPlan === 2 ? 300 : lessonPlan === 0 ? -280 : 0);
    if (isExhausted) bubbleLifeMs *= 0.86;
    if (isSleepDeprived) bubbleLifeMs *= 0.86;
    spawnIntervalMs = Math.max(400, spawnIntervalMs);
    bubbleLifeMs = Math.max(1550, bubbleLifeMs);

    // Quy ước: Đúng 50% xác suất nổ ra Sự cố giữa giờ (random KHÔNG trùng đến khi hết bộ!)
    const willHaveIncident = Math.random() < 0.5;
    const incidentTriggerPct = 0.45 + Math.random() * 0.15;
    let incidentTriggered = false;
    let paused = false;
    let pausedTotalMs = 0;
    let pauseStartAt = 0;
    let incidentBonus = { quality: 0, reputation: 0, morale: 0, note: '' };

    function renderDashboard() {
      actionContainer.innerHTML = `
        <div class="mg-wrap mg-rhythm-dash">
          <div class="mg-header">
            <div class="mg-title">
              ${ico(isGroupMode ? 'group' : 'bell', 17)}
              <span>${isGroupMode ? 'Tiết Hoạt Động Nhóm (4 Tổ)' : 'Giảng bài 45 phút'}</span>
              ${isInspect ? '<span class="tag-urgent">DỰ GIỜ</span>' : ''}
            </div>
            <div class="mg-timer-pill" id="mg-r-min">Phút 0/45</div>
          </div>
          <div class="mg-progress-track">
            <div class="mg-progress-fill" id="mg-r-bar" style="width:0%"></div>
          </div>
          <div class="rhythm-meta-line">
            <span class="rhythm-mood-txt">${isGroupMode ? 'Quản lý 4 Tổ thảo luận giải Toán trên lớp' : ratioProfile.label}</span>
            <span class="tier-badge ${speedProfile.cls}">${speedProfile.label}</span>
          </div>
          ${lessonPlan === 0 ? `<div class="mg-warn-strip">${ico('warning', 14)} Chưa soạn KHDH: mất gấp đôi Thể lực và không tăng Chất lượng!</div>` : ''}
          <div class="rhythm-kpi-row">
            <div class="rkpi-box"><span>Sĩ số lớp</span><strong>${classSize} HS</strong></div>
            <div class="rkpi-box"><span>Đã xử lý</span><strong id="mg-r-hits">${hits}</strong></div>
            <div class="rkpi-box"><span>Combo</span><strong id="mg-r-combo">x${combo}</strong></div>
          </div>
          <div class="rhythm-legend">
            ${isGroupMode ? `
              <span class="leg-pill leg-green">${ico('check', 13)} Giải xong → Chấm</span>
              <span class="leg-pill leg-yellow">${ico('math', 13)} Hỏi bài → Gợi ý</span>
              <span class="leg-pill leg-red">${ico('chat', 13)} Lạc đề → Nhắc</span>
            ` : `
              <span class="leg-pill leg-green">${ico('speak', 13)} Giơ tay → Khen</span>
              <span class="leg-pill leg-yellow">${ico('chat', 13)} Nói chuyện → Nhắc</span>
              <span class="leg-pill leg-red">${ico('sleep', 13)} Ngủ gật → La dậy</span>
            `}
          </div>
        </div>
      `;
    }

    let hits = 0;
    let misses = 0;
    let combo = 0;
    let maxCombo = 0;
    let totalSpawned = 0;
    const handledByType = { speak: 0, talk: 0, sleep: 0 };

    renderDashboard();
    stageOverlay.innerHTML = '';
    stageOverlay.classList.add('overlay-active');

    const activeBubbles = new Map();
    const startTime = performance.now();
    let lastSpawn = startTime - spawnIntervalMs * 0.6;
    let rafId = null;
    let finished = false;

    const normalTypes = [
      { type: 'speak', icon: 'speak', text: 'Phát biểu', burst: 'Khen +1', cls: 'desk-b-green' },
      { type: 'talk', icon: 'chat', text: 'Nói chuyện', burst: 'Nhắc trật tự', cls: 'desk-b-yellow' },
      { type: 'sleep', icon: 'sleep', text: 'Ngủ gật', burst: 'La gọi dậy!', cls: 'desk-b-red' }
    ];

    const groupTypes = [
      { type: 'speak', icon: 'check', text: 'Giải xong!', burst: 'Chấm nhóm +1', cls: 'desk-b-green' },
      { type: 'talk', icon: 'math', text: 'Cần gợi ý', burst: 'Hướng dẫn', cls: 'desk-b-yellow' },
      { type: 'sleep', icon: 'chat', text: 'Tán gẫu lạc đề', burst: 'Nhắc làm bài!', cls: 'desk-b-red' }
    ];

    function pickBubbleType() {
      if (isGroupMode) {
        const r = Math.random();
        return r < 0.38 ? groupTypes[0] : r < 0.72 ? groupTypes[1] : groupTypes[2];
      }
      let [wSpeak, wTalk, wSleep] = ratioProfile.weights;
      if (hasSmartBoard) {
        const saved = wSleep * 0.5;
        wSleep -= saved;
        wSpeak += saved;
      }
      const r = Math.random();
      if (r < wSpeak) return normalTypes[0];
      if (r < wSpeak + wTalk) return normalTypes[1];
      return normalTypes[2];
    }

    function getTargetPos(idKey, deskIdx, side) {
      if (isGroupMode) {
        if (use3D) return window.World3D.projectClassroomGroupPct(deskIdx);
        const pts = [{ xPct: 28, yPct: 36 }, { xPct: 72, yPct: 36 }, { xPct: 28, yPct: 68 }, { xPct: 72, yPct: 68 }];
        return pts[deskIdx % 4];
      }
      if (use3D) return window.World3D.projectStudentToScreenPct(deskIdx, side);
      const d = fallbackDesks[deskIdx] || fallbackDesks[0];
      const off = (side === 0 ? -2.8 : 2.8) * d.scale;
      return { xPct: Math.max(12, Math.min(88, d.xPct + off)), yPct: Math.max(16, Math.min(82, d.yPct - 2)) };
    }

    function spawnBurst(xPct, yPct, text, isGood) {
      const sp = document.createElement('div');
      sp.className = `desk-burst ${isGood ? 'burst-good' : 'burst-miss'}`;
      sp.style.left = `${xPct}%`;
      sp.style.top = `${yPct}%`;
      sp.textContent = text;
      stageOverlay.appendChild(sp);
      setTimeout(() => sp.remove(), 650);
    }

    function spawnOne(now) {
      const limit = isGroupMode ? 3 : speedProfile.maxConc;
      if (activeBubbles.size >= limit) return;

      let deskIdx, side, key, labelPrefix = '';
      if (isGroupMode) {
        const busyGroups = new Set(Array.from(activeBubbles.values()).map((b) => b.deskIdx));
        const free = [0, 1, 2, 3].filter((g) => !busyGroups.has(g));
        if (!free.length) return;
        deskIdx = free[Math.floor(Math.random() * free.length)];
        side = 0;
        key = `g-${deskIdx}`;
        labelPrefix = `Tổ ${deskIdx + 1}: `;
      } else {
        const busyDesks = new Set(Array.from(activeBubbles.values()).map((b) => b.deskIdx));
        const free = [];
        for (let i = 0; i < deskCount; i++) if (!busyDesks.has(i)) free.push(i);
        if (!free.length) return;
        deskIdx = free[Math.floor(Math.random() * free.length)];
        side = Math.random() < 0.5 ? 0 : 1;
        key = `${deskIdx}-${side}`;
      }

      const spec = pickBubbleType();
      const pos = getTargetPos(key, deskIdx, side);
      if (!isGroupMode && use3D) window.World3D.setStudentAction(deskIdx, side, spec.type);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `desk-pin-bubble ${spec.cls}`;
      btn.style.left = `${pos.xPct.toFixed(1)}%`;
      btn.style.top = `${pos.yPct.toFixed(1)}%`;
      btn.innerHTML = `
        <span class="dp-ico">${ico(spec.icon, 14)}</span>
        <span class="dp-txt">${labelPrefix}${spec.text}</span>
        <span class="dp-bar"><i></i></span>
      `;

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (finished || paused || !activeBubbles.has(key)) return;
        const b = activeBubbles.get(key);
        activeBubbles.delete(key);
        btn.remove();
        if (!isGroupMode && use3D) window.World3D.setStudentAction(deskIdx, side, 'idle');

        hits++;
        handledByType[spec.type]++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        const hEl = actionContainer.querySelector('#mg-r-hits');
        const cEl = actionContainer.querySelector('#mg-r-combo');
        if (hEl) hEl.textContent = String(hits);
        if (cEl) cEl.textContent = `x${combo}`;
        window.GameAudio && window.GameAudio.bubbleHit(combo);
        spawnBurst(b.xPct, b.yPct, spec.burst, true);
      });

      stageOverlay.appendChild(btn);
      activeBubbles.set(key, {
        deskIdx,
        side,
        el: btn,
        fillEl: btn.querySelector('.dp-bar i'),
        xPct: pos.xPct,
        yPct: pos.yPct,
        expiresAt: now + bubbleLifeMs,
        spec
      });
      totalSpawned++;
    }

    function openMidClassIncident(now) {
      paused = true;
      pauseStartAt = now;
      // Xóa tạm các bong bóng đang hiện để tập trung xử lý sự cố!
      for (const b of activeBubbles.values()) {
        b.el.remove();
        if (!isGroupMode && use3D) window.World3D.setStudentAction(b.deskIdx, b.side, 'idle');
      }
      activeBubbles.clear();
      stageOverlay.innerHTML = '';
      window.GameAudio && window.GameAudio.alert();

      const incList = window.GameData.MIDCLASS_INCIDENTS;
      const inc =
        typeof pickMidclassIncident === 'function'
          ? pickMidclassIncident()
          : incList[Math.floor(Math.random() * incList.length)];
      let incOverlayTimer = null;

      function stopIncOverlay() {
        if (incOverlayTimer) {
          clearInterval(incOverlayTimer);
          incOverlayTimer = null;
        }
        stageOverlay.innerHTML = '';
      }

      function startIncBubblesSync() {
        if (!use3D || !window.World3D.getActiveSceneBubblesPct) return;
        const sync = () => {
          const list = window.World3D.getActiveSceneBubblesPct();
          if (!list.length) return;
          stageOverlay.innerHTML = list.map((b) => `
            <div class="scene-mini-bubble arg-bubble" style="left:${b.xPct.toFixed(1)}%;top:${b.yPct.toFixed(1)}%">
              <span>"${b.text}"</span>
            </div>
          `).join('');
        };
        setTimeout(sync, 160);
        incOverlayTimer = setInterval(sync, 250);
      }

      function renderDisciplineChoices() {
        const customChoices = Array.isArray(inc.choices) && inc.choices.length > 0;
        const choiceButtonsHTML = customChoices
          ? inc.choices.map((c, idx) => `
              <button type="button" class="choice-btn-3d" data-inc-custom="${idx}">
                <span class="cb-row">${ico(idx === 0 ? 'check' : idx === 1 ? 'sparkle' : 'book', 14)} <b>${c.label}</b></span>
                <small>${c.desc || ''}</small>
              </button>
            `).join('')
          : `
              <button type="button" class="choice-btn-3d" data-inc="stand">
                <span class="cb-row">${ico('warning', 14)} <b>Phạt đứng cuối lớp 10 phút</b></span>
                <small>Học sinh ra góc cuối lớp đứng • +3 Chất lượng, +3 Uy tín, -2 Tinh thần</small>
              </button>
              <button type="button" class="choice-btn-3d" data-inc="sdb">
                <span class="cb-row">${ico('book', 14)} <b>Ghi thẳng tên vào Sổ Đầu Bài</b></span>
                <small>Lập lại kỷ luật nghiêm • +5 Uy tín, +2 Chất lượng, -4 Tinh thần</small>
              </button>
              <button type="button" class="choice-btn-3d" data-inc="board">
                <span class="cb-row">${ico('chalkboard', 14)} <b>Nhắc nhở & gọi lên bảng giải bài Toán</b></span>
                <small>Khéo léo sư phạm • +3 Tinh thần, +3 Chất lượng</small>
              </button>
            `;

        actionContainer.innerHTML = `
          <div class="mg-wrap incident-wrap">
            <div class="mg-header">
              <div class="mg-title">${ico('warning', 17)} <span>${inc.title}</span></div>
              <span class="tag-urgent">TẠM DỪNG</span>
            </div>
            <p class="panel-text">${inc.text}</p>
            <div class="choice-list">${choiceButtonsHTML}</div>
          </div>
        `;

        const finishIncident = (bonusObj) => {
          window.GameAudio && window.GameAudio.tap();
          stopIncOverlay();
          if (use3D) window.World3D.triggerCutscene('idle');
          incidentBonus = bonusObj;
          pausedTotalMs += performance.now() - pauseStartAt;
          paused = false;
          lastSpawn = performance.now();
          renderDashboard();
        };

        actionContainer.querySelectorAll('[data-inc-custom]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const c = inc.choices[Number(btn.dataset.incCustom)];
            if (c.standPunish && use3D) window.World3D.punishStudentToBack();
            finishIncident({
              quality: (c.effect && c.effect.quality) || 0,
              reputation: (c.effect && c.effect.reputation) || 0,
              morale: (c.effect && c.effect.morale) || 0,
              note: `\n${c.note || 'Đã xử lý xong sự cố giữa tiết!'}`
            });
          });
        });

        actionContainer.querySelectorAll('[data-inc]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const act = btn.dataset.inc;
            if (act === 'stand') {
              if (use3D) window.World3D.punishStudentToBack();
              finishIncident({ quality: 3, reputation: 3, morale: -2, note: '\nĐã phạt học sinh vi phạm đứng nghiêm ở góc cuối lớp!' });
            } else if (act === 'sdb') {
              finishIncident({ quality: 2, reputation: 5, morale: -4, note: '\nĐã ghi tên học sinh vi phạm vào Sổ Đầu Bài!' });
            } else {
              finishIncident({ quality: 3, reputation: 1, morale: 3, note: '\nĐã gọi học sinh vi phạm lên bảng làm bài, cả lớp lại tập trung!' });
            }
          });
        });
      }

      // Trường hợp 2 bước (TH2 điện thoại, TH4 chép bài, TH6 thư tay, TH10 chóng mặt, TH14 tai nghe): Hiện dấu ! trên HS ngẫu nhiên -> GV bấm để đi xuống!
      if (inc.inspectCue) {
        if (use3D) window.World3D.triggerCutscene(inc.inspectCue);

        const triggerWalkDown = () => {
          window.GameAudio && window.GameAudio.tap();
          stopIncOverlay();
          if (use3D && inc.catchCue) window.World3D.triggerCutscene(inc.catchCue);
          if (inc.hasBubbles) startIncBubblesSync();
          renderDisciplineChoices();
        };

        actionContainer.innerHTML = `
          <div class="mg-wrap incident-wrap">
            <div class="mg-header">
              <div class="mg-title">${ico('warning', 17)} <span>Phát hiện dấu hiệu bất thường!</span></div>
              <span class="tag-urgent">KIỂM TRA</span>
            </div>
            <p class="panel-text">${inc.suspectPrompt}</p>
            <button type="button" class="btn-primary-3d" id="btn-walk-inspect">Đi xuống bàn kiểm tra ngay →</button>
          </div>
        `;
        const fallbackBtn = actionContainer.querySelector('#btn-walk-inspect');
        if (fallbackBtn) fallbackBtn.addEventListener('click', triggerWalkDown);

        const syncSuspectPin = () => {
          if (!use3D || !window.World3D.projectSuspectPct) return;
          const pos = window.World3D.projectSuspectPct();
          let pin = stageOverlay.querySelector('#btn-inspect-suspect');
          if (!pin) {
            const bubbles = window.World3D.getActiveSceneBubblesPct ? window.World3D.getActiveSceneBubblesPct() : [];
            const bHtml = bubbles.map((b) => `
              <div class="scene-mini-bubble arg-bubble" style="left:${b.xPct.toFixed(1)}%;top:${Math.max(18, b.yPct - 12).toFixed(1)}%">
                <span>"${b.text}"</span>
              </div>
            `).join('');
            stageOverlay.innerHTML = `
              ${bHtml}
              <button type="button" class="suspect-alert-pin" id="btn-inspect-suspect" style="left:${pos.xPct.toFixed(1)}%;top:${pos.yPct.toFixed(1)}%">
                <span class="sap-mark">!</span>
                <span class="sap-lbl">Kiểm tra</span>
              </button>
            `;
            pin = stageOverlay.querySelector('#btn-inspect-suspect');
            if (pin) pin.addEventListener('click', triggerWalkDown);
          } else {
            pin.style.left = `${pos.xPct.toFixed(1)}%`;
            pin.style.top = `${pos.yPct.toFixed(1)}%`;
          }
        };
        setTimeout(syncSuspectPin, 120);
        incOverlayTimer = setInterval(syncSuspectPin, 220);
        return;
      }

      // Trường hợp trực tiếp (TH1 máy bay giấy, TH3 cãi nhau, TH5 bóng bay vào, TH7 đổ nước, TH8 chuông ĐT, TH9 mèo lạc, TH11 phấn gãy, TH12 đèn chớp, TH13 ngã ghế)
      if (use3D && inc.cue) window.World3D.triggerCutscene(inc.cue);
      if (inc.hasBubbles) startIncBubblesSync();
      renderDisciplineChoices();
    }

    function tick(now) {
      if (finished) return;
      if (!paused) {
        const elapsed = now - startTime - pausedTotalMs;
        const pct = Math.min(1, elapsed / durationMs);
        const minute = Math.min(45, Math.floor(pct * 45));
        const barEl = actionContainer.querySelector('#mg-r-bar');
        const minEl = actionContainer.querySelector('#mg-r-min');
        if (barEl) barEl.style.width = `${(pct * 100).toFixed(1)}%`;
        if (minEl) minEl.textContent = `Phút ${minute}/45`;

        if (willHaveIncident && !incidentTriggered && pct >= incidentTriggerPct) {
          incidentTriggered = true;
          openMidClassIncident(now);
          rafId = requestAnimationFrame(tick);
          return;
        }

        if (now - lastSpawn >= spawnIntervalMs && elapsed < durationMs - 850) {
          spawnOne(now);
          if (!isGroupMode && Math.random() < speedProfile.burst && activeBubbles.size < speedProfile.maxConc) {
            spawnOne(now);
          }
          lastSpawn = now;
        }

        for (const [key, b] of Array.from(activeBubbles.entries())) {
          const remain = b.expiresAt - now;
          if (remain <= 0) {
            activeBubbles.delete(key);
            b.el.remove();
            if (!isGroupMode && use3D) window.World3D.setStudentAction(b.deskIdx, b.side, 'idle');
            misses++;
            combo = 0;
            const cEl = actionContainer.querySelector('#mg-r-combo');
            if (cEl) cEl.textContent = 'x0';
            window.GameAudio && window.GameAudio.miss();
            spawnBurst(b.xPct, b.yPct, 'Bỏ lỡ', false);
          } else {
            if (use3D) {
              const p = getTargetPos(key, b.deskIdx, b.side);
              b.xPct = p.xPct;
              b.yPct = p.yPct;
              b.el.style.left = `${p.xPct.toFixed(1)}%`;
              b.el.style.top = `${p.yPct.toFixed(1)}%`;
            }
            if (b.fillEl) b.fillEl.style.width = `${Math.max(0, (remain / bubbleLifeMs) * 100).toFixed(0)}%`;
          }
        }

        if (elapsed >= durationMs) {
          finished = true;
          cleanupActive();
          window.GameAudio && window.GameAudio.schoolBell();
          const accuracy = totalSpawned > 0 ? Math.round((hits / Math.max(1, hits + misses)) * 100) : 100;
          onComplete({
            hits,
            misses,
            maxCombo,
            accuracy,
            handledByType,
            isGroupMode,
            ratioId: ratioProfile.id,
            incidentBonus
          });
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    activeCleanup = () => {
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (!isGroupMode && use3D) {
        for (const b of activeBubbles.values()) window.World3D.setStudentAction(b.deskIdx, b.side, 'idle');
      }
      stageOverlay.innerHTML = '';
      stageOverlay.classList.remove('overlay-active');
    };
  }

  // =========================================================================
  // MINI-GAME 2: CHẤM BÀI TRỰC TIẾP TRÊN MÔ HÌNH GIẤY 3D (CanvasTexture + Kéo vuốt trực tiếp mô hình 3D!)
  // =========================================================================
  function startSpeedGrading(stageOverlay, options, onComplete) {
    cleanupActive();
    const {
      backlogCount,
      hasRedPen = false,
      isExhausted = false,
      isSleepDeprived = false,
      quickCap = 0,
      templateIds = null,
      isSemesterExam = false,
      semester = 1,
      classQuality = 60
    } = options;

    const use3D = window.World3D && window.World3D.isAvailable();
    const isQuick = quickCap > 0;
    const targetLimit = isQuick ? Math.min(quickCap, backlogCount) : backlogCount;
    const activeTemplates =
      Array.isArray(templateIds) && templateIds.length >= 1
        ? templateIds
        : window.MathBank
        ? window.MathBank.pickExamTemplates(5)
        : [];
    let totalSec = hasRedPen ? 70 : 60;
    if (isExhausted) totalSec -= 5;
    if (isSleepDeprived) totalSec -= 5;
    totalSec = Math.max(45, totalSec);

    if (use3D && window.World3D.setGradingCamera) {
      window.World3D.setGradingCamera(true);
    }

    const bank = window.GameData.GRADING_BANK;
    const names = window.GameData.STUDENT_NAMES;

    let timeLeft = totalSec;
    let cardsHandled = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let currentCard = null;
    let locking = false;
    let finished = false;
    let timerId = null;

    stageOverlay.classList.add('overlay-active', 'overlay-grading-full');
    stageOverlay.innerHTML = `
      <div class="fs-grading-hud">
        <!-- Thanh thông số gọn nổi phía trên bàn 3D -->
        <div class="fs-top-bar">
          <div class="fs-top-left">
            <span class="fs-pill fs-pill-title">${ico('penRed', 14)} ${isSemesterExam ? `Chấm thi HK${semester} (TN 7đ + TL 3đ)` : isQuick ? `Chấm nhanh ${targetLimit} tờ` : 'Chấm bài trên bàn làm việc'}</span>
            <span class="fs-pill fs-pill-time" id="mg-g-time">${timeLeft}s</span>
          </div>
          <div class="fs-top-right">
            <span class="fs-pill fs-ok" id="mg-g-ok">Chuẩn: 0</span>
            <span class="fs-pill fs-bad" id="mg-g-bad">Nhầm: 0</span>
            <button type="button" class="fs-finish-btn" id="btn-g-done">Xong</button>
          </div>
        </div>

        <!-- Vùng cảm ứng trong suốt đặt trực tiếp lên mô hình tờ giấy 3D để kéo vuốt thật! -->
        <div class="fs-touch-3d-zone" id="mg-g-touchzone">
          ${use3D ? '' : `
            <div class="fs-paper-perspective">
              <div class="fs-exam-sheet" id="mg-g-fallback">
                <div class="fs-stu-name" id="mg-g-student"></div>
                <div class="fs-problem-text" id="mg-g-qbox"></div>
                <div class="paper-ans-line" id="mg-g-ans"></div>
              </div>
            </div>
          `}
          <div class="fs-graded-counter" id="mg-g-pilenum">Đã xếp: 0 tờ</div>
        </div>

        <!-- Thanh phản hồi + 2 nút ghi điểm mực đỏ nổi gọn dưới mép bàn 3D -->
        <div class="fs-bottom-dock">
          <div class="fs-fb-pill" id="mg-g-fb">${isSemesterExam ? 'Phần TN (7đ) đã có sẵn — Kiểm tra Tự luận (3đ) rồi vuốt hoặc bấm chấm!' : 'Vuốt trực tiếp trên tờ bài hoặc bấm Ghi 10đ / 0đ'}</div>
          <div class="grading-actions-2">
            <button type="button" class="g-btn g-wrong" id="btn-g-left">
              ${ico('cross', 17)}
              <span>${isSemesterExam ? 'Sai • +0đ TL' : 'Sai • Ghi 0đ'}</span>
            </button>
            <button type="button" class="g-btn g-right" id="btn-g-right">
              ${ico('check', 17)}
              <span>${isSemesterExam ? 'Đúng • +3đ TL' : 'Đúng • Ghi 10đ'}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const timeEl = stageOverlay.querySelector('#mg-g-time');
    const okEl = stageOverlay.querySelector('#mg-g-ok');
    const badEl = stageOverlay.querySelector('#mg-g-bad');
    const touchZone = stageOverlay.querySelector('#mg-g-touchzone');
    const fbEl = stageOverlay.querySelector('#mg-g-fb');
    const pileNumEl = stageOverlay.querySelector('#mg-g-pilenum');

    function generateCard() {
      const student = names[Math.floor(Math.random() * names.length)];
      const isRight = Math.random() < 0.5;
      const hasScratch = Math.random() < 0.34;

      let prefix = '';
      let qTex = '';
      let rightTex = '';
      let randomWrong = '';
      let qMetaLabel = '';

      if (window.MathBank && activeTemplates.length > 0) {
        const genQ = window.MathBank.generateStudentExamQuestion(activeTemplates, cardsHandled);
        prefix = genQ.prompt;
        qTex = genQ.q;
        rightTex = genQ.correct;
        randomWrong = genQ.wrong;
        qMetaLabel = `Câu ${genQ.questionIndex}/${genQ.totalQuestions} • Dạng #${genQ.templateId}`;
      } else {
        const item = bank[Math.floor(Math.random() * bank.length)];
        prefix = item.prefix;
        qTex = item.qTex;
        rightTex = item.rightTex;
        randomWrong = item.wrongTex[Math.floor(Math.random() * item.wrongTex.length)];
      }

      let scratchTex = null;
      let finalTex = rightTex;
      if (isRight) {
        if (hasScratch) scratchTex = randomWrong;
      } else {
        finalTex = randomWrong;
        if (hasScratch) scratchTex = rightTex;
      }

      // Điểm trắc nghiệm máy chấm sẵn (0..7.0, bước 0.25) cho đề thi Cuối kỳ
      let mcScore = null;
      let sbd = null;
      let examCode = null;
      if (isSemesterExam) {
        const baseSteps = Math.max(14, Math.min(28, Math.round(14 + (classQuality / 100) * 11 + (Math.random() * 6 - 3))));
        mcScore = Math.min(7, baseSteps * 0.25);
        sbd = String(1101 + (cardsHandled % 44));
        examCode = String(101 + (cardsHandled % 4));
      }

      currentCard = {
        student,
        sheetLabel: isSemesterExam
          ? `Tờ ${cardsHandled + 1}/${targetLimit} • TL ${qMetaLabel || '3,0đ'}`
          : `Tờ ${cardsHandled + 1}/${targetLimit}${qMetaLabel ? ' • ' + qMetaLabel : ''}`,
        prefix,
        qTex,
        scratchTex,
        finalTex,
        isSemesterExam,
        semester,
        mcScore,
        sbd,
        examCode,
        omrSeed: 13 + cardsHandled * 7,
        expected: isRight ? 'right' : 'left'
      };
      renderCard();
    }

    function renderCard() {
      if (!currentCard) return;
      if (use3D && window.World3D.updateActivePaper3D) {
        window.World3D.updateActivePaper3D(currentCard);
      } else {
        const sEl = stageOverlay.querySelector('#mg-g-student');
        const qEl = stageOverlay.querySelector('#mg-g-qbox');
        const aEl = stageOverlay.querySelector('#mg-g-ans');
        if (sEl) sEl.textContent = `${currentCard.student} (${currentCard.sheetLabel})`;
        if (qEl) qEl.innerHTML = `${currentCard.prefix} ${renderLatex(currentCard.qTex)}`;
        if (aEl) {
          aEl.innerHTML = currentCard.scratchTex
            ? `<span class="scratch-del">${renderLatex(currentCard.scratchTex)}</span> <span class="ans-final">${renderLatex(currentCard.finalTex)}</span>`
            : `<span class="ans-final">${renderLatex(currentCard.finalTex)}</span>`;
        }
      }
      locking = false;
    }

    function computeGradedTotal() {
      if (isQuick) return Math.min(targetLimit, Math.max(0, correctCount));
      return backlogCount > 0 ? Math.min(backlogCount, Math.max(0, correctCount)) : correctCount;
    }

    function submitDecision(decision) {
      if (finished || locking || !currentCard) return;
      locking = true;
      const is10 = decision === 'right';
      const essayPts = is10 ? 3 : 0;
      const totalPts = currentCard.isSemesterExam ? Number(currentCard.mcScore || 5.5) + essayPts : (is10 ? 10 : 0);
      const scoreText = currentCard.isSemesterExam ? `${totalPts.toFixed(2)}đ` : (is10 ? '10đ' : '0đ');
      const extraStamp = currentCard.isSemesterExam
        ? { essayScoreText: essayPts.toFixed(1), totalScoreText: `${totalPts.toFixed(2)}đ` }
        : null;
      const isAccurate = decision === currentCard.expected;

      // Bước 1: Cây bút đỏ 3D di chuyển lên ô ĐIỂM & viết mực đỏ trực tiếp vào texture tờ giấy 3D!
      if (use3D && window.World3D.stampScoreOnPaper3D) {
        window.World3D.setPaperDragOffset3D(0);
        window.World3D.stampScoreOnPaper3D(currentCard, scoreText, extraStamp);
      }

      cardsHandled++;
      if (isAccurate) {
        correctCount++;
        okEl.textContent = `Chuẩn: ${correctCount}`;
        fbEl.textContent = currentCard.isSemesterExam
          ? `Đã chấm TL ${essayPts}đ → Tổng ${totalPts.toFixed(2)}đ (TN ${Number(currentCard.mcScore).toFixed(2)}đ)!`
          : `Đã ghi ${scoreText} lên bài! Xếp sang chồng đã chấm.`;
        fbEl.className = 'fs-fb-pill fb-ok';
        window.GameAudio && window.GameAudio.penTick(true);
      } else {
        wrongCount++;
        badEl.textContent = `Nhầm: ${wrongCount}`;
        fbEl.textContent = `Chấm ${currentCard.isSemesterExam ? `TL ${essayPts}đ` : scoreText} sai đáp án Toán! (-2 Uy tín)`;
        fbEl.className = 'fs-fb-pill fb-err';
        window.GameAudio && window.GameAudio.alert();
      }
      pileNumEl.textContent = `Đã xếp: ${cardsHandled} tờ`;

      // Bước 2: Sau 230ms nhìn rõ điểm mực đỏ trên tờ 3D -> tờ giấy 3D bay qua chồng Đã Chấm bên phải!
      setTimeout(() => {
        if (finished) return;
        if (use3D && window.World3D.animatePaperToGradedPile) {
          window.World3D.animatePaperToGradedPile(is10);
        }

        setTimeout(() => {
          if (finished) return;
          if (cardsHandled >= targetLimit || (backlogCount > 0 && computeGradedTotal() >= backlogCount)) {
            finishGame();
            return;
          }
          generateCard();
        }, 240);
      }, 230);
    }

    // Kéo vuốt trực tiếp trên mô hình tờ giấy 3D!
    let dragging = false;
    let startX = 0;
    let currentDx = 0;

    touchZone.addEventListener('pointerdown', (e) => {
      if (finished || locking) return;
      dragging = true;
      startX = e.clientX;
      currentDx = 0;
      touchZone.setPointerCapture(e.pointerId);
    });

    touchZone.addEventListener('pointermove', (e) => {
      if (!dragging || finished || locking) return;
      currentDx = e.clientX - startX;
      if (use3D && window.World3D.setPaperDragOffset3D) {
        window.World3D.setPaperDragOffset3D(currentDx / 110);
      }
    });

    const endDrag = () => {
      if (!dragging || finished || locking) return;
      dragging = false;
      if (currentDx > 48) submitDecision('right');
      else if (currentDx < -48) submitDecision('left');
      else if (use3D && window.World3D.setPaperDragOffset3D) {
        window.World3D.setPaperDragOffset3D(0);
      }
    };

    touchZone.addEventListener('pointerup', endDrag);
    touchZone.addEventListener('pointercancel', endDrag);

    stageOverlay.querySelector('#btn-g-left').addEventListener('click', () => submitDecision('left'));
    stageOverlay.querySelector('#btn-g-right').addEventListener('click', () => submitDecision('right'));
    stageOverlay.querySelector('#btn-g-done').addEventListener('click', () => finishGame());

    function finishGame() {
      if (finished) return;
      finished = true;
      cleanupActive();
      onComplete({
        gradedCount: computeGradedTotal(),
        correctCount,
        wrongCount
      });
    }

    generateCard();
    timerId = setInterval(() => {
      timeLeft--;
      if (timeEl) timeEl.textContent = `${Math.max(0, timeLeft)}s`;
      if (timeLeft <= 0) finishGame();
    }, 1000);

    activeCleanup = () => {
      finished = true;
      if (timerId) clearInterval(timerId);
      if (use3D && window.World3D.setGradingCamera) {
        window.World3D.setPaperDragOffset3D(0);
        window.World3D.setGradingCamera(false);
      }
      stageOverlay.innerHTML = '';
      stageOverlay.classList.remove('overlay-active', 'overlay-grading-full');
    };
  }

  // =========================================================================
  // MINI-GAME 3: SOẠN GIÁO ÁN TOÁN PHONG PHÚ (Hỗ trợ iPad Pro +15% Độ khớp!)
  // =========================================================================
  function startLessonBuilder(container, options, onComplete) {
    cleanupActive();
    const { day = 1, isInspectTomorrow = false, isSleepDeprived = false, isExhausted = false, hasIpad = false } = options;
    const forecasts = window.GameData.CLASS_FORECASTS;
    const allCards = window.GameData.LESSON_CARDS;

    const normalTopics = forecasts.filter((f) => f.id !== 'inspect');
    const forecast = isInspectTomorrow
      ? forecasts.find((f) => f.id === 'inspect')
      : normalTopics[(day + Math.floor(Math.random() * normalTopics.length)) % normalTopics.length];

    const deckCards = forecast.deck.map((id) => allCards.find((c) => c.id === id)).filter(Boolean);

    let timeLeft = isSleepDeprived || isExhausted ? 24 : 30;
    const slots = [null, null, null];
    let hwMode = 'basic';
    const slotTitles = ["0–10' Mở bài", "10–30' Trọng tâm", "30–45' Củng cố"];
    let finished = false;
    let timerId = null;

    function calcFitScore() {
      let score = hasIpad ? 15 : 0;
      for (let i = 0; i < 3; i++) {
        if (!slots[i]) continue;
        const card = allCards.find((c) => c.id === slots[i]);
        if (slots[i] === forecast.best[i]) score += 28;
        else if (forecast.best.includes(slots[i])) score += 18;
        else if (card && card.phase === i) score += 12;
        else score += 5;
      }
      if (slots.filter(Boolean).length === 3 && hwMode === forecast.bestHw) {
        score += 16;
      }
      return Math.min(100, score);
    }

    function render() {
      const filledCount = slots.filter(Boolean).length;
      const fit = calcFitScore();
      const fitLabel = filledCount === 0 ? (hasIpad ? 'iPad +15%' : 'Đang soạn') : fit >= 78 ? 'Chuẩn chỉnh' : fit >= 48 ? 'Khá ổn' : 'Chưa khớp';

      container.innerHTML = `
        <div class="mg-wrap mg-lesson">
          <div class="mg-header">
            <div class="mg-title">${ico('lesson', 17)} <span>Soạn Kế Hoạch Dạy Học (KHDH)</span> ${hasIpad ? '<span class="tag-good">iPad +15%</span>' : ''}</div>
            <div class="mg-timer-pill" id="mg-l-time">${timeLeft}s</div>
          </div>

          <div class="lesson-topic-card">
            <div class="lt-top">
              <span class="lt-chapter">${forecast.chapter}</span>
              <span class="lt-fit ${fit >= 78 ? 'fit-high' : ''}">Độ khớp: ${fit}% (${fitLabel})</span>
            </div>
            <div class="lt-title">${forecast.topic}</div>
            <div class="lt-narrative">${forecast.narrative}</div>
          </div>

          <div class="lesson-slots">
            ${slots.map((cardId, i) => {
              const card = cardId ? allCards.find((c) => c.id === cardId) : null;
              return `
                <button type="button" class="lesson-slot ${card ? 'filled' : ''}" data-slot="${i}">
                  <span class="slot-time">${slotTitles[i]}</span>
                  <span class="slot-val">${card ? `${ico(card.icon, 14)} <span>${card.title}</span>` : '+ Chọn thẻ'}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="lesson-cards-grid">
            ${deckCards.map((c) => {
              const used = slots.includes(c.id);
              return `
                <button type="button" class="lesson-card-btn ${used ? 'used' : ''}" data-card="${c.id}" ${used ? 'disabled' : ''}>
                  <span class="lc-ico">${ico(c.icon, 20)}</span>
                  <span class="lc-text">
                    <strong>${c.title}</strong>
                    <small>${c.tag}</small>
                  </span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="lesson-footer-row">
            <div class="hw-toggle">
              <button type="button" class="hw-btn ${hwMode === 'basic' ? 'active' : ''}" data-hw="basic">BTVN Cơ bản</button>
              <button type="button" class="hw-btn ${hwMode === 'diff' ? 'active' : ''}" data-hw="diff">BTVN Phân hóa</button>
            </div>
            <button type="button" class="btn-primary btn-compact btn-lesson-done" id="btn-l-submit" ${filledCount < 3 ? 'disabled' : ''}>
              ${filledCount < 3 ? `Đủ 3 thẻ (${filledCount}/3)` : 'Chốt KHDH'}
            </button>
          </div>
        </div>
      `;

      container.querySelectorAll('.lesson-card-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (finished) return;
          const emptyIdx = slots.indexOf(null);
          if (emptyIdx === -1) return;
          slots[emptyIdx] = btn.dataset.card;
          window.GameAudio && window.GameAudio.tap();
          render();
        });
      });

      container.querySelectorAll('.lesson-slot').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (finished) return;
          const idx = Number(btn.dataset.slot);
          if (slots[idx]) {
            slots[idx] = null;
            window.GameAudio && window.GameAudio.tap();
            render();
          }
        });
      });

      container.querySelectorAll('.hw-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (finished) return;
          hwMode = btn.dataset.hw;
          window.GameAudio && window.GameAudio.tap();
          render();
        });
      });

      const submitBtn = container.querySelector('#btn-l-submit');
      if (submitBtn) submitBtn.addEventListener('click', () => evaluate());
    }

    function evaluate() {
      if (finished) return;
      finished = true;
      cleanupActive();
      const fit = calcFitScore();
      const level = fit >= 75 ? 2 : 1;
      if (level === 2) window.GameAudio && window.GameAudio.fanfare();
      else window.GameAudio && window.GameAudio.tap();
      onComplete({ level, fit, topic: forecast.topic, hwBonus: hwMode === forecast.bestHw && level === 2 });
    }

    render();
    timerId = setInterval(() => {
      timeLeft--;
      const tEl = container.querySelector('#mg-l-time');
      if (tEl) tEl.textContent = `${Math.max(0, timeLeft)}s`;
      if (timeLeft <= 0) evaluate();
    }, 1000);

    activeCleanup = () => {
      finished = true;
      if (timerId) clearInterval(timerId);
    };
  }

  // =========================================================================
  // =========================================================================
  // MINI-GAME 4: CA DẠY THÊM TỐI TỰ NHIÊN (18:00–21:00) — GIẢNG BÀI & PHÁT SINH 3 TÌNH HUỐNG
  // =========================================================================
  function startTutoringMinigame(container, options, onComplete) {
    cleanupActive();
    const allSc = (window.GameData && window.GameData.TUTORING_SCENARIOS) || [];
    const scenarios = (options && Array.isArray(options.scenarios) && options.scenarios.length)
      ? options.scenarios.slice(0, 3)
      : allSc.slice().sort(() => Math.random() - 0.5).slice(0, 3);

    // 4 chặng giảng bài tự nhiên từ 18:00 -> 21:00 (xen giữa 3 tình huống phát sinh, không đánh số 1/2/3!)
    const LECTURE_SEGMENTS = [
      {
        startMin: 18 * 60,
        endMin: 18 * 60 + 42,
        durationMs: 2500,
        note: 'Bạn đang viết công thức lên bảng trắng và giảng ví dụ mở đầu cho nhóm 5 học sinh...'
      },
      {
        startMin: 18 * 60 + 45,
        endMin: 19 * 60 + 38,
        durationMs: 2700,
        note: 'Cả nhóm đang chăm chú bấm Casio và làm bài tập vận dụng, bạn đi quanh bàn theo dõi...'
      },
      {
        startMin: 19 * 60 + 42,
        endMin: 20 * 60 + 34,
        durationMs: 2700,
        note: 'Bạn chữa tiếp dạng bài nâng cao trên bảng trắng và kiểm tra từng bạn ghi chép...'
      },
      {
        startMin: 20 * 60 + 38,
        endMin: 21 * 60,
        durationMs: 1650,
        note: 'Bạn chốt lại kiến thức trọng tâm buổi tối và dặn dò bài tập về nhà trước khi tan ca...'
      }
    ];

    let idx = 0;
    let comprehension = 15; // Mức hiểu bài & hài lòng của nhóm (0 -> 100%)
    let bonusPay = 0;
    let greatMoves = 0;
    let locked = false;
    let finished = false;
    let currentMin = 18 * 60;
    let pendingTimer = null;
    let lectureRaf = null;

    function fmtClock(totalMins) {
      const m = Math.round(totalMins);
      const hh = Math.floor(m / 60);
      const mm = m % 60;
      return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    }

    function clearTimers() {
      if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
      if (lectureRaf) { cancelAnimationFrame(lectureRaf); lectureRaf = null; }
    }

    function animateTutorStudent(stuIdx, animType) {
      if (window.World3D && window.World3D.isAvailable()) {
        for (let i = 0; i < 5; i++) {
          window.World3D.setStudentAction(i, 0, i === stuIdx ? animType : 'idle');
        }
      }
    }

    function renderLectureBeat(segIdx) {
      if (finished) return;
      clearTimers();
      const seg = LECTURE_SEGMENTS[Math.min(segIdx, LECTURE_SEGMENTS.length - 1)];
      currentMin = seg.startMin;
      const estPay = 45000 + bonusPay;

      // Trả camera 3D về toàn cảnh bàn học thêm, 5 HS ngồi nghe giảng chăm chú
      animateTutorStudent(-1, 'idle');
      if (window.World3D && window.World3D.isAvailable()) {
        window.World3D.triggerCutscene('idle');
      }

      const initPct = Math.round(((seg.startMin - 18 * 60) / 180) * 100);
      container.innerHTML = `
        <div class="mg-wrap mg-tutor">
          <div class="mg-header">
            <div class="mg-title">${ico('tutor', 17)} <span>Kèm cặp nhóm dạy thêm</span></div>
            <div class="tutor-hdr-right">
              <span class="tutor-clock-pill" id="mg-t-clock">${fmtClock(seg.startMin)}</span>
              <span class="tutor-pay-tag">${(estPay / 1000).toFixed(0)}k</span>
            </div>
          </div>

          <div class="tutor-mood-strip">
            <span class="tutor-live-tag"><i class="tutor-pulse-dot"></i> Đang giảng bài</span>
            <div class="tutor-meter"><i style="width:${Math.min(100, comprehension)}%"></i></div>
            <span>Hiểu bài: ${Math.min(100, comprehension)}%</span>
          </div>

          <div class="tutor-lecture-box">
            <div class="tutor-lecture-head">
              ${ico('chalkboard', 15)} <span>Nhịp giảng ca tối (18:00 – 21:00)</span>
            </div>
            <p class="tutor-lecture-note">${seg.note}</p>
            <div class="mg-progress-track">
              <div class="mg-progress-fill" id="mg-t-timebar" style="width:${initPct}%"></div>
            </div>
          </div>

          <div class="tutor-fb">Cả nhóm đang theo bài — chú ý quan sát nếu có tình huống phát sinh!</div>
        </div>
      `;

      const clockEl = container.querySelector('#mg-t-clock');
      const barEl = container.querySelector('#mg-t-timebar');
      const startedAt = performance.now();

      const tick = (now) => {
        if (finished) return;
        const p = Math.min(1, (now - startedAt) / seg.durationMs);
        currentMin = seg.startMin + (seg.endMin - seg.startMin) * p;
        const totalPct = Math.min(100, Math.round(((currentMin - 18 * 60) / 180) * 100));
        if (clockEl) clockEl.textContent = fmtClock(currentMin);
        if (barEl) barEl.style.width = totalPct + '%';

        if (p < 1) {
          lectureRaf = requestAnimationFrame(tick);
        } else {
          lectureRaf = null;
          if (idx < scenarios.length) {
            renderIncidentStep();
          } else {
            finishGame();
          }
        }
      };
      lectureRaf = requestAnimationFrame(tick);
    }

    function renderIncidentStep() {
      if (finished) return;
      if (idx >= scenarios.length) {
        renderLectureBeat(LECTURE_SEGMENTS.length - 1);
        return;
      }
      const sc = scenarios[idx];
      animateTutorStudent(sc.stuIdx, sc.anim);
      if (window.World3D && window.World3D.isAvailable()) {
        window.World3D.triggerCutscene(`tutor_focus_${sc.stuIdx}_${sc.anim || 'speak'}`);
      }
      window.GameAudio && window.GameAudio.tap();
      const estPay = 45000 + bonusPay;

      // Xáo trộn thứ tự phương án mỗi lượt để người chơi đọc & cân nhắc thật!
      const shuffledChoices = sc.choices
        .map((c, origIdx) => ({ ...c, origIdx }))
        .sort(() => Math.random() - 0.5);

      const pTxt = (s) => (window.GamePersonalize ? window.GamePersonalize(s) : s);
      container.innerHTML = `
        <div class="mg-wrap mg-tutor">
          <div class="mg-header">
            <div class="mg-title">${ico('tutor', 17)} <span>Kèm cặp nhóm dạy thêm</span></div>
            <div class="tutor-hdr-right">
              <span class="tutor-clock-pill">${fmtClock(currentMin)}</span>
              <span class="tutor-pay-tag">${(estPay / 1000).toFixed(0)}k</span>
            </div>
          </div>

          <div class="tutor-mood-strip">
            <span class="tutor-event-pill">${ico('warning', 12)} Phát sinh trong giờ</span>
            <div class="tutor-meter"><i style="width:${Math.min(100, comprehension)}%"></i></div>
            <span>Hiểu bài: ${Math.min(100, comprehension)}%</span>
          </div>

          <div class="tutor-ask-box">
            <div class="tutor-stu-name">${ico('chat', 14)} <span>${sc.student} • ${sc.tag}</span></div>
            <div class="tutor-q-text">${pTxt(sc.situation)}</div>
          </div>

          <div class="tutor-opts">
            ${shuffledChoices.map((c, ci) => `
              <button type="button" class="choice-btn-3d tutor-sit-btn" data-sopt="${ci}">
                <span>${pTxt(c.label)}</span>
              </button>
            `).join('')}
          </div>

          <div class="tutor-fb" id="mg-t-fb">Chọn cách xử lý sư phạm phù hợp nhất với nhóm nhỏ!</div>
        </div>
      `;

      const fbEl = container.querySelector('#mg-t-fb');
      container.querySelectorAll('.tutor-sit-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (finished || locked) return;
          locked = true;
          const chosen = shuffledChoices[Number(btn.dataset.sopt)];
          comprehension = Math.min(100, comprehension + chosen.gain);
          bonusPay += chosen.bonus;
          if (chosen.gain >= 22) {
            greatMoves++;
            btn.classList.add('opt-correct');
            fbEl.className = 'tutor-fb fb-ok';
            window.GameAudio && window.GameAudio.coin();
          } else if (chosen.gain >= 15) {
            fbEl.className = 'tutor-fb fb-ok';
            window.GameAudio && window.GameAudio.tap();
          } else {
            btn.classList.add('opt-wrong');
            fbEl.className = 'tutor-fb fb-err';
            window.GameAudio && window.GameAudio.miss();
          }
          fbEl.textContent = `${pTxt(chosen.fb)} (+${(chosen.bonus / 1000).toFixed(0)}k)`;
          animateTutorStudent(-1, 'idle');

          pendingTimer = setTimeout(() => {
            if (finished) return;
            locked = false;
            idx++;
            renderLectureBeat(idx);
          }, 1050);
        });
      });
    }

    function finishGame() {
      if (finished) return;
      finished = true;
      clearTimers();
      cleanupActive();
      const earnings = 45000 + bonusPay;
      const qualityBonus = comprehension >= 85 ? 3 : comprehension >= 65 ? 2 : 1;
      onComplete({
        comprehension: Math.min(100, comprehension),
        greatMoves,
        total: scenarios.length,
        earnings,
        qualityBonus
      });
    }

    // Bắt đầu ca học bằng nhịp giảng bài tự nhiên vài giây trước khi tình huống đầu tiên phát sinh!
    renderLectureBeat(0);
    activeCleanup = () => {
      finished = true;
      clearTimers();
      animateTutorStudent(-1, 'idle');
    };
  }

  // =========================================================================
  // MINI-GAME 5 (MỚI): TỔNG VỆ SINH SÂN TRƯỜNG 3D (QUÉT LÁ, NHỔ CỎ, DỌN RÁC)
  // =========================================================================
  function startYardCleanupMinigame(actionContainer, stageOverlay, onComplete) {
    cleanupActive();
    const use3D = window.World3D && window.World3D.isAvailable();
    const durationMs = 15000;
    const goalClean = 12;

    let cleaned = 0;
    let finished = false;
    let startTime = performance.now();
    let lastSpawn = startTime - 500;
    let rafId = null;
    const activeSpots = new Map();

    actionContainer.innerHTML = `
      <div class="mg-wrap mg-yard">
        <div class="mg-header">
          <div class="mg-title">${ico('broom', 17)} <span>Tổng vệ sinh sân trường</span></div>
          <div class="mg-timer-pill" id="mg-y-time">15s</div>
        </div>
        <div class="mg-progress-track">
          <div class="mg-progress-fill" id="mg-y-bar" style="width:0%"></div>
        </div>
        <p class="panel-text">Chạm trực tiếp vào <strong>đống lá rụng, cỏ dại, giấy vụn</strong> trên sân trường phía trên để điều phối học sinh dọn sạch!</p>
        <div class="rhythm-kpi-row">
          <div class="rkpi-box"><span>Mục tiêu</span><strong>${goalClean} điểm</strong></div>
          <div class="rkpi-box"><span>Đã dọn sạch</span><strong id="mg-y-cnt">0</strong></div>
          <div class="rkpi-box"><span>Tiến độ</span><strong id="mg-y-pct">0%</strong></div>
        </div>
      </div>
    `;

    stageOverlay.innerHTML = '';
    stageOverlay.classList.add('overlay-active');

    const tasks = [
      { text: 'Quét lá rụng', burst: 'Quét sạch!', icon: 'broom', cls: 'desk-b-yellow' },
      { text: 'Nhổ cỏ dại', burst: 'Nhổ xong!', icon: 'chill', cls: 'desk-b-green' },
      { text: 'Nhặt giấy vụn', burst: 'Bỏ thùng rác!', icon: 'paper', cls: 'desk-b-red' }
    ];

    function getPos(idx) {
      if (use3D) return window.World3D.projectYardSpotPct(idx);
      return { xPct: 20 + (idx % 3) * 30, yPct: 30 + Math.floor(idx / 3) * 24 };
    }

    function spawnSpot() {
      if (activeSpots.size >= 4) return;
      const free = [];
      for (let i = 0; i < 9; i++) if (!activeSpots.has(i)) free.push(i);
      if (!free.length) return;
      const idx = free[Math.floor(Math.random() * free.length)];
      const spec = tasks[Math.floor(Math.random() * tasks.length)];
      const pos = getPos(idx);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `desk-pin-bubble ${spec.cls}`;
      btn.style.left = `${pos.xPct.toFixed(1)}%`;
      btn.style.top = `${pos.yPct.toFixed(1)}%`;
      btn.innerHTML = `<span class="dp-ico">${ico(spec.icon, 14)}</span><span class="dp-txt">${spec.text}</span>`;

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (finished || !activeSpots.has(idx)) return;
        activeSpots.delete(idx);
        btn.remove();
        cleaned++;
        window.GameAudio && window.GameAudio.bubbleHit(cleaned);
        const sp = document.createElement('div');
        sp.className = 'desk-burst burst-good';
        sp.style.left = `${pos.xPct}%`;
        sp.style.top = `${pos.yPct}%`;
        sp.textContent = spec.burst;
        stageOverlay.appendChild(sp);
        setTimeout(() => sp.remove(), 550);

        const cEl = actionContainer.querySelector('#mg-y-cnt');
        const pEl = actionContainer.querySelector('#mg-y-pct');
        const bEl = actionContainer.querySelector('#mg-y-bar');
        const pct = Math.min(100, Math.round((cleaned / goalClean) * 100));
        if (cEl) cEl.textContent = String(cleaned);
        if (pEl) pEl.textContent = `${pct}%`;
        if (bEl) bEl.style.width = `${pct}%`;

        if (cleaned >= goalClean) finishGame();
      });

      stageOverlay.appendChild(btn);
      activeSpots.set(idx, btn);
    }

    function finishGame() {
      if (finished) return;
      finished = true;
      cleanupActive();
      window.GameAudio && window.GameAudio.fanfare();
      onComplete({ cleaned, goalClean });
    }

    function tick(now) {
      if (finished) return;
      const elapsed = now - startTime;
      const secLeft = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
      const tEl = actionContainer.querySelector('#mg-y-time');
      if (tEl) tEl.textContent = `${secLeft}s`;

      if (now - lastSpawn >= 680) {
        spawnSpot();
        lastSpawn = now;
      }
      if (elapsed >= durationMs) {
        finishGame();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    activeCleanup = () => {
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      stageOverlay.innerHTML = '';
      stageOverlay.classList.remove('overlay-active');
    };
  }

  // =========================================================================
  // HOẠT CẢNH LẬT SỔ & GHI BẢNG SỔ ĐỒ DÙNG DẠY HỌC (TẠI PHÒNG GIÁO VIÊN)
  // =========================================================================
  function startEquipmentBookCutscene(stageOverlay, actionContainer, options, onComplete) {
    cleanupActive();
    const { week = 1, day = 1 } = options;
    const equipments = [
      'Ê-ke bảng, Thước thẳng 1m',
      'Mô hình khối chóp, Máy chiếu',
      'Bộ bảng phụ nhóm, Phấn màu',
      'Compa bảng, Máy chiếu tương tác',
      'Bộ đề mẫu ôn thi, Thước parabol'
    ];
    const equipItem = equipments[(week - 1) % equipments.length];
    let signed = false;

    const prevRows = [];
    for (let w = 1; w < week; w++) {
      prevRows.push(`
        <tr class="eb-done-row">
          <td>T${w}</td>
          <td>Day ${(w - 1) * 7 + 3}</td>
          <td>${equipments[(w - 1) % equipments.length]}</td>
          <td>Tốt</td>
          <td class="eb-sig">Đã ký</td>
        </tr>
      `);
    }

    stageOverlay.classList.add('overlay-active', 'overlay-book-scene');
    stageOverlay.innerHTML = `
      <div class="eb-book-stage">
        <div class="eb-book" id="eb-book">
          <div class="eb-cover" id="eb-cover">
            <div class="eb-cover-title">SỔ THEO DÕI<br>ĐỒ DÙNG DẠY HỌC</div>
            <div class="eb-cover-sub">TỔ TOÁN • TRƯỜNG THPT<br>(Lưu tại Phòng Giáo Viên)</div>
          </div>
          <div class="eb-page">
            <div class="eb-page-head">NHẬT KÝ MƯỢN ĐỒ DÙNG — HỌC KỲ I</div>
            <table class="eb-table">
              <thead>
                <tr>
                  <th>Tuần</th>
                  <th>Ngày</th>
                  <th>Thiết bị / Đồ dùng</th>
                  <th>TT</th>
                  <th>Ký</th>
                </tr>
              </thead>
              <tbody>
                ${prevRows.join('')}
                <tr class="eb-active-row" id="eb-cur-row">
                  <td>T${week}</td>
                  <td id="eb-c-day">...</td>
                  <td id="eb-c-item">...</td>
                  <td id="eb-c-st">...</td>
                  <td id="eb-c-sig" class="eb-sig">...</td>
                </tr>
              </tbody>
            </table>
            <div class="eb-stamp" id="eb-stamp">HOÀN TẤT TUẦN ${week}</div>
          </div>
        </div>
      </div>
    `;

    actionContainer.innerHTML = `
      <div class="card-panel-3d">
        <div class="panel-head">
          <span class="panel-ico-3d">${ico('book', 19)}</span>
          <h3>Ghi Sổ đồ dùng Tuần ${week} (Phòng Giáo Viên)</h3>
        </div>
        <p class="panel-text">Bạn mở cuốn Sổ đồ dùng đặt trên bàn Phòng Giáo Viên. Hãy ghi đầy đủ cột thiết bị và ký xác nhận đúng hạn tuần này.</p>
        <button type="button" class="btn-primary-3d" id="btn-eb-write">Cầm bút ghi bảng & Ký sổ Tuần ${week}</button>
      </div>
    `;

    // Tự động lật bìa sổ mượt mà ngay khi mở!
    setTimeout(() => {
      const book = stageOverlay.querySelector('#eb-book');
      if (book) book.classList.add('opened');
      window.GameAudio && window.GameAudio.tap();
    }, 180);

    const writeBtn = actionContainer.querySelector('#btn-eb-write');
    writeBtn.addEventListener('click', () => {
      if (signed) return;
      signed = true;
      writeBtn.disabled = true;
      writeBtn.textContent = 'Đang ghi vào bảng sổ...';

      const steps = [
        { id: '#eb-c-day', val: `Day ${day}`, delay: 160 },
        { id: '#eb-c-item', val: equipItem, delay: 460 },
        { id: '#eb-c-st', val: 'Tốt', delay: 820 },
        { id: '#eb-c-sig', val: 'GV đã ký', delay: 1120 }
      ];

      steps.forEach((st) => {
        setTimeout(() => {
          const el = stageOverlay.querySelector(st.id);
          if (el) {
            el.textContent = st.val;
            el.classList.add('eb-ink-pop');
          }
          window.GameAudio && window.GameAudio.penTick(true);
        }, st.delay);
      });

      setTimeout(() => {
        const stamp = stageOverlay.querySelector('#eb-stamp');
        if (stamp) stamp.classList.add('show');
        window.GameAudio && window.GameAudio.coin();
        writeBtn.disabled = false;
        writeBtn.textContent = 'Đóng sổ & Tiếp tục';
        writeBtn.onclick = () => {
          cleanupActive();
          onComplete();
        };
      }, 1480);
    });

    activeCleanup = () => {
      stageOverlay.innerHTML = '';
      stageOverlay.classList.remove('overlay-active', 'overlay-book-scene');
    };
  }

  // =========================================================================
  // MINI-GAME 7 (HK2+): SOẠN CHUYÊN ĐỀ ĐỘI TUYỂN HSG TOÁN (3 TẦNG OLYMPIAD)
  // =========================================================================
  function startHSGPrepMinigame(container, onComplete) {
    cleanupActive();
    const topics = window.GameData.HSG_TOPICS || [];
    const topic = topics[Math.floor(Math.random() * topics.length)];
    const stages = [topic.lemma, topic.technique, topic.problem];
    let step = 0;
    let hits = 0;
    let locked = false;

    function renderStep() {
      if (step >= stages.length) {
        cleanupActive();
        onComplete({
          topic: topic.title,
          hits,
          total: stages.length,
          perfect: hits === stages.length
        });
        return;
      }
      const st = stages[step];
      const shuffled = st.opts.slice().sort(() => Math.random() - 0.5);
      container.innerHTML = `
        <div class="mg-wrap mg-hsg">
          <div class="mg-header">
            <div class="mg-title">${ico('trophy', 17)} <span>Soạn Chuyên đề HSG Toán</span></div>
            <span class="tutor-pay-tag">Tầng ${step + 1}/${stages.length}</span>
          </div>
          <div class="exam-step-pill"><strong>${topic.title}</strong></div>
          <p class="panel-text">${st.q}</p>
          <div class="choice-list">
            ${shuffled.map((o, i) => `
              <button type="button" class="choice-btn-3d hsg-opt-btn" data-hopt="${i}">
                <span>${o.text}</span>
              </button>
            `).join('')}
          </div>
          <div class="tutor-fb" id="mg-hsg-fb">Chọn đúng mảnh ghép tư duy nâng cao dành riêng cho Đội tuyển HSG!</div>
        </div>
      `;
      const fb = container.querySelector('#mg-hsg-fb');
      container.querySelectorAll('.hsg-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const pickOpt = shuffled[Number(btn.dataset.hopt)];
          if (pickOpt.ok) {
            hits++;
            btn.classList.add('opt-correct');
            fb.className = 'tutor-fb fb-ok';
            fb.textContent = 'Chuẩn xác! Mảnh ghép xứng tầm đội tuyển HSG cấp Tỉnh!';
            window.GameAudio && window.GameAudio.coin();
          } else {
            btn.classList.add('opt-wrong');
            fb.className = 'tutor-fb fb-err';
            fb.textContent = 'Hơi cơ bản quá so với trình độ Đội tuyển HSG, cần chọn chuyên đề sâu hơn!';
            window.GameAudio && window.GameAudio.miss();
          }
          setTimeout(() => {
            locked = false;
            step++;
            renderStep();
          }, 820);
        });
      });
    }

    renderStep();
    activeCleanup = () => {};
  }

  // =========================================================================
  // MINI-GAME 8 (NGÀY 42 KHAI XUÂN HK2): HÁI LỘC & PHÁT LÌ XÌ TOÁN HỌC
  // =========================================================================
  function startLixiMinigame(container, onComplete) {
    cleanupActive();
    const riddles = (window.GameData.LIXI_RIDDLES || []).slice();
    let idx = 0;
    let rightCount = 0;
    let spent = 0;
    let locked = false;

    function renderEnvelope() {
      if (idx >= riddles.length) {
        cleanupActive();
        onComplete({ rightCount, total: riddles.length, spent });
        return;
      }
      const cur = riddles[idx];
      container.innerHTML = `
        <div class="mg-wrap mg-lixi">
          <div class="mg-header">
            <div class="mg-title">${ico('sparkle', 17)} <span>Khai xuân — Lì xì Toán học (${idx + 1}/${riddles.length})</span></div>
            <span class="tutor-pay-tag">Đúng: ${rightCount}</span>
          </div>
          <div class="lixi-envelope-card">
            <div class="lixi-stu">${ico('chat', 14)} <strong>${cur.student}</strong> chúc Tết:</div>
            <div class="lixi-wish">"${cur.wish}"</div>
            <div class="lixi-q">${cur.question}</div>
          </div>
          <div class="choice-list">
            ${cur.opts.map((opt, oi) => `
              <button type="button" class="choice-btn-3d lixi-opt-btn" data-lopt="${oi}">
                <span><b>${['A', 'B', 'C'][oi]}.</b> ${opt}</span>
              </button>
            `).join('')}
          </div>
          <div class="tutor-fb" id="mg-lixi-fb">Giải nhanh câu đố đầu xuân để mở bao lì xì 10k tặng học sinh!</div>
        </div>
      `;
      const fb = container.querySelector('#mg-lixi-fb');
      container.querySelectorAll('.lixi-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const oi = Number(btn.dataset.lopt);
          if (oi === cur.ans) {
            rightCount++;
            spent += 10000;
            btn.classList.add('opt-correct');
            fb.className = 'tutor-fb fb-ok';
            fb.textContent = `Chuẩn lộc đầu năm! Phát bao lì xì 10k cho ${cur.student} — Cả lớp vỗ tay rần rần!`;
            window.GameAudio && window.GameAudio.coin();
          } else {
            btn.classList.add('opt-wrong');
            fb.className = 'tutor-fb fb-err';
            fb.textContent = `Chưa chuẩn rồi! Cả lớp bật cười vui vẻ, tặng ${cur.student} kẹo khai xuân!`;
            window.GameAudio && window.GameAudio.miss();
          }
          setTimeout(() => {
            locked = false;
            idx++;
            renderEnvelope();
          }, 900);
        });
      });
    }

    renderEnvelope();
    activeCleanup = () => {};
  }

  // =========================================================================
  // MINI-GAME 9 (NGÀY 52 HK2 - NÉ T7 N50): HỘI TRẠI THANH NIÊN 26/3
  // =========================================================================
  function startCampMinigame(container, onComplete) {
    cleanupActive();
    const rounds = (window.GameData.CAMP_ROUNDS || []).slice();
    let idx = 0;
    let totalScore = 0;
    let locked = false;

    function renderStation() {
      if (idx >= rounds.length) {
        cleanupActive();
        onComplete({ totalScore, maxScore: rounds.length * 25 });
        return;
      }
      const r = rounds[idx];
      const shuffled = r.choices.slice().sort(() => Math.random() - 0.5);
      container.innerHTML = `
        <div class="mg-wrap mg-camp">
          <div class="mg-header">
            <div class="mg-title">${ico('trophy', 17)} <span>Hội trại 26/3 (${idx + 1}/${rounds.length})</span></div>
            <span class="tutor-pay-tag">${totalScore} điểm</span>
          </div>
          <div class="exam-step-pill"><strong>${r.station}</strong></div>
          <p class="panel-text">${r.desc}</p>
          <div class="choice-list">
            ${shuffled.map((c, ci) => `
              <button type="button" class="choice-btn-3d camp-opt-btn" data-copt="${ci}">
                <span>${c.label}</span>
              </button>
            `).join('')}
          </div>
          <div class="tutor-fb" id="mg-camp-fb">Phối hợp cùng học sinh giành giải Nhất Hội trại toàn trường!</div>
        </div>
      `;
      const fb = container.querySelector('#mg-camp-fb');
      container.querySelectorAll('.camp-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const chosen = shuffled[Number(btn.dataset.copt)];
          totalScore += chosen.score;
          if (chosen.score >= 20) {
            btn.classList.add('opt-correct');
            fb.className = 'tutor-fb fb-ok';
            window.GameAudio && window.GameAudio.coin();
          } else if (chosen.score >= 12) {
            fb.className = 'tutor-fb fb-ok';
            window.GameAudio && window.GameAudio.tap();
          } else {
            btn.classList.add('opt-wrong');
            fb.className = 'tutor-fb fb-err';
            window.GameAudio && window.GameAudio.miss();
          }
          fb.textContent = `${chosen.fb} (+${chosen.score}đ trại)`;
          setTimeout(() => {
            locked = false;
            idx++;
            renderStation();
          }, 950);
        });
      });
    }

    renderStation();
    activeCleanup = () => {};
  }

  return {
    cleanupActive,
    startRhythm45,
    startSpeedGrading,
    startLessonBuilder,
    startTutoringMinigame,
    startYardCleanupMinigame,
    startEquipmentBookCutscene,
    startHSGPrepMinigame,
    startLixiMinigame,
    startCampMinigame
  };
})();
