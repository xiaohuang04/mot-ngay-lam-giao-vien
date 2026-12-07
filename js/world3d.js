// js/world3d.js - Engine 3D Three.js WebGL: Lớp 40-44 HS, Sân trường 3D, Phòng GV rộng có laptop/tán gẫu, Bàn chấm bài Full-screen 3D
window.World3D = (function () {
  let renderer = null;
  let scene = null;
  let camera = null;
  let rafId = null;
  let currentHost = null;
  let resizeObs = null;
  let currentSceneKey = '';
  let clockStart = performance.now();

  let classroomStudents = [];
  let staffColleagues = []; // { idx, worldHeadAnchor, role, ...char }
  let yardWorkers = [];     // { group, broom, baseX, baseZ, phase }
  let yardSpots = [];       // [{ x, y, z }]
  let punishedActor = null; // Học sinh bị phạt đứng cuối lớp!
  let ceilingFans = [];
  let steamParticles = [];
  let fxGroup = null;
  let fxAnimFn = null;
  let animatedActor = null;
  let principalActor = null;
  let vinylDisc = null;
  let plantGroup = null;
  let clouds = [];
  let ambientLightRef = null;
  let sunLightRef = null;

  // Bảng phấn xanh 3D, cửa sổ đóng/mở & đồ dùng trên bàn giáo viên
  let classroomBlackboardCanvas = null;
  let classroomBlackboardTex = null;
  let classroomWindows = [];
  let classroomProps = {};
  let activeSceneBubbles = []; // [{ worldPos: Vector3, text: string, color?: string }]
  let primarySpeakerAnchor = null; // Vector3 hoặc () => Vector3 cho bong bóng hội thoại bám ngay trên đầu người nói!
  let lastSuspectKey = '';

  // Bàn làm việc & chấm bài full-screen 3D (Tờ bài là MESH 3D có CanvasTexture thật!)
  let homeGradedCount = 0;
  let homeGradedGroup = null;
  let homeRedPenMesh = null;
  let activePaperMesh = null;
  let activePaperCanvas = null;
  let activePaperTex = null;
  let activePaperBaseY = 1.38;
  let activePaperDragX = 0;
  let penTargetPos = null;
  let penDipUntil = 0;
  let flyingPaper = null;
  let isGradingCam = false;
  let lastActiveCardData = null;
  let katexFontsReady = false;

  // Chủ động tải sẵn bộ font LaTeX thật của KaTeX (KaTeX_Main, KaTeX_Math, KaTeX_Size2) để vẽ lên giấy 3D sắc nét!
  function ensureKatexFontsLoaded() {
    if (katexFontsReady) return;
    katexFontsReady = true;
    try {
      if (window.katex && document.body && !document.getElementById('katex-font-preloader')) {
        const pre = document.createElement('div');
        pre.id = 'katex-font-preloader';
        pre.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none;font-size:32px;';
        pre.innerHTML = window.katex.renderToString('\\int_0^2 \\frac{\\log_2 x^2}{\\sqrt{81}}\\,dx = 3', { throwOnError: false });
        document.body.appendChild(pre);
      }
      if (document.fonts && document.fonts.load) {
        Promise.all([
          document.fonts.load('400 56px KaTeX_Main'),
          document.fonts.load('italic 400 56px KaTeX_Math'),
          document.fonts.load('400 64px KaTeX_Size2'),
          document.fonts.load('700 36px "Be Vietnam Pro"'),
          document.fonts.load('500 24px "Lexend"'),
          document.fonts.load('700 24px "JetBrains Mono"')
        ]).then(() => {
          if (lastActiveCardData && activePaperCanvas && activePaperTex) {
            updateActivePaper3D(lastActiveCardData);
          }
        }).catch(() => {});
      }
    } catch (_) {}
  }

  let baseCamPos = { x: 0, y: 3.95, z: 8.45 };
  let baseCamLook = { x: 0, y: 1.05, z: -1.45 };
  let targetCamPos = { ...baseCamPos };
  let targetCamLook = { ...baseCamLook };
  let activeCutscene = null;
  let powerOut = false;
  let camShake = 0;

  function isAvailable() {
    return typeof window.THREE !== 'undefined';
  }

  function makeMat(color, roughness = 0.65, metalness = 0.05, emissive = 0x000000, emissiveIntensity = 0) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
  }

  function disposeObject(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    });
  }

  function clearFx() {
    if (fxGroup && scene) {
      scene.remove(fxGroup);
      disposeObject(fxGroup);
      fxGroup = null;
    }
    fxAnimFn = null;
    if (animatedActor && animatedActor.group && scene) {
      scene.remove(animatedActor.group);
      disposeObject(animatedActor.group);
      animatedActor = null;
    }
    powerOut = false;
    camShake = 0;
    activeSceneBubbles = [];
    primarySpeakerAnchor = null;
    // Khôi phục trạng thái cửa sổ mở, cửa ra vào mở, máy chiếu cuộn lên, hộp phấn có phấn & điện thoại bình thường
    classroomWindows.forEach((w) => { w.rotation.y = 0.55; });
    if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = -1.35;
    if (classroomProps.projScreen) classroomProps.projScreen.visible = false;
    if (classroomProps.projBeam) classroomProps.projBeam.visible = false;
    if (classroomProps.projLed) {
      classroomProps.projLed.material.emissive.setHex(0x4cc990);
      classroomProps.projLed.material.color.setHex(0x4cc990);
    }
    if (classroomProps.chalkSticksGroup) classroomProps.chalkSticksGroup.visible = true;
    classroomStudents.forEach((s) => {
      s.animState = 'idle';
      if (s.group) {
        s.group.rotation.x = 0;
        s.group.rotation.z = 0;
        if (s.basePosY !== undefined) s.group.position.y = s.basePosY;
      }
    });
    ceilingFans.forEach((f) => { f.rotation.z = 0; });
    if (classroomProps.eraserCloth) classroomProps.eraserCloth.visible = true;
    if (classroomProps.deskPhoneScreen) {
      classroomProps.deskPhoneScreen.material.emissive.setHex(0x1b3347);
      classroomProps.deskPhoneScreen.material.emissiveIntensity = 0.25;
    }
    if (classroomBlackboardCanvas) drawBlackboard('default', 1);
  }

  function disposeCurrent() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    clearFx();
    if (scene) disposeObject(scene);
    classroomStudents = [];
    classroomWindows = [];
    classroomProps = {};
    classroomBlackboardCanvas = null;
    classroomBlackboardTex = null;
    activeSceneBubbles = [];
    staffColleagues = [];
    yardWorkers = [];
    yardSpots = [];
    punishedActor = null;
    ceilingFans = [];
    steamParticles = [];
    clouds = [];
    principalActor = null;
    vinylDisc = null;
    plantGroup = null;
    homeGradedGroup = null;
    homeRedPenMesh = null;
    activePaperMesh = null;
    activePaperCanvas = null;
    activePaperTex = null;
    activePaperDragX = 0;
    penTargetPos = null;
    flyingPaper = null;
    homeGradedCount = 0;
    activeCutscene = null;
  }

  function createCharacter3D(opts = {}) {
    const {
      shirtColor = 0xffffff,
      pantsColor = 0x263849,
      hairColor = 0x241e20,
      skinColor = 0xffd7b5,
      tieColor = 0x235c52,
      scale = 1,
      seated = false,
      hasGift = false,
      isAdult = false
    } = opts;

    const root = new THREE.Group();
    const skinMat = makeMat(skinColor, 0.55);
    const hairMat = makeMat(hairColor, 0.7);
    const shirtMat = makeMat(shirtColor, 0.6);
    const pantsMat = makeMat(pantsColor, 0.7);
    const darkMat = makeMat(0x1b1b1e, 0.4);

    const leftLeg = new THREE.Group();
    const rightLeg = new THREE.Group();
    if (!seated) {
      const legGeo = new THREE.BoxGeometry(0.16, 0.52, 0.16);
      const ll = new THREE.Mesh(legGeo, pantsMat);
      ll.position.y = -0.26;
      ll.castShadow = true;
      leftLeg.add(ll);
      leftLeg.position.set(-0.11, 0.52, 0);

      const rl = new THREE.Mesh(legGeo, pantsMat);
      rl.position.y = -0.26;
      rl.castShadow = true;
      rightLeg.add(rl);
      rightLeg.position.set(0.11, 0.52, 0);
      root.add(leftLeg, rightLeg);
    }

    const torsoH = isAdult ? 0.66 : 0.52;
    const torsoY = seated ? 0.28 : 0.52 + torsoH / 2;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(isAdult ? 0.48 : 0.42, torsoH, 0.24), shirtMat);
    torso.position.y = torsoY;
    torso.castShadow = true;
    root.add(torso);

    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.04), makeMat(tieColor, 0.5));
    tie.position.set(0, torsoY + 0.06, 0.125);
    root.add(tie);

    const armGeo = new THREE.BoxGeometry(0.11, 0.42, 0.11);
    const leftArm = new THREE.Group();
    leftArm.position.set(-(isAdult ? 0.29 : 0.26), torsoY + torsoH * 0.34, 0);
    const laMesh = new THREE.Mesh(armGeo, shirtMat);
    laMesh.position.y = -0.18;
    laMesh.castShadow = true;
    leftArm.add(laMesh);

    const rightArm = new THREE.Group();
    rightArm.position.set(isAdult ? 0.29 : 0.26, torsoY + torsoH * 0.34, 0);
    const raMesh = new THREE.Mesh(armGeo, shirtMat);
    raMesh.position.y = -0.18;
    raMesh.castShadow = true;
    rightArm.add(raMesh);
    root.add(leftArm, rightArm);

    const headGroup = new THREE.Group();
    const headR = isAdult ? 0.23 : 0.21;
    headGroup.position.set(0, torsoY + torsoH / 2 + headR * 0.92, 0);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headR, 14, 12), skinMat);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.07, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairTop.position.y = 0.02;
    headGroup.add(hairTop);

    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(headR * 1.9, headR * 1.15, headR * 0.75), hairMat);
    hairBack.position.set(0, -0.02, -headR * 0.55);
    headGroup.add(hairBack);

    const eyeGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const eyeL = new THREE.Mesh(eyeGeo, darkMat);
    eyeL.position.set(-0.075, 0.01, headR * 0.92);
    const eyeR = new THREE.Mesh(eyeGeo, darkMat);
    eyeR.position.set(0.075, 0.01, headR * 0.92);
    headGroup.add(eyeL, eyeR);

    root.add(headGroup);

    if (hasGift) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), makeMat(0xff844b, 0.45));
      box.position.set(0, torsoY - 0.04, 0.28);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.26), makeMat(0xffe680, 0.4));
      ribbon.position.copy(box.position);
      root.add(box, ribbon);
    }

    root.scale.setScalar(scale);
    return { group: root, head: headGroup, leftArm, rightArm, leftLeg, rightLeg, baseHeadY: headGroup.position.y };
  }

  // =========================================================================
  // 1. LỚP HỌC 3D (40-44 HS, 2 HS/BÀN, PHẠT ĐỨNG CUỐI LỚP)
  // =========================================================================
  function buildClassroom3D(state) {
    const classSize = state.classSize || 42;
    const deskCount = Math.max(20, Math.min(22, Math.floor(classSize / 2)));
    const isAfternoon = state.slot === 'afternoon';
    const isInspect = state.day === 10;
    const hasSmartBoard = state.upgrades && state.upgrades.smartBoard;

    scene.background = new THREE.Color(isAfternoon ? 0xfce7cf : 0xe9f3ec);
    ambientLightRef = new THREE.HemisphereLight(0xfffdf7, 0xc9b394, 0.85);
    scene.add(ambientLightRef);

    sunLightRef = new THREE.DirectionalLight(isAfternoon ? 0xffd09b : 0xfff8e6, 0.95);
    sunLightRef.position.set(-8, 11, 5);
    sunLightRef.castShadow = true;
    sunLightRef.shadow.mapSize.set(1024, 1024);
    sunLightRef.shadow.camera.left = -10;
    sunLightRef.shadow.camera.right = 10;
    sunLightRef.shadow.camera.top = 10;
    sunLightRef.shadow.camera.bottom = -10;
    scene.add(sunLightRef);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 18), makeMat(0xdecbb0, 0.85));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(14, 14, 0xc7b194, 0xd0bc9e);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.3), makeMat(0xf5efe3, 0.9));
    backWall.position.set(0, 3, -7.2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 18), makeMat(0xede4d3, 0.9));
    leftWall.position.set(-6.4, 3, 1);
    scene.add(leftWall);

    const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 8.65), makeMat(0xe5dbc8, 0.9));
    rightWallBack.position.set(6.4, 3, -2.875);
    const rightWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 6.15), makeMat(0xe5dbc8, 0.9));
    rightWallFront.position.set(6.4, 3, 6.125);
    const rightWallHeader = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.85, 1.66), makeMat(0xe5dbc8, 0.9));
    rightWallHeader.position.set(6.4, 4.575, 2.25);
    scene.add(rightWallBack, rightWallFront, rightWallHeader);

    // Hành lang sáng bên ngoài cửa lớp (để thấy Thầy Hiệu phó đi ngang qua ở TH4 & Lớp phó chạy sang lớp bên ở TH9!)
    const hallFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 18), makeMat(0xd4c3aa, 0.85));
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(8.1, 0.01, 1);
    scene.add(hallFloor);
    const hallRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 18), makeMat(0xcbbda8, 0.8));
    hallRail.position.set(9.65, 0.58, 1);
    scene.add(hallRail);
    const hallSky = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 6.5),
      new THREE.MeshBasicMaterial({ color: isAfternoon ? 0xffd2a6 : 0xbce3ff })
    );
    hallSky.rotation.y = -Math.PI / 2;
    hallSky.position.set(9.75, 3.2, 1);
    scene.add(hallSky);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(14, 18.6), makeMat(0xfbf8f1, 0.95));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 5.6, 0.4);
    scene.add(ceiling);

    // Tường trước lớp + BẢNG PHẤN XANH 3D TƯƠNG TÁC (xoay camera lại để xem GV/HS viết bảng, vẽ Parabol, lau bảng!)
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.3), makeMat(0xf4eee2, 0.9));
    frontWall.position.set(0, 3, 9.15);
    scene.add(frontWall);
    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.1, 0.08), makeMat(0xdacbb4, 0.85));
    frontTrim.position.set(0, 0.55, 8.98);
    scene.add(frontTrim);

    // Khẩu hiệu phía trên bảng phấn
    const bannerBg = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.42, 0.08), makeMat(0xb02e20, 0.55));
    bannerBg.position.set(0, 4.35, 8.98);
    const bannerTrim = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.26, 0.1), makeMat(0xffe073, 0.45));
    bannerTrim.position.set(0, 4.35, 8.96);
    scene.add(bannerBg, bannerTrim);

    // Khung bảng phấn gỗ + mặt bảng xanh CanvasTexture 1024x440 + khay đựng phấn
    const bbFrame = new THREE.Mesh(new THREE.BoxGeometry(5.85, 2.42, 0.14), makeMat(0x8c5d2f, 0.65));
    bbFrame.position.set(0, 2.75, 8.92);
    scene.add(bbFrame);

    classroomBlackboardCanvas = document.createElement('canvas');
    classroomBlackboardCanvas.width = 1024;
    classroomBlackboardCanvas.height = 440;
    classroomBlackboardTex = new THREE.CanvasTexture(classroomBlackboardCanvas);
    classroomBlackboardTex.generateMipmaps = false;
    classroomBlackboardTex.minFilter = THREE.LinearFilter;
    classroomBlackboardTex.magFilter = THREE.LinearFilter;
    drawBlackboard('default', 1);

    const bbFace = new THREE.Mesh(
      new THREE.PlaneGeometry(5.55, 2.16),
      new THREE.MeshBasicMaterial({ map: classroomBlackboardTex })
    );
    bbFace.position.set(0, 2.75, 8.83);
    bbFace.rotation.y = Math.PI; // Quay mặt bảng về phía học sinh (-Z)
    scene.add(bbFace);

    const chalkTray = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.09, 0.24), makeMat(0x7c5026, 0.65));
    chalkTray.position.set(0, 1.54, 8.8);
    scene.add(chalkTray);
    for (let ck = 0; ck < 4; ck++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 6), makeMat(ck === 3 ? 0xffe680 : 0xffffff, 0.9));
      st.rotation.z = Math.PI / 2;
      st.position.set(-1.1 + ck * 0.22, 1.6, 8.78);
      scene.add(st);
    }

    // MÁY CHIẾU TREO TRẦN NHÀ 3D + HỘP MÀN CHIẾU KÉO XUỐNG (HIỂN THỊ Ở MỌI NGÀY!)
    const projGroup = new THREE.Group();
    projGroup.position.set(0, 4.92, 3.05);
    const projRod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8), makeMat(0x6d7c86, 0.45, 0.4));
    projRod.position.y = 0.36;
    const projMount = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), makeMat(0x56646e, 0.5));
    projMount.position.y = 0.68;
    const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.62), makeMat(0xf4f6f8, 0.35, 0.15));
    const projVent = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.1, 0.34), makeMat(0xcbd3da, 0.6));
    const projLensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), makeMat(0x232d36, 0.3, 0.4));
    projLensRing.rotation.x = Math.PI / 2;
    projLensRing.position.set(0.14, -0.01, 0.32);
    const projGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.09, 14), makeMat(0x52a8ff, 0.15, 0.2, 0x3b8eff, 0.45));
    projGlass.rotation.x = Math.PI / 2;
    projGlass.position.set(0.14, -0.01, 0.33);
    const projLed = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), makeMat(0x4cc990, 0.2, 0, 0x4cc990, 0.9));
    projLed.position.set(-0.26, -0.05, 0.32);
    projGroup.add(projRod, projMount, projBody, projVent, projLensRing, projGlass, projLed);
    scene.add(projGroup);
    classroomProps.projGroup = projGroup;
    classroomProps.projLed = projLed;

    // Tia sáng mờ từ máy chiếu hướng về màn chiếu (bật lên ở TH18!)
    const projBeam = new THREE.Mesh(
      new THREE.ConeGeometry(2.3, 5.4, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x6cb8ff, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })
    );
    projBeam.position.set(0.05, 3.85, 5.95);
    projBeam.rotation.x = -Math.PI / 2 + 0.36;
    projBeam.visible = false;
    scene.add(projBeam);
    classroomProps.projBeam = projBeam;

    // Hộp màn chiếu gắn phía trên bảng phấn & tấm màn chiếu kéo xuống (768x440)
    const projBox = new THREE.Mesh(new THREE.BoxGeometry(4.95, 0.18, 0.2), makeMat(0xeef2f5, 0.45));
    projBox.position.set(0, 4.02, 8.74);
    scene.add(projBox);
    const projScreenCanvas = document.createElement('canvas');
    projScreenCanvas.width = 768;
    projScreenCanvas.height = 440;
    const projScreenTex = new THREE.CanvasTexture(projScreenCanvas);
    projScreenTex.generateMipmaps = false;
    projScreenTex.minFilter = THREE.LinearFilter;
    projScreenTex.magFilter = THREE.LinearFilter;
    const projScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.75, 2.25),
      new THREE.MeshBasicMaterial({ map: projScreenTex })
    );
    projScreen.position.set(0, 2.82, 8.73);
    projScreen.rotation.y = Math.PI;
    projScreen.visible = false;
    scene.add(projScreen);
    classroomProps.projScreen = projScreen;
    classroomProps.projScreenCanvas = projScreenCanvas;
    classroomProps.projScreenTex = projScreenTex;

    // 3 Cửa sổ bên trái CÓ CÁNH CỬA XOAY ĐÓNG/MỞ (dùng cho TH6: Mưa rào đóng cửa sổ!)
    const skyColor = isAfternoon ? 0xffc794 : 0xa6dcff;
    for (let i = 0; i < 3; i++) {
      const wz = -4.2 + i * 3.6;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.3, 2.2), makeMat(0x9e7348, 0.7));
      frame.position.set(-6.22, 3.0, wz);
      scene.add(frame);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.95, 1.85), makeMat(skyColor, 0.2, 0, skyColor, 0.35));
      pane.position.set(-6.2, 3.0, wz);
      scene.add(pane);

      // Cánh cửa kính có bản lề để đóng kín khi trời mưa
      const sashPivot = new THREE.Group();
      sashPivot.position.set(-6.02, 3.0, wz - 0.9);
      const sashFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.92, 1.82), makeMat(0x8e633a, 0.65));
      sashFrame.position.set(0, 0, 0.91);
      const sashGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.66, 1.56), makeMat(0xdaf1ff, 0.2));
      sashGlass.material.transparent = true;
      sashGlass.material.opacity = 0.45;
      sashGlass.position.set(0, 0, 0.91);
      sashPivot.add(sashFrame, sashGlass);
      sashPivot.rotation.y = 0.55; // Mặc định mở hé đón gió
      scene.add(sashPivot);
      classroomWindows.push(sashPivot);
    }

    // Khung cửa ra vào hành lang 3 mặt đầy đủ + cánh cửa gỗ có ô kính mở gọn ra ngoài hành lang!
    const jambMat = makeMat(0x8c5d2f, 0.7);
    const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 1.76), jambMat);
    doorFrameTop.position.set(6.4, 3.16, 2.25);
    const doorFrameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.15, 0.12), jambMat);
    doorFrameLeft.position.set(6.4, 1.575, 1.45);
    const doorFrameRight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.15, 0.12), jambMat);
    doorFrameRight.position.set(6.4, 1.575, 3.05);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(6.52, 1.54, 1.51);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.04, 1.48), makeMat(0xa57242, 0.65));
    doorLeaf.position.set(0, 0, 0.74);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.88, 0.96), makeMat(0xd4ecff, 0.2));
    doorGlass.material.transparent = true;
    doorGlass.material.opacity = 0.55;
    doorGlass.position.set(0, 0.62, 0.74);
    const doorPanelLow = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.05, 1.06), makeMat(0x8f5f34, 0.72));
    doorPanelLow.position.set(0, -0.68, 0.74);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.14), makeMat(0xffd45e, 0.3, 0.45));
    doorHandle.position.set(0, -0.04, 1.32);
    doorPivot.add(doorLeaf, doorGlass, doorPanelLow, doorHandle);
    doorPivot.rotation.y = -1.35; // Mở gọn hẳn ra phía hành lang, không chắn lối đi!
    scene.add(doorFrameTop, doorFrameLeft, doorFrameRight, doorPivot);
    classroomProps.doorPivot = doorPivot;

    // Bàn góc cuối lớp (để đặt khay trà sữa ở TH5 PA1!)
    const backCornerTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.76, 0.75), makeMat(0xb98552, 0.68));
    backCornerTable.position.set(-4.35, 0.38, -6.25);
    scene.add(backCornerTable);
    classroomProps.backCornerTable = backCornerTable;

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.65, 0.14), makeMat(0x9e7348, 0.7));
    boardFrame.position.set(-2.2, 3.1, -6.98);
    scene.add(boardFrame);
    const boardInner = new THREE.Mesh(new THREE.BoxGeometry(3.15, 1.4, 0.16), makeMat(0x235c52, 0.75));
    boardInner.position.set(-2.2, 3.1, -6.96);
    scene.add(boardInner);
    [[-3.0, 0xfffdf7], [-2.1, 0xffe680], [-1.3, 0x8ce0b8]].forEach(([px, col]) => {
      const note = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.72, 0.18), makeMat(col, 0.6));
      note.position.set(px, 3.1, -6.94);
      scene.add(note);
    });

    const signBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 0.14), makeMat(0x1b4941, 0.5));
    signBox.position.set(1.8, 3.65, -6.98);
    scene.add(signBox);
    const signAccent = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.16), makeMat(0xffe680, 0.4));
    signAccent.position.set(1.8, 3.65, -6.96);
    scene.add(signAccent);

    [-2.4, 2.4].forEach((fx) => {
      const fanGroup = new THREE.Group();
      fanGroup.position.set(fx, 5.0, -1.2);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), makeMat(0x5a7068));
      rod.position.y = 0.3;
      fanGroup.add(rod);
      fanGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), makeMat(0x356d62)));
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 0.2), makeMat(0xd9e8e2));
        const holder = new THREE.Group();
        holder.rotation.y = (b * Math.PI * 2) / 3;
        blade.position.x = 0.65;
        holder.add(blade);
        fanGroup.add(holder);
      }
      scene.add(fanGroup);
      ceilingFans.push(fanGroup);
    });

    if (isInspect) {
      const bghDesk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.85), makeMat(0x8c5d2f, 0.65));
      bghDesk.position.set(2.3, 0.425, -5.85);
      bghDesk.castShadow = true;
      scene.add(bghDesk);
      [1.2, 2.3, 3.4].forEach((ix, k) => {
        const insp = createCharacter3D({
          shirtColor: k === 1 ? 0x1b4941 : 0x3b6e8c,
          hairColor: 0x2a2426,
          tieColor: 0xffc947,
          seated: true,
          isAdult: true,
          scale: 0.95
        });
        insp.group.position.set(ix, 0.72, -6.32);
        scene.add(insp.group);
      });
    }

    const colsX = [-2.75, -1.05, 1.05, 2.75];
    const totalRows = Math.ceil(deskCount / 4);
    const woodTopMat = makeMat(0xe2b782, 0.6);
    const woodFrontMat = makeMat(0xb6814c, 0.7);
    const legMat = makeMat(0x5e4532, 0.7);
    const bookMat = makeMat(0xfffdf7, 0.8);
    const hairPalette = [0x1f1b1e, 0x3b2c25, 0x262630, 0x4b3528, 0x2a2124];
    const tiePalette = [0x235c52, 0xe76f51, 0x3b6e8c, 0x38946e];

    let deskIdx = 0;
    for (let r = 0; r < totalRows; r++) {
      const z = 1.9 - r * 1.24;
      const remaining = deskCount - deskIdx;
      const rowCount = r === totalRows - 1 && deskCount % 4 !== 0 ? deskCount % 4 : Math.min(4, remaining);

      for (let c = 0; c < rowCount; c++) {
        const colPosIdx = rowCount < 4 ? (c === 0 ? 1 : 2) : c;
        const x = colsX[colPosIdx];

        const deskGroup = new THREE.Group();
        deskGroup.position.set(x, 0, z);

        const top = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.58), woodTopMat);
        top.position.y = 0.78;
        top.castShadow = true;
        top.receiveShadow = true;
        deskGroup.add(top);

        const front = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.34, 0.06), woodFrontMat);
        front.position.set(0, 0.58, 0.24);
        front.castShadow = true;
        deskGroup.add(front);

        [-0.56, 0.56].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 0.48), legMat);
          leg.position.set(lx, 0.38, 0);
          deskGroup.add(leg);
        });

        [-0.31, 0.31].forEach((bx) => {
          const nb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.025, 0.26), bookMat);
          nb.position.set(bx, 0.83, -0.02);
          deskGroup.add(nb);
        });

        [-0.32, 0.32].forEach((sx, sideIdx) => {
          const stu = createCharacter3D({
            shirtColor: 0xffffff,
            hairColor: hairPalette[(deskIdx * 3 + sideIdx * 2) % hairPalette.length],
            tieColor: tiePalette[deskIdx % tiePalette.length],
            seated: true,
            scale: 0.84
          });
          stu.group.position.set(sx, 0.52, -0.4);
          deskGroup.add(stu.group);

          classroomStudents.push({
            deskIdx,
            side: sideIdx,
            deskX: x,
            deskZ: z,
            sideOffset: sx,
            rowIdx: r,
            basePosY: 0.52,
            worldHeadAnchor: new THREE.Vector3(x + sx, 1.52, z - 0.4),
            ...stu,
            animState: 'idle'
          });
        });

        scene.add(deskGroup);
        deskIdx++;
      }
    }

    // Tiền cảnh: BÀN GIÁO VIÊN ĐẦY ĐỦ (Mặt bàn, chân bàn, Laptop GV, Khăn lau bảng, Hộp phấn, Cặp GV, Điện thoại GV!)
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.18, 1.45), makeMat(0xc99359, 0.55));
    deskTop.position.set(0, 1.56, 6.95);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    scene.add(deskTop);
    const deskModesty = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.38, 0.12), makeMat(0xa8743e, 0.68));
    deskModesty.position.set(0, 0.78, 6.28);
    scene.add(deskModesty);
    [-2.7, 2.7].forEach((lx) => {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.48, 1.3), makeMat(0x9b6835, 0.68));
      sidePanel.position.set(lx, 0.74, 6.95);
      scene.add(sidePanel);
    });

    // 1. Cặp giáo viên da nâu bên mép trái bàn (dùng cho TH9 PA2 rút hộp phấn dự phòng!)
    const teacherBag = new THREE.Group();
    const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.24), makeMat(0x6e4425, 0.62));
    const bagFlap = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.16, 0.26), makeMat(0x5a361c, 0.65));
    bagFlap.position.set(0, 0.14, 0);
    const bagClasp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.28), makeMat(0xffd45e, 0.35, 0.4));
    bagClasp.position.set(0, 0.06, 0);
    teacherBag.add(bagBody, bagFlap, bagClasp);
    teacherBag.position.set(-2.42, 1.86, 7.06);
    teacherBag.rotation.y = 0.22;
    scene.add(teacherBag);
    classroomProps.teacherBag = teacherBag;

    // 2. Sổ Giáo án Toán
    const planCol = state.lessonPlan === 2 ? 0x4cc990 : state.lessonPlan === 1 ? 0xffc947 : 0xf06449;
    const planBook = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.54), makeMat(0xfffdf7, 0.7));
    planBook.position.set(-1.62, 1.68, 6.9);
    planBook.rotation.y = 0.1;
    scene.add(planBook);
    const planSpine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.54), makeMat(planCol, 0.4));
    planSpine.position.set(-1.92, 1.68, 6.93);
    planSpine.rotation.y = 0.1;
    scene.add(planSpine);

    // 3. Laptop Giáo Viên 3D (mở màn hình hướng về phía GV!)
    const laptop = new THREE.Group();
    const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.035, 0.52), makeMat(0x3a4652, 0.35, 0.35));
    const lapKeys = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.32), makeMat(0x20272e, 0.5));
    lapKeys.position.set(0, 0.005, -0.02);
    const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.5, 0.035), makeMat(0x2c3640, 0.35, 0.35));
    lapLid.position.set(0, 0.25, -0.25);
    lapLid.rotation.x = 0.18;
    const lapScreen = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.04), makeMat(0x2a665a, 0.25, 0, 0x4cc990, 0.28));
    lapScreen.position.set(0, 0.25, -0.242);
    lapScreen.rotation.x = 0.18;
    laptop.add(lapBase, lapKeys, lapLid, lapScreen);
    laptop.position.set(-0.78, 1.67, 6.82);
    laptop.rotation.y = 0.16;
    scene.add(laptop);
    classroomProps.laptop = laptop;

    // 4. Điện thoại GV (nằm giữa bàn — rung & nhảy thông báo Zalo ở TH13!)
    const deskPhone = new THREE.Group();
    const phBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.44), makeMat(0x1f2833, 0.3));
    const phScrMat = makeMat(0x1b3347, 0.15, 0, 0x1b3347, 0.25);
    const phScreen = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.034, 0.38), phScrMat);
    deskPhone.add(phBody, phScreen);
    deskPhone.position.set(0.06, 1.67, 6.86);
    deskPhone.rotation.y = -0.1;
    scene.add(deskPhone);
    classroomProps.deskPhone = deskPhone;
    classroomProps.deskPhoneScreen = phScreen;

    // 5. Thước ê-ke & Bút đỏ
    const ruler = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.035, 3), makeMat(0xffd45e, 0.45));
    ruler.position.set(0.46, 1.67, 6.95);
    scene.add(ruler);
    const redPen = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 8), makeMat(0xf05d43, 0.35));
    redPen.rotation.z = Math.PI / 2;
    redPen.rotation.y = -0.35;
    redPen.position.set(0.62, 1.67, 6.66);
    scene.add(redPen);

    // 6. Khăn lau bảng 3D (gấp gọn màu xanh lam nhạt + bông lau gỗ!)
    const eraserCloth = new THREE.Group();
    const clothFold1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.3), makeMat(0x63b3ed, 0.88));
    const clothFold2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.26), makeMat(0x90cdf4, 0.88));
    clothFold2.position.set(0.02, 0.042, 0.01);
    clothFold2.rotation.y = 0.08;
    const woodDuster = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.11), makeMat(0x8c5d2f, 0.65));
    woodDuster.position.set(0, 0.08, -0.18);
    eraserCloth.add(clothFold1, clothFold2, woodDuster);
    eraserCloth.position.set(1.06, 1.68, 6.84);
    eraserCloth.rotation.y = -0.12;
    scene.add(eraserCloth);
    classroomProps.eraserCloth = eraserCloth;

    // 7. Hộp phấn trắng 3D (có nhóm các viên phấn trắng bên trong — ẩn đi khi vào TH9 hết phấn!)
    const chalkBox = new THREE.Group();
    const cbOuter = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.26), makeMat(0x235c52, 0.52));
    const cbLabel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.27), makeMat(0xfffdf7, 0.7));
    chalkBox.add(cbOuter, cbLabel);
    const chalkSticksGroup = new THREE.Group();
    for (let cs = 0; cs < 5; cs++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.16, 7), makeMat(cs === 4 ? 0xffe680 : 0xffffff, 0.85));
      stick.position.set(-0.11 + cs * 0.055, 0.09, (cs % 2 === 0 ? 0.03 : -0.03));
      stick.rotation.z = (cs - 2) * 0.08;
      chalkSticksGroup.add(stick);
    }
    chalkBox.add(chalkSticksGroup);
    chalkBox.position.set(1.64, 1.73, 6.82);
    chalkBox.rotation.y = 0.08;
    scene.add(chalkBox);
    classroomProps.chalkBox = chalkBox;
    classroomProps.chalkSticksGroup = chalkSticksGroup;

    if (hasSmartBoard) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.24), makeMat(0x1b4941, 0.35));
      spk.position.set(2.22, 1.8, 6.82);
      scene.add(spk);
    }

    baseCamPos = { x: 0, y: 3.95, z: 8.45 };
    baseCamLook = { x: 0, y: 1.05, z: -1.45 };
    targetCamPos = { ...baseCamPos };
    targetCamLook = { ...baseCamLook };
  }

  // Vẽ nội dung sống động lên BẢNG PHẤN XANH 3D (giải Toán, vẽ Parabol mưa, bảng ướt lau khô!)
  function drawBlackboard(mode, progress) {
    if (!classroomBlackboardCanvas || !classroomBlackboardTex) return;
    const ctx = classroomBlackboardCanvas.getContext('2d');
    const W = classroomBlackboardCanvas.width;
    const H = classroomBlackboardCanvas.height;
    const p = Math.max(0, Math.min(1, progress == null ? 1 : progress));

    // Nền bảng xanh chống lóa trường học + bụi phấn nhẹ
    ctx.fillStyle = '#1B4B3E';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 40; gy < H; gy += 48) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Tiêu đề góc trên bảng
    ctx.fillStyle = 'rgba(255, 253, 240, 0.9)';
    ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TOÁN 11A', 38, 46);
    ctx.fillStyle = '#FFE380';
    ctx.font = '600 22px "Lexend", sans-serif';
    ctx.fillText('Chương: Hàm số — Đạo hàm & Ứng dụng', 210, 46);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(34, 62); ctx.lineTo(W - 34, 62); ctx.stroke();

    if (mode === 'default') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 32px "KaTeX_Main", Georgia, serif';
      ctx.fillText('1. Định nghĩa đạo hàm & Quy tắc tính', 56, 140);
      ctx.fillStyle = 'rgba(255,230,128,0.9)';
      ctx.font = 'italic 400 38px "KaTeX_Math", Georgia, serif';
      ctx.fillText("y = f(x)  ⇒  y' = f'(x)", 92, 215);
    } else if (mode === 'student_math') {
      const lines = [
        { txt: 'Bài mẫu: Khảo sát cực trị hàm số  y = x³ − 3x + 1', col: '#FFE380', y: 122, f: '700 28px "Be Vietnam Pro", sans-serif' },
        { txt: '• Tập xác định:   D = ℝ', col: '#FFFFFF', y: 182, f: '400 32px "KaTeX_Main", Georgia, serif' },
        { txt: "• Đạo hàm:   y' = 3x² − 3", col: '#FFFFFF', y: 242, f: '400 34px "KaTeX_Main", Georgia, serif' },
        { txt: "• Cho y' = 0  ⇔  x = 1  hoặc  x = −1", col: '#A8F0D1', y: 302, f: '400 34px "KaTeX_Main", Georgia, serif' },
        { txt: '⇒ Cực đại tại x = −1 (y = 3), cực tiểu tại x = 1 (y = −1).', col: '#FFE380', y: 368, f: '600 26px "Lexend", sans-serif' }
      ];
      lines.forEach((ln, idx) => {
        const segStart = idx * 0.18;
        const localP = Math.max(0, Math.min(1, (p - segStart) / 0.22));
        if (localP <= 0) return;
        ctx.fillStyle = ln.col;
        ctx.font = ln.f;
        const shown = ln.txt.slice(0, Math.max(1, Math.ceil(ln.txt.length * localP)));
        ctx.fillText(shown, 54, ln.y);
      });
    } else if (mode === 'parabola') {
      // Vẽ hệ trục Oxy & đường cong Parabol quỹ đạo hạt mưa đang chạy dần theo progress!
      const ox = 250, oy = 355;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      const axP = Math.min(1, p * 3.2);
      ctx.beginPath();
      ctx.moveTo(75, oy);
      ctx.lineTo(75 + 390 * axP, oy);
      ctx.moveTo(ox - 120, oy + 35);
      ctx.lineTo(ox - 120, oy + 35 - 260 * axP);
      ctx.stroke();
      if (axP > 0.7) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'italic 400 26px "KaTeX_Math", Georgia, serif';
        ctx.fillText('x', 452, oy + 26);
        ctx.fillText('y', ox - 150, 140);
        ctx.fillText('O', ox - 146, oy + 26);
      }

      // Đường cong Parabol màu vàng phấn!
      const curveP = Math.max(0, Math.min(1, (p - 0.22) / 0.58));
      if (curveP > 0) {
        ctx.strokeStyle = '#FFE380';
        ctx.lineWidth = 5;
        ctx.beginPath();
        const steps = Math.max(2, Math.floor(60 * curveP));
        for (let s = 0; s <= steps; s++) {
          const u = s / 60; // 0..1
          const px = 130 + u * 300;
          const py = oy - 210 * (4 * u * (1 - u));
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Hạt mưa dọc theo đường Parabol
        if (curveP > 0.55) {
          ctx.fillStyle = '#8ED6FF';
          [0.2, 0.5, 0.8].forEach((u) => {
            const px = 130 + u * 300;
            const py = oy - 210 * (4 * u * (1 - u));
            ctx.beginPath();
            ctx.arc(px, py, 7, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.fillStyle = '#FFE380';
          ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
          ctx.fillText('Đỉnh I', 252, 128);
        }
      }

      // Ghi chú công thức bên phải bảng
      const txtP = Math.max(0, Math.min(1, (p - 0.35) / 0.6));
      if (txtP > 0) {
        ctx.fillStyle = '#8ED6FF';
        ctx.font = '800 28px "Be Vietnam Pro", sans-serif';
        ctx.fillText('QUỸ ĐẠO HẠT MƯA — PARABOL', 515, 136);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'italic 400 42px "KaTeX_Math", Georgia, serif';
        const eq = 'y = ax² + bx + c  (a < 0)';
        ctx.fillText(eq.slice(0, Math.ceil(eq.length * txtP)), 515, 212);
        if (txtP > 0.55) {
          ctx.fillStyle = '#FFE380';
          ctx.font = '500 24px "Lexend", sans-serif';
          ctx.fillText('• Hạt mưa rơi xiên vẽ nên cung Parabol', 515, 282);
          ctx.fillText('• Bề lõm quay xuống vì hệ số a < 0', 515, 328);
        }
      }
    } else if (mode === 'wet') {
      // Mảng nước ướt sẫm bóng trên bảng, giảm dần theo đường lau từ trái sang phải (progress 0 -> 1)
      const wipeX = W * p;
      ctx.save();
      ctx.beginPath();
      ctx.rect(wipeX, 64, W - wipeX, H - 64);
      ctx.clip();
      ctx.fillStyle = 'rgba(8, 28, 22, 0.64)';
      ctx.fillRect(0, 64, W, H - 64);
      // Vệt bóng nước chéo
      ctx.strokeStyle = 'rgba(180, 235, 255, 0.25)';
      ctx.lineWidth = 28;
      for (let sx = 60; sx < W; sx += 115) {
        ctx.beginPath();
        ctx.moveTo(sx, 85);
        ctx.lineTo(sx - 55, H - 40);
        ctx.stroke();
      }
      // Giọt nước chảy dọc
      ctx.fillStyle = 'rgba(170, 225, 255, 0.42)';
      for (let dx = 95; dx < W - 60; dx += 92) {
        ctx.beginPath();
        ctx.ellipse(dx, 160 + (dx % 120), 6, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (p < 0.12) {
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.font = '600 28px "Lexend", sans-serif';
        ctx.fillText('(Mặt bảng còn ướt bóng — phấn chưa bám nét...)', 180, 248);
      }
    } else if (mode === 'big_formula') {
      ctx.fillStyle = '#FFE380';
      ctx.font = '800 36px "Be Vietnam Pro", sans-serif';
      ctx.fillText('SƠ ĐỒ CÔNG THỨC TRỌNG TÂM', 180, 140);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '400 48px "KaTeX_Main", Georgia, serif';
      ctx.fillText("(xⁿ)' = n·xⁿ⁻¹      (sin x)' = cos x", 85, 240);
      ctx.fillStyle = '#A8F0D1';
      ctx.fillText("logₐ(b·c) = logₐ b + logₐ c", 150, 330);
    } else if (mode === 'pyramid') {
      // TH18 PA1: Vẽ ĐÚNG hình chóp S.ABCD (cạnh SA nét liền, không chữ thừa, trùng khớp 100% với PA2!)
      drawSharedPyramidFigure(ctx, W / 2, H / 2 + 24, 1.0, true, p);
    } else if (mode === 'dirty') {
      // TH33: Bảng phấn loang lổ vệt trắng xóa do khăn lau bẩn
      ctx.fillStyle = 'rgba(240, 245, 240, 0.34)';
      for (let k = 0; k < 14; k++) {
        ctx.beginPath();
        ctx.ellipse(120 + (k * 68) % 800, 120 + ((k * 53) % 240), 110, 32, (k % 3 - 1) * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = '600 28px "Lexend", sans-serif';
      ctx.fillText('Vệt bụi phấn trắng mờ nhòe khắp mặt bảng...', 210, 245);
    } else if (mode === 'glare') {
      // TH35: Luồng nắng vàng chói chiếu xiên từ cửa sổ hắt lên nửa trái bảng
      const g = ctx.createLinearGradient(0, 60, 680, 400);
      g.addColorStop(0, 'rgba(255, 248, 195, 0.88)');
      g.addColorStop(0.55, 'rgba(255, 242, 165, 0.55)');
      g.addColorStop(1, 'rgba(255, 242, 165, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 64, W, H - 64);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '400 42px "KaTeX_Main", Georgia, serif';
      ctx.fillText('y = x³ - 3x + 2', 110, 220);
      ctx.fillStyle = '#FFE380';
      ctx.fillText("y' = 3x² - 3", 580, 220);
    } else if (mode === 'straight_line') {
      // TH37 PA2: Đường thẳng siêu nét + hình khối vẽ tay thẳng tắp trên bảng
      const lp = Math.min(1, p * 1.4);
      ctx.strokeStyle = '#FFE380';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(110, 220);
      ctx.lineTo(110 + 800 * lp, 220);
      ctx.stroke();
      if (lp > 0.5) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.strokeRect(320, 120, 380 * ((lp - 0.5) * 2), 210);
      }
    } else if (mode === 'typo_fix') {
      // TH42: Đính chính lỗi in đề thêm dấu trừ phấn vàng nổi bật
      ctx.fillStyle = '#A8F0D1';
      ctx.font = '800 30px "Be Vietnam Pro", sans-serif';
      ctx.fillText('ĐÍNH CHÍNH ĐỀ CÂU 3 (PHIẾU BÀI TẬP)', 195, 130);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '400 54px "KaTeX_Main", Georgia, serif';
      ctx.fillText('f(x) = x²     4x + 3 = 0', 220, 250);
      ctx.fillStyle = '#FFE380';
      ctx.font = '900 72px "Be Vietnam Pro", sans-serif';
      ctx.fillText('−', 442, 254);
      ctx.strokeStyle = '#FFE380';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(465, 240, 36, 0, Math.PI * 2);
      ctx.stroke();
    } else if (mode === 'deriv_int') {
      // TH45: Bảng so sánh 2 cột ĐẠO HÀM vs NGUYÊN HÀM
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W / 2, 95); ctx.lineTo(W / 2, H - 30);
      ctx.moveTo(70, 152); ctx.lineTo(W - 70, 152);
      ctx.stroke();
      ctx.fillStyle = '#FFE380';
      ctx.font = '800 30px "Be Vietnam Pro", sans-serif';
      ctx.fillText('ĐẠO HÀM', 190, 132);
      ctx.fillStyle = '#A8F0D1';
      ctx.fillText('NGUYÊN HÀM', 660, 132);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '400 38px "KaTeX_Main", Georgia, serif';
      ctx.fillText("(sin x)' = cos x", 120, 225);
      ctx.fillText("(cos x)' = −sin x", 120, 315);
      ctx.fillText('∫ sin x dx = −cos x + C', 560, 225);
      ctx.fillText('∫ cos x dx = sin x + C', 560, 315);
    } else if (mode === 'short_sol') {
      // TH47: Cách giải siêu ngắn chỉ 2 dòng tọa độ hóa
      ctx.fillStyle = '#FFE380';
      ctx.font = '800 30px "Be Vietnam Pro", sans-serif';
      ctx.fillText('CÁCH GIẢI NHANH (2 DÒNG)', 285, 130);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '400 42px "KaTeX_Main", Georgia, serif';
      ctx.fillText('1) Đặt u = x² + 1  ⇒  du = 2x dx', 130, 230);
      ctx.fillStyle = '#A8F0D1';
      ctx.fillText('2) I = ∫ u du = u²/2  ⇒  Đáp số = 4', 130, 320);
    } else if (mode === 'health_note') {
      // TH57 PA1: Ghi chú lịch khám sức khỏe ở góc phải bảng
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '400 40px "KaTeX_Main", Georgia, serif';
      ctx.fillText('Bài mới: Tích phân & Ứng dụng', 70, 210);
      ctx.strokeStyle = '#FFE380';
      ctx.lineWidth = 4;
      ctx.strokeRect(635, 100, 345, 240);
      ctx.fillStyle = '#FFE380';
      ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
      ctx.fillText('LỊCH KHÁM SỨC KHỎE', 660, 146);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 22px "Lexend", sans-serif';
      ctx.fillText('• 08:00 Sáng mai', 660, 198);
      ctx.fillText('• Lớp 11A tập trung', 660, 242);
      ctx.fillText('• Mang sổ theo dõi', 660, 286);
    } else if (mode === 'debate_ab') {
      // TH40 PA1: 2 HS chia đôi bảng giải 1 bài đơn giản (Trái ĐÚNG, Phải SAI DẤU!)
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W / 2, 85); ctx.lineTo(W / 2, H - 25);
      ctx.stroke();

      ctx.fillStyle = '#A8F0D1';
      ctx.font = '800 28px "Be Vietnam Pro", sans-serif';
      ctx.fillText('BẠN A (ĐÚNG)', 140, 118);
      ctx.fillStyle = '#FFE380';
      ctx.fillText('BẠN B (SAI DẤU)', 630, 118);

      const leftLines = [
        'Giải PT:  2x − 6 = 0',
        '⇔  2x = 6',
        '⇔  x = 3'
      ];
      const rightLines = [
        'Giải PT:  2x − 6 = 0',
        '⇔  2x = −6   (sai dấu!)',
        '⇔  x = −3'
      ];
      leftLines.forEach((ln, idx) => {
        const lp = Math.max(0, Math.min(1, (p - idx * 0.25) / 0.28));
        if (lp <= 0) return;
        ctx.fillStyle = idx === 2 ? '#A8F0D1' : '#FFFFFF';
        ctx.font = '400 38px "KaTeX_Main", Georgia, serif';
        ctx.fillText(ln.slice(0, Math.max(1, Math.ceil(ln.length * lp))), 68, 195 + idx * 78);
      });
      rightLines.forEach((ln, idx) => {
        const lp = Math.max(0, Math.min(1, (p - idx * 0.25) / 0.28));
        if (lp <= 0) return;
        ctx.fillStyle = idx === 1 ? '#FF9A76' : '#FFFFFF';
        ctx.font = '400 36px "KaTeX_Main", Georgia, serif';
        ctx.fillText(ln.slice(0, Math.max(1, Math.ceil(ln.length * lp))), 548, 195 + idx * 78);
      });
    }

    classroomBlackboardTex.needsUpdate = true;
  }

  // Hàm vẽ hình chóp S.ABCD dùng CHUNG cho cả TH18 PA1 (Bảng phấn) và TH18 PA2 (Màn chiếu) -> Trùng khớp 100%, SA nét liền, không chữ!
  function drawSharedPyramidFigure(ctx, cx, cy, sc, isChalk, progress) {
    const p = progress == null ? 1 : progress;
    const S = [cx - 125 * sc, cy - 145 * sc];
    const A = [cx - 125 * sc, cy + 35 * sc];
    const B = [cx - 35 * sc, cy + 125 * sc];
    const C = [cx + 185 * sc, cy + 125 * sc];
    const D = [cx + 95 * sc, cy + 35 * sc];

    const edgeMain = isChalk ? '#FFFFFF' : '#143831';
    const edgeLat = isChalk ? '#FFE380' : '#183E37';
    const edgeDash = isChalk ? '#A8F0D1' : '#5B6E69';
    const lblCol = isChalk ? '#FFE380' : '#143831';

    ctx.lineWidth = Math.max(3, 4.2 * sc);
    const drawSeg = (a, b, col, dashed, threshold) => {
      if (p < threshold) return;
      ctx.save();
      ctx.strokeStyle = col;
      if (dashed) ctx.setLineDash([10 * sc, 7 * sc]);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      ctx.restore();
    };

    // Đáy ABCD: AB, BC, CD nét liền; chỉ AD (cạnh khuất phía sau) là nét đứt!
    drawSeg(A, B, edgeMain, false, 0.08);
    drawSeg(B, C, edgeMain, false, 0.16);
    drawSeg(C, D, edgeMain, false, 0.24);
    drawSeg(A, D, edgeDash, true, 0.32);
    // 4 cạnh bên SA, SB, SC, SD ĐỀU NÉT LIỀN (SA thẳng đứng bên trái ngoài cùng!)
    drawSeg(S, A, edgeLat, false, 0.42);
    drawSeg(S, B, edgeLat, false, 0.54);
    drawSeg(S, C, edgeLat, false, 0.66);
    drawSeg(S, D, edgeLat, false, 0.78);

    // Ký hiệu góc vuông nhỏ tại A + nhãn 5 đỉnh S, A, B, C, D
    if (p >= 0.84) {
      ctx.save();
      ctx.strokeStyle = edgeLat;
      ctx.lineWidth = Math.max(2, 2.5 * sc);
      ctx.beginPath();
      ctx.moveTo(A[0], A[1] - 18 * sc);
      ctx.lineTo(A[0] + 18 * sc, A[1] - 18 * sc);
      ctx.lineTo(A[0] + 18 * sc, A[1]);
      ctx.stroke();

      ctx.fillStyle = lblCol;
      ctx.font = `italic 400 ${Math.round(30 * sc)}px "KaTeX_Math", Georgia, serif`;
      ctx.fillText('S', S[0] - 8 * sc, S[1] - 14 * sc);
      ctx.fillText('A', A[0] - 32 * sc, A[1] + 8 * sc);
      ctx.fillText('B', B[0] - 28 * sc, B[1] + 24 * sc);
      ctx.fillText('C', C[0] + 10 * sc, C[1] + 24 * sc);
      ctx.fillText('D', D[0] + 14 * sc, D[1] + 8 * sc);
      ctx.restore();
    }
  }

  // Vẽ màn chiếu máy chiếu 3D (TH18: No Signal / Slide Hình chóp S.ABCD trùng khớp 100% với PA1!)
  function drawProjectorScreen(mode) {
    const canvas = classroomProps.projScreenCanvas;
    const tex = classroomProps.projScreenTex;
    if (!canvas || !tex) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    if (mode === 'no_signal') {
      ctx.fillStyle = '#0F3FA8';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, W - 40, H - 40);

      ctx.fillStyle = 'rgba(7, 25, 72, 0.82)';
      ctx.fillRect(154, 128, 460, 176);
      ctx.strokeStyle = '#6CC4FF';
      ctx.lineWidth = 4;
      ctx.strokeRect(154, 128, 460, 176);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 54px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NO SIGNAL', W / 2, 208);

      ctx.fillStyle = '#9BD8FF';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText('HDMI 1 • Kiểm tra cáp kết nối...', W / 2, 266);

      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SOURCE: HDMI-1', 38, H - 38);
      ctx.textAlign = 'right';
      ctx.fillText('EDU-PROJECTOR HD', W - 38, H - 38);
      ctx.textAlign = 'left';
    } else {
      // Slide sạch đẹp chỉ hiển thị ĐÚNG hình chóp S.ABCD trùng khớp 100% với PA1 (không chữ thừa!)
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#D5CCB8';
      ctx.lineWidth = 6;
      ctx.strokeRect(12, 12, W - 24, H - 24);
      drawSharedPyramidFigure(ctx, W / 2, H / 2 + 12, 0.96, false, 1);
    }
    tex.needsUpdate = true;
  }

  // TH17: Minh họa tranh vẽ Chibi Thầy/Cô Toán cầm thước ê-ke trong vở nháp học sinh!
  function drawChibiSketchTexture(canvas) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, W, H);
    // Đường kẻ ô ly vở nháp & gáy xoắn trái
    ctx.strokeStyle = 'rgba(70, 130, 185, 0.2)';
    ctx.lineWidth = 2;
    for (let y = 52; y < H - 24; y += 34) {
      ctx.beginPath(); ctx.moveTo(48, y); ctx.lineTo(W - 22, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(215, 78, 56, 0.45)';
    ctx.beginPath(); ctx.moveTo(74, 20); ctx.lineTo(74, H - 20); ctx.stroke();
    for (let ry = 46; ry < H - 30; ry += 56) {
      ctx.fillStyle = '#C9BFA9';
      ctx.beginPath(); ctx.arc(28, ry, 10, 0, Math.PI * 2); ctx.fill();
    }

    // Tiêu đề nguệch ngoạc bút chì
    ctx.fillStyle = '#183E37';
    ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    const chibiTitle = window.GamePersonalize
      ? window.GamePersonalize('SIÊU PHẨM BÀN 3: THẦY/CÔ TOÁN')
      : 'SIÊU PHẨM BÀN 3: THẦY/CÔ TOÁN';
    ctx.fillText(chibiTitle, W / 2 + 16, 62);

    // Vẽ nhân vật Chibi đáng yêu (đầu tròn to, tóc đen, kính cận, cà vạt, cầm thước ê-ke vàng!)
    const cx = W / 2 + 14;
    // Thân áo sơ mi + cà vạt cam
    ctx.fillStyle = '#E8F3EE';
    ctx.strokeStyle = '#2B3A36';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(cx - 56, 338, 112, 132, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E2713B';
    ctx.beginPath();
    ctx.moveTo(cx, 344); ctx.lineTo(cx - 16, 422); ctx.lineTo(cx, 444); ctx.lineTo(cx + 16, 422); ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Đầu Chibi tròn trịa + tóc mái
    ctx.fillStyle = '#FFE0C2';
    ctx.beginPath();
    ctx.arc(cx, 232, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2A2326';
    ctx.beginPath();
    ctx.arc(cx, 212, 95, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(cx + 68, 188); ctx.lineTo(cx + 22, 165); ctx.lineTo(cx - 16, 192); ctx.lineTo(cx - 64, 175);
    ctx.closePath();
    ctx.fill();

    // Mắt kính tròn tri thức & nụ cười tươi + má hồng
    ctx.strokeStyle = '#1C2F2B';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx - 34, 240, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 34, 240, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 12, 240); ctx.lineTo(cx + 12, 240); ctx.stroke();
    ctx.fillStyle = '#1C2F2B';
    ctx.beginPath(); ctx.arc(cx - 34, 240, 7, 0, Math.PI * 2); ctx.arc(cx + 34, 240, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(240, 120, 100, 0.38)';
    ctx.beginPath(); ctx.ellipse(cx - 56, 266, 14, 8, 0, 0, Math.PI * 2); ctx.ellipse(cx + 56, 266, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, 266, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

    // Thước ê-ke tam giác màu vàng cầm trên tay phải!
    ctx.fillStyle = '#FFD45E';
    ctx.strokeStyle = '#9E6E14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 68, 418); ctx.lineTo(cx + 158, 418); ctx.lineTo(cx + 68, 294); ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.moveTo(cx + 86, 398); ctx.lineTo(cx + 126, 398); ctx.lineTo(cx + 86, 342); ctx.closePath();
    ctx.fill();

    // Ký hiệu Toán vẽ nghịch xung quanh (π, ∫, √, Δ)
    ctx.fillStyle = '#2E6B5E';
    ctx.font = 'italic 700 32px Georgia, serif';
    ctx.fillText('∫ dx', 120, 152);
    ctx.fillText('Δ > 0', 415, 148);
    ctx.fillText('y = x²', 126, 495);

    ctx.fillStyle = '#D44730';
    ctx.font = '700 22px "Lexend", sans-serif';
    ctx.fillText('"Thần tượng môn Toán 11A!"', cx, 578);
    ctx.textAlign = 'left';
  }

  // TH20: Tờ công thức mini gấp tư, in chữ siêu nhỏ & kẻ bảng chi chít!
  function drawMiniCheatsheetTexture(canvas) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#FAF6EB';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#C9BFA9';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // Đường nếp gấp tư mờ giữa tờ phao mini!
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 118, 96, 0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 16); ctx.lineTo(W / 2, H - 16);
    ctx.moveTo(16, H / 2); ctx.lineTo(W - 16, H / 2);
    ctx.stroke();
    ctx.restore();

    // Tiêu đề siêu nhỏ
    ctx.fillStyle = '#183E37';
    ctx.fillRect(28, 28, W - 56, 44);
    ctx.fillStyle = '#FFE380';
    ctx.font = '800 20px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BẢNG CÔNG THỨC LƯỢNG GIÁC MINI (GẤP 4)', W / 2, 57);
    ctx.textAlign = 'left';

    // Bảng giá trị lượng giác kẻ ô nhỏ chi chít!
    const cols = ['Góc', '0°', '30°', '45°', '60°', '90°'];
    const rows = [
      ['sin α', '0', '1/2', '√2/2', '√3/2', '1'],
      ['cos α', '1', '√3/2', '√2/2', '1/2', '0'],
      ['tan α', '0', '√3/3', '1', '√3', '—'],
      ['cot α', '—', '√3', '1', '√3/3', '0']
    ];
    const tx = 28, ty = 86, tw = W - 56, rowH = 42;
    const colW = tw / cols.length;
    ctx.strokeStyle = '#6D7A75';
    ctx.lineWidth = 1.8;

    // Header bảng
    ctx.fillStyle = '#E6EFEA';
    ctx.fillRect(tx, ty, tw, rowH);
    cols.forEach((c, ci) => {
      ctx.strokeRect(tx + ci * colW, ty, colW, rowH);
      ctx.fillStyle = '#143831';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(c, tx + ci * colW + colW / 2, ty + 27);
    });
    rows.forEach((r, ri) => {
      const ry = ty + (ri + 1) * rowH;
      ctx.fillStyle = ri % 2 === 0 ? '#FFFFFF' : '#F4F1E8';
      ctx.fillRect(tx, ry, tw, rowH);
      r.forEach((cell, ci) => {
        ctx.strokeRect(tx + ci * colW, ry, colW, rowH);
        ctx.fillStyle = ci === 0 ? '#183E37' : '#12336E';
        ctx.font = ci === 0 ? '700 17px "Be Vietnam Pro", sans-serif' : '600 17px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(cell, tx + ci * colW + colW / 2, ry + 27);
      });
    });
    ctx.textAlign = 'left';

    // 2 cột kẻ ô nhỏ phía dưới: Hệ thức cơ bản & Công thức nhân đôi / Đạo hàm
    const boxY = 318;
    const halfW = (W - 68) / 2;
    const boxes = [
      {
        x: 28,
        title: '1. HỆ THỨC CƠ BẢN',
        lines: ['sin²x + cos²x = 1', '1 + tan²x = 1/cos²x', '1 + cot²x = 1/sin²x', 'tan x · cot x = 1', 'sin(−x) = −sin x', 'cos(−x) = cos x']
      },
      {
        x: 40 + halfW,
        title: '2. NHÂN ĐÔI & ĐẠO HÀM',
        lines: ['sin 2x = 2 sin x cos x', 'cos 2x = cos²x − sin²x', 'cos 2x = 2cos²x − 1', "(sin x)' = cos x", "(cos x)' = −sin x", "(tan x)' = 1/cos²x"]
      }
    ];
    boxes.forEach((b) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(b.x, boxY, halfW, 290);
      ctx.strokeStyle = '#6D7A75';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, boxY, halfW, 290);
      ctx.fillStyle = '#E6EFEA';
      ctx.fillRect(b.x, boxY, halfW, 38);
      ctx.strokeRect(b.x, boxY, halfW, 38);
      ctx.fillStyle = '#143831';
      ctx.font = '800 16px "Be Vietnam Pro", sans-serif';
      ctx.fillText(b.title, b.x + 12, boxY + 25);

      b.lines.forEach((ln, li) => {
        const ly = boxY + 38 + li * 42;
        ctx.strokeStyle = '#DCE3DE';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(b.x, ly + 42); ctx.lineTo(b.x + halfW, ly + 42); ctx.stroke();
        ctx.fillStyle = '#1A2D28';
        ctx.font = '600 17px "JetBrains Mono", monospace';
        ctx.fillText(ln, b.x + 12, ly + 27);
      });
    });

    // Ghi chú nhỏ cuối tờ phao
    ctx.fillStyle = '#B83322';
    ctx.font = '700 17px "Lexend", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('In cỡ siêu nhỏ (gấp bỏ túi) — Nhặt dưới chân bàn đầu', W / 2, H - 72);
    ctx.textAlign = 'left';
  }

  // Tạo bảng chữ xì xào / nốt nhạc tự vẽ bằng vector Canvas bay lơ lửng 3D (TH19 văn nghệ!)
  function makeFloatingNoteSprite(text, bgCol, textCol, isMusicIcon) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgCol;
    ctx.beginPath();
    ctx.roundRect(8, 12, 240, 72, 22);
    ctx.fill();
    ctx.strokeStyle = textCol;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = textCol;
    if (isMusicIcon) {
      // Vẽ đôi nốt nhạc móc đơn vector sắc nét (không dùng ký tự emoji!)
      const drawBeamedNotes = (ox) => {
        ctx.beginPath();
        ctx.ellipse(ox, 62, 11, 8, -0.3, 0, Math.PI * 2);
        ctx.ellipse(ox + 34, 56, 11, 8, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ox + 9, 60); ctx.lineTo(ox + 9, 28);
        ctx.lineTo(ox + 43, 22); ctx.lineTo(ox + 43, 54);
        ctx.stroke();
      };
      drawBeamedNotes(62);
      drawBeamedNotes(144);
    } else {
      ctx.font = '800 32px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 49);
    }
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(1.35, 0.5, 1);
    return sp;
  }

  // Phạt học sinh đứng cuối lớp 3D!
  function punishStudentToBack() {
    if (!scene || !currentSceneKey.startsWith('classroom')) return;
    if (punishedActor && punishedActor.group) scene.remove(punishedActor.group);
    const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0xe76f51, scale: 1.0 });
    stu.group.position.set(-4.35, 0.02, -5.8);
    scene.add(stu.group);
    punishedActor = stu;
  }

  // Chiếu tọa độ 4 Tổ học tập trong chế độ Hoạt động Nhóm!
  function projectClassroomGroupPct(groupIdx) {
    if (!camera) return { xPct: 50, yPct: 50 };
    const pts = [
      new THREE.Vector3(-2.1, 1.6, 0.7),   // Tổ 1 (Trái trên)
      new THREE.Vector3(2.1, 1.6, 0.7),    // Tổ 2 (Phải trên)
      new THREE.Vector3(-2.1, 1.6, -2.5),  // Tổ 3 (Trái dưới)
      new THREE.Vector3(2.1, 1.6, -2.5)    // Tổ 4 (Phải dưới)
    ];
    const v = (pts[groupIdx % 4]).clone().project(camera);
    return {
      xPct: Math.max(15, Math.min(85, (v.x * 0.5 + 0.5) * 100)),
      yPct: Math.max(18, Math.min(78, (-v.y * 0.5 + 0.5) * 100))
    };
  }

  // =========================================================================
  // 2. BÀN LÀM VIỆC Ở NHÀ 3D (HỖ TRỢ CHẾ ĐỘ CHẤM BÀI FULL-SCREEN 3D!)
  // =========================================================================
  function buildHomeDesk3D(state) {
    const isNight = state.slot === 'evening1' || state.slot === 'evening2' || state.slot === 'latenight';
    const isLate = state.slot === 'latenight';
    const totalPapers = state.getTotalPapers ? state.getTotalPapers() : 0;
    const upg = state.upgrades || {};

    scene.background = new THREE.Color(isLate ? 0x162330 : isNight ? 0x203445 : 0xf4ece0);
    // Ánh sáng ấm áp, sáng rõ tự nhiên (mặt tờ bài dùng MeshBasicMaterial nên không bao giờ bị cháy sáng!)
    ambientLightRef = new THREE.HemisphereLight(isNight ? 0xb4cbe3 : 0xfffef8, 0x735c45, isNight ? 0.88 : 1.05);
    scene.add(ambientLightRef);

    sunLightRef = new THREE.DirectionalLight(isNight ? 0xffe8c2 : 0xfff8e6, isNight ? 0.65 : 0.85);
    sunLightRef.position.set(1.8, 6.2, 2.5);
    sunLightRef.castShadow = true;
    scene.add(sunLightRef);

    const lampColor = upg.deskLamp ? 0xffe4a3 : 0xffd78a;
    const lampLight = new THREE.PointLight(lampColor, isNight ? 0.85 : 0.3, 8.5);
    lampLight.position.set(-1.35, 2.02, -1.05);
    scene.add(lampLight);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 0.3), makeMat(isNight ? 0x263945 : 0xf4ede0, 0.92));
    wall.position.set(0, 3.2, -2.42);
    scene.add(wall);

    // Cửa sổ gỗ chia ô nhìn rõ phía trên bàn khi chấm bài!
    const skyCol = isLate ? 0x0c1626 : isNight ? 0x182e4a : 0x8fd2fa;
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.25, 0.24), makeMat(0x9e774e, 0.75));
    winFrame.position.set(0, 2.52, -2.28);
    scene.add(winFrame);
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(4.06, 1.92, 0.26),
      new THREE.MeshBasicMaterial({ color: skyCol })
    );
    winGlass.position.set(0, 2.52, -2.26);
    scene.add(winGlass);
    // Bậu cửa sổ + khung nan gỗ chữ thập
    const winSill = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.14, 0.42), makeMat(0x8a6440, 0.72));
    winSill.position.set(0, 1.44, -2.18);
    scene.add(winSill);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.94, 0.3), makeMat(0x9e774e, 0.72));
    mullionV.position.set(0, 2.52, -2.24);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(4.08, 0.09, 0.3), makeMat(0x9e774e, 0.72));
    mullionH.position.set(0, 2.42, -2.24);
    scene.add(mullionV, mullionH);

    // Rèm cửa 2 bên khung cửa sổ
    [-2.25, 2.25].forEach((cx) => {
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.55, 0.18), makeMat(isNight ? 0x3b5863 : 0xdbe8e2, 0.88));
      curtain.position.set(cx, 2.55, -2.14);
      scene.add(curtain);
    });

    // Mặt trăng & sao ban đêm hoặc mặt trời ban ngày ngoài cửa sổ
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 16),
      new THREE.MeshBasicMaterial({ color: isNight ? 0xfff0b3 : 0xffe169 })
    );
    orb.position.set(0.95, 2.95, -2.1);
    scene.add(orb);
    if (isNight) {
      [[-1.35, 3.05], [-0.72, 2.75], [-1.55, 2.15], [0.42, 3.12], [1.45, 2.65], [1.28, 2.05]].forEach(([sx, sy]) => {
        const star = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff6cf }));
        star.position.set(sx, sy, -2.1);
        scene.add(star);
      });
    }

    // Mặt bàn gỗ ấm cúng rộng rãi
    const desk = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.25, 4.9), makeMat(0xc89563, 0.68));
    desk.position.set(0, 0.9, 0.22);
    desk.receiveShadow = true;
    scene.add(desk);

    // Tấm lót bàn tối màu thanh lịch đặt giữa bàn (làm nổi bật tờ giấy kiểm tra ở trung tâm!)
    const deskMat = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.014, 2.48), makeMat(0x284740, 0.85));
    deskMat.position.set(0, 1.032, 0.23);
    deskMat.receiveShadow = true;
    scene.add(deskMat);

    // Đèn học 3D góc trái phía trên bàn
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.09, 16), makeMat(upg.deskLamp ? 0x1d4b43 : 0x235c52, 0.45));
    lampBase.position.set(-1.55, 1.07, -1.45);
    scene.add(lampBase);
    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.15, 8), makeMat(0x3a7a6d, 0.45));
    lampArm.position.set(-1.42, 1.58, -1.36);
    lampArm.rotation.z = -0.24;
    lampArm.rotation.x = 0.2;
    scene.add(lampArm);
    const lampHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.38, 14),
      makeMat(upg.deskLamp ? 0xffc947 : 0xe87b48, 0.45, 0, isNight ? 0xffc66d : 0x000000, isNight ? 0.35 : 0)
    );
    lampHead.position.set(-1.22, 2.02, -1.26);
    lampHead.rotation.z = -0.45;
    scene.add(lampHead);

    // Ống cắm bút & chậu sen đá nhỏ trang trí dọc mép trên mặt bàn (phía trên chồng bài!)
    const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.32, 12), makeMat(0x2e6459, 0.55));
    penCup.position.set(-0.68, 1.19, -1.36);
    scene.add(penCup);
    [0xff844b, 0xffd166, 0x4cc990].forEach((pc, idx) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), makeMat(pc, 0.5));
      p.position.set(-0.72 + idx * 0.04, 1.33, -1.36 + (idx - 1) * 0.02);
      p.rotation.z = (idx - 1) * 0.18;
      scene.add(p);
    });
    const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.2, 12), makeMat(0xd97448, 0.65));
    miniPot.position.set(0.45, 1.13, -1.42);
    const miniLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), makeMat(0x4a9e74, 0.7));
    miniLeaf.position.set(0.45, 1.32, -1.42);
    scene.add(miniPot, miniLeaf);

    // Sổ Giáo án Toán (hoặc iPad Pro nếu đã mua!) bên trái bàn
    const planCol = state.lessonPlan === 2 ? 0x4cc990 : state.lessonPlan === 1 ? 0xffc947 : 0xf06449;
    if (upg.ipadPro) {
      const ipad = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.78), makeMat(0x1f2833, 0.35, 0.3));
      ipad.position.set(-1.72, 1.06, 0.32);
      ipad.rotation.y = 0.12;
      const scr = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.055, 0.68), makeMat(0xdcf2ea, 0.4, 0, 0x82c4a6, 0.18));
      scr.position.copy(ipad.position);
      scr.rotation.y = 0.12;
      scene.add(ipad, scr);
    } else {
      const binder = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.09, 0.88), makeMat(0x235c52, 0.65));
      binder.position.set(-1.72, 1.07, 0.32);
      binder.rotation.y = 0.12;
      binder.castShadow = true;
      scene.add(binder);
      const page = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.78), makeMat(0xf5f0e3, 0.85));
      page.position.set(-1.72, 1.08, 0.32);
      page.rotation.y = 0.12;
      scene.add(page);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.11, 0.12), makeMat(planCol, 0.4));
      ribbon.position.set(-1.62, 1.09, 0.12);
      ribbon.rotation.y = 0.12;
      scene.add(ribbon);
    }

    // CHỒNG BÀI KIỂM TRA CHƯA CHẤM — ĐẶT CHÍNH GIỮA TRUNG TÂM BÀN (x = 0, z = 0.23)!
    let stackTopY = 1.08;
    if (totalPapers > 0) {
      const sheets = Math.min(9, Math.max(2, Math.ceil(totalPapers / 5)));
      for (let i = 0; i < sheets; i++) {
        const sheet = new THREE.Mesh(
          new THREE.BoxGeometry(1.68, 0.022, 2.1),
          new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xf2ecdf : 0xe7dfd0 })
        );
        sheet.position.set(Math.sin(i * 1.6) * 0.012, 1.05 + i * 0.022, 0.23 + Math.cos(i * 1.4) * 0.01);
        sheet.rotation.y = Math.sin(i * 0.9) * 0.016;
        sheet.castShadow = true;
        sheet.receiveShadow = true;
        scene.add(sheet);
      }
      stackTopY = 1.05 + sheets * 0.022;
    } else {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.32, 12), makeMat(0xff844b, 0.55));
      pot.position.set(0, 1.18, 0.18);
      scene.add(pot);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), makeMat(0x4cc990, 0.6));
      leaf.position.set(0, 1.5, 0.18);
      scene.add(leaf);
    }

    // TỜ BÀI KIỂM TRA 3D TƯƠNG TÁC TRỰC TIẾP — CANVAS HD 1024x1280, DỰNG NGHIÊNG LÊN RÕ NÉT, KHÔNG MỜ KHÔNG XÁM!
    ensureKatexFontsLoaded();
    activePaperBaseY = stackTopY + 0.016;
    activePaperCanvas = document.createElement('canvas');
    activePaperCanvas.width = 1024;
    activePaperCanvas.height = 1280;
    activePaperTex = new THREE.CanvasTexture(activePaperCanvas);
    activePaperTex.generateMipmaps = false;
    activePaperTex.minFilter = THREE.LinearFilter;
    activePaperTex.magFilter = THREE.LinearFilter;
    if (renderer && renderer.capabilities) {
      activePaperTex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    }
    drawIdlePaperTexture(activePaperCanvas, totalPapers);
    activePaperTex.needsUpdate = true;

    const sideMat = new THREE.MeshLambertMaterial({ color: 0xe6decb });
    const topMat = new THREE.MeshBasicMaterial({ map: activePaperTex, toneMapped: false });
    activePaperMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.022, 2.0),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    activePaperMesh.position.set(0, isGradingCam ? 1.72 : activePaperBaseY, isGradingCam ? 0.25 : 0.23);
    activePaperMesh.rotation.set(isGradingCam ? 0.56 : 0, 0, 0);
    activePaperMesh.castShadow = true;
    activePaperMesh.receiveShadow = false;
    activePaperMesh.visible = totalPapers > 0;
    scene.add(activePaperMesh);

    // CHỒNG BÀI ĐÃ CHẤM XẾP GỌN SANG BÊN PHẢI BÀN 3D!
    homeGradedGroup = new THREE.Group();
    homeGradedGroup.position.set(1.62, 1.04, 0.22);
    scene.add(homeGradedGroup);
    homeGradedCount = 0;

    // Ly cà phê bốc khói góc phải trên bàn
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.34, 16), makeMat(0xf4efe6, 0.45));
    mug.position.set(1.24, 1.2, -1.26);
    mug.castShadow = true;
    scene.add(mug);
    const coffeeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), makeMat(0x5c341d, 0.4));
    coffeeTop.position.set(1.24, 1.36, -1.26);
    scene.add(coffeeTop);

    for (let s = 0; s < 4; s++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), makeMat(0xffffff, 0.9));
      sp.material.transparent = true;
      sp.material.opacity = 0.35;
      sp.position.set(1.24, 1.46 + s * 0.14, -1.26);
      scene.add(sp);
      steamParticles.push({ mesh: sp, baseX: 1.24, baseY: 1.44, baseZ: -1.26, phase: s * 1.3 });
    }

    // Cây bút đỏ 3D chấm bài đặt gọn bên phải tờ bài (di chuyển lên ô ĐIỂM để ghi 10đ / 0đ!)
    homeRedPenMesh = new THREE.Group();
    const penBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.028, 0.88, 12),
      makeMat(0xd4311c, 0.35, upg.redPen ? 0.3 : 0.05)
    );
    penBody.rotation.z = Math.PI / 2;
    const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.13, 10), makeMat(0x1f2428, 0.35));
    penTip.rotation.z = Math.PI / 2;
    penTip.position.x = -0.5;
    homeRedPenMesh.add(penBody, penTip);
    homeRedPenMesh.position.set(1.06, 1.07, 1.36);
    homeRedPenMesh.rotation.y = 0.36;
    scene.add(homeRedPenMesh);

    if (upg.ergoChair) {
      [-2.1, 2.1].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 1.1), makeMat(0x1f4e46, 0.45));
        arm.position.set(ax, 1.15, 2.65);
        scene.add(arm);
      });
    }

    baseCamPos = { x: 0, y: 3.15, z: 3.85 };
    baseCamLook = { x: 0.05, y: 1.25, z: -0.15 };
    applyHomeCameraTarget();
  }

  // Vẽ mặt giấy mặc định khi chỉ nhìn bàn làm việc (tỉ lệ logic 768x960 vẽ trên canvas HD 1024x1280)
  function drawIdlePaperTexture(canvas, count) {
    const ctx = canvas.getContext('2d');
    const W = 768, H = 960;
    ctx.save();
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#DDD3BE';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);
    ctx.strokeStyle = 'rgba(70,120,175,0.16)';
    ctx.lineWidth = 2;
    for (let y = 130; y < H - 40; y += 44) {
      ctx.beginPath(); ctx.moveTo(42, y); ctx.lineTo(W - 42, y); ctx.stroke();
    }
    ctx.fillStyle = '#183E37';
    ctx.font = '800 34px "Be Vietnam Pro", sans-serif';
    ctx.fillText('BÀI KIỂM TRA TOÁN • 11A', 52, 86);
    ctx.fillStyle = '#5B6E69';
    ctx.font = '500 28px "Lexend", sans-serif';
    ctx.fillText(`Chồng bài chờ chấm: ${count} tờ`, 52, 185);
    ctx.restore();
  }

  // Bộ xếp chữ công thức Toán CHUẨN LATEX (KaTeX_Main + KaTeX_Math + KaTeX_Size2) vẽ HD lên tờ giấy 3D!
  function tokenizeLatex(tex) {
    const str = String(tex || '')
      .replace(/\\left/g, '')
      .replace(/\\right/g, '')
      .replace(/\\;/g, ' ')
      .replace(/\\,/g, ' ')
      .replace(/\{,\}/g, ',')
      .replace(/\\times/g, '×')
      .replace(/\\cdot/g, '·')
      .replace(/\\pi/g, 'π')
      .replace(/\\Delta/g, 'Δ')
      .replace(/\\infty/g, '∞')
      .replace(/\\to/g, '→')
      .replace(/\\le/g, '≤')
      .replace(/\\ge/g, '≥')
      .replace(/\\ne/g, '≠')
      .replace(/\\cap/g, '∩')
      .replace(/\\cup/g, '∪')
      .replace(/\^\\circ/g, '°')
      .replace(/\\circ/g, '°')
      .replace(/\^\{\\prime\}/g, '′')
      .replace(/\\prime/g, '′');

    function readBrace(s, openIdx) {
      let depth = 1, p = openIdx + 1;
      while (p < s.length && depth > 0) {
        if (s[p] === '{') depth++;
        else if (s[p] === '}') depth--;
        p++;
      }
      return { content: s.slice(openIdx + 1, p - 1), next: p };
    }

    const tokens = [];
    let i = 0;
    while (i < str.length) {
      if (str.startsWith('\\text{', i)) {
        const rb = readBrace(str, i + 5);
        tokens.push({ kind: 'num', text: rb.content });
        i = rb.next;
        continue;
      }
      if (str.startsWith('\\vec{', i)) {
        const rb = readBrace(str, i + 4);
        tokens.push({ kind: 'vec', text: rb.content });
        i = rb.next;
        continue;
      }
      if (str.startsWith('\\overrightarrow{', i)) {
        const rb = readBrace(str, i + 15);
        tokens.push({ kind: 'vec', text: rb.content });
        i = rb.next;
        continue;
      }
      if (str.startsWith('\\overline{', i)) {
        const rb = readBrace(str, i + 9);
        tokens.push({ kind: 'overline', body: tokenizeLatex(rb.content) });
        i = rb.next;
        continue;
      }
      if (str.startsWith('\\bar{', i)) {
        const rb = readBrace(str, i + 4);
        tokens.push({ kind: 'overline', body: tokenizeLatex(rb.content) });
        i = rb.next;
        continue;
      }
      if (str.startsWith('\\lim_', i)) {
        let sub = '';
        if (str[i + 5] === '{') {
          const rb = readBrace(str, i + 5);
          sub = rb.content;
          i = rb.next;
        } else {
          sub = str[i + 5] || '';
          i += 6;
        }
        tokens.push({ kind: 'lim', sub });
        continue;
      }
      if (str.startsWith('\\lim', i) && !/[a-zA-Z]/.test(str[i + 4] || '')) {
        tokens.push({ kind: 'op', text: 'lim' });
        i += 4;
        continue;
      }
      if (str.startsWith('\\frac{', i)) {
        const numR = readBrace(str, i + 5);
        if (str[numR.next] === '{') {
          const denR = readBrace(str, numR.next);
          tokens.push({ kind: 'frac', num: tokenizeLatex(numR.content), den: tokenizeLatex(denR.content) });
          i = denR.next;
          continue;
        }
      }
      if (str.startsWith('\\sqrt{', i)) {
        const rb = readBrace(str, i + 5);
        tokens.push({ kind: 'sqrt', body: tokenizeLatex(rb.content) });
        i = rb.next;
        continue;
      }
      if (str.startsWith('\\int_', i)) {
        const fracRe = new RegExp('\\\\frac\\{([^}]+)\\}\\{([^}]+)\\}', 'g');
        let low = str[i + 5] || '0';
        let nextIdx = i + 6;
        if (low === '{') {
          const rb = readBrace(str, i + 5);
          low = rb.content.replace(fracRe, '$1/$2');
          nextIdx = rb.next;
        }
        let high = '1';
        if (str[nextIdx] === '^') {
          if (str[nextIdx + 1] === '{') {
            const rb = readBrace(str, nextIdx + 1);
            high = rb.content.replace(fracRe, '$1/$2');
            nextIdx = rb.next;
          } else {
            high = str[nextIdx + 1] || '1';
            nextIdx += 2;
          }
        }
        tokens.push({ kind: 'int', low, high });
        i = nextIdx;
        continue;
      }
      if (str.startsWith('\\log_', i)) {
        let base = '';
        if (str[i + 5] === '{') {
          const rb = readBrace(str, i + 5);
          base = rb.content;
          i = rb.next;
        } else {
          base = str[i + 5] || '';
          i += 6;
        }
        tokens.push({ kind: 'opsub', op: 'log', sub: base });
        continue;
      }
      const opMatch = str.slice(i).match(/^\\(sin|cos|tan|log|ln)/);
      if (opMatch) {
        tokens.push({ kind: 'op', text: opMatch[1] });
        i += opMatch[0].length;
        continue;
      }
      if (str[i] === '_' && i + 1 < str.length) {
        let sub = '';
        if (str[i + 1] === '{') {
          const rb = readBrace(str, i + 1);
          sub = rb.content;
          i = rb.next;
        } else {
          sub = str[i + 1];
          i += 2;
        }
        tokens.push({ kind: 'sub', text: sub });
        continue;
      }
      if (str[i] === '^' && i + 1 < str.length) {
        let sup = '';
        if (str[i + 1] === '{') {
          const rb = readBrace(str, i + 1);
          sup = rb.content.replace(/\\log_(\d+)\s*/g, 'log$1 ');
          i = rb.next;
        } else {
          sup = str[i + 1];
          i += 2;
        }
        tokens.push({ kind: 'sup', text: sup });
        continue;
      }
      const ch = str[i];
      if (ch === ' ') {
        tokens.push({ kind: 'space' });
      } else if (/[a-zA-Z]/.test(ch)) {
        tokens.push({ kind: 'var', text: ch });
      } else if (/[+\-=×·<>→≤≥≠∩∪]/.test(ch)) {
        tokens.push({ kind: 'bin', text: ch === '-' ? '−' : ch });
      } else if (ch === '′' || ch === "'") {
        tokens.push({ kind: 'prime', text: '′' });
      } else {
        tokens.push({ kind: 'num', text: ch });
      }
      i++;
    }
    return tokens;
  }

  function measureLatexTokens(ctx, tokens, fontSize) {
    const roman = `400 ${fontSize}px "KaTeX_Main", "Cambria Math", "Times New Roman", Georgia, serif`;
    const mathIt = `italic 400 ${fontSize}px "KaTeX_Math", "KaTeX_Main", "Times New Roman", Georgia, serif`;
    const smallRoman = `400 ${Math.round(fontSize * 0.68)}px "KaTeX_Main", "Cambria Math", "Times New Roman", Georgia, serif`;
    const fracSize = Math.round(fontSize * 0.72);
    let totalW = 0;

    tokens.forEach((tk, idx) => {
      if (tk.kind === 'space') {
        tk.w = fontSize * 0.24;
      } else if (tk.kind === 'var') {
        ctx.font = mathIt;
        tk.w = ctx.measureText(tk.text).width + fontSize * 0.04;
      } else if (tk.kind === 'num' || tk.kind === 'prime') {
        ctx.font = roman;
        tk.w = ctx.measureText(tk.text).width;
      } else if (tk.kind === 'bin') {
        ctx.font = roman;
        const isUnary = idx === 0 || (tokens[idx - 1] && (tokens[idx - 1].kind === 'num' && tokens[idx - 1].text === '('));
        tk.pad = isUnary ? fontSize * 0.04 : fontSize * 0.2;
        tk.w = ctx.measureText(tk.text).width + tk.pad * 2;
      } else if (tk.kind === 'op') {
        ctx.font = roman;
        tk.w = ctx.measureText(tk.text).width + fontSize * 0.16;
      } else if (tk.kind === 'opsub') {
        ctx.font = roman;
        tk.opW = ctx.measureText(tk.op).width;
        ctx.font = smallRoman;
        tk.subW = ctx.measureText(tk.sub).width;
        tk.w = tk.opW + tk.subW + fontSize * 0.18;
      } else if (tk.kind === 'sup' || tk.kind === 'sub') {
        ctx.font = smallRoman;
        tk.w = ctx.measureText(tk.text).width + fontSize * 0.05;
      } else if (tk.kind === 'frac') {
        tk.numW = measureLatexTokens(ctx, tk.num, fracSize);
        tk.denW = measureLatexTokens(ctx, tk.den, fracSize);
        tk.w = Math.max(tk.numW, tk.denW) + fontSize * 0.42;
      } else if (tk.kind === 'sqrt') {
        tk.bodyW = measureLatexTokens(ctx, tk.body, fontSize);
        tk.radW = fontSize * 0.62;
        tk.w = tk.radW + tk.bodyW + fontSize * 0.2;
      } else if (tk.kind === 'vec') {
        ctx.font = mathIt;
        tk.w = ctx.measureText(tk.text).width + fontSize * 0.14;
      } else if (tk.kind === 'overline') {
        tk.bodyW = measureLatexTokens(ctx, tk.body, fontSize);
        tk.w = tk.bodyW + fontSize * 0.08;
      } else if (tk.kind === 'lim') {
        ctx.font = roman;
        tk.opW = ctx.measureText('lim').width;
        ctx.font = `400 ${Math.round(fontSize * 0.56)}px "KaTeX_Main", Georgia, serif`;
        tk.subW = ctx.measureText(tk.sub).width;
        tk.w = Math.max(tk.opW, tk.subW) + fontSize * 0.22;
      } else if (tk.kind === 'int') {
        ctx.font = `400 ${Math.round(fontSize * 0.54)}px "KaTeX_Main", Georgia, serif`;
        const limW = Math.max(ctx.measureText(tk.high).width, ctx.measureText(tk.low).width);
        tk.w = fontSize * 0.72 + limW + fontSize * 0.18;
      }
      totalW += tk.w || 0;
    });
    return totalW;
  }

  function renderLatexTokens(ctx, tokens, startX, cy, fontSize) {
    const roman = `400 ${fontSize}px "KaTeX_Main", "Cambria Math", "Times New Roman", Georgia, serif`;
    const mathIt = `italic 400 ${fontSize}px "KaTeX_Math", "KaTeX_Main", "Times New Roman", Georgia, serif`;
    const smallRoman = `400 ${Math.round(fontSize * 0.68)}px "KaTeX_Main", "Cambria Math", "Times New Roman", Georgia, serif`;
    const intFont = `400 ${Math.round(fontSize * 1.55)}px "KaTeX_Size2", "KaTeX_Main", Georgia, serif`;
    const fracSize = Math.round(fontSize * 0.72);
    let x = startX;

    tokens.forEach((tk) => {
      if (tk.kind === 'var') {
        ctx.font = mathIt;
        ctx.fillText(tk.text, x, cy);
      } else if (tk.kind === 'num') {
        ctx.font = roman;
        ctx.fillText(tk.text, x, cy);
      } else if (tk.kind === 'prime') {
        ctx.font = roman;
        ctx.fillText(tk.text, x + 1, cy - fontSize * 0.14);
      } else if (tk.kind === 'bin') {
        ctx.font = roman;
        ctx.fillText(tk.text, x + tk.pad, cy);
      } else if (tk.kind === 'op') {
        ctx.font = roman;
        ctx.fillText(tk.text, x, cy);
      } else if (tk.kind === 'opsub') {
        ctx.font = roman;
        ctx.fillText(tk.op, x, cy);
        ctx.font = smallRoman;
        ctx.fillText(tk.sub, x + tk.opW + 1, cy + fontSize * 0.28);
      } else if (tk.kind === 'sup') {
        ctx.font = smallRoman;
        ctx.fillText(tk.text, x + 1, cy - fontSize * 0.42);
      } else if (tk.kind === 'sub') {
        ctx.font = smallRoman;
        ctx.fillText(tk.text, x + 1, cy + fontSize * 0.3);
      } else if (tk.kind === 'frac') {
        const cxFrac = x + tk.w / 2;
        renderLatexTokens(ctx, tk.num, cxFrac - tk.numW / 2, cy - fontSize * 0.44, fracSize);
        ctx.lineWidth = Math.max(2.2, fontSize * 0.048);
        ctx.beginPath();
        ctx.moveTo(x + fontSize * 0.1, cy);
        ctx.lineTo(x + tk.w - fontSize * 0.1, cy);
        ctx.stroke();
        renderLatexTokens(ctx, tk.den, cxFrac - tk.denW / 2, cy + fontSize * 0.48, fracSize);
      } else if (tk.kind === 'sqrt') {
        const rw = tk.radW;
        ctx.lineWidth = Math.max(2.6, fontSize * 0.052);
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        ctx.moveTo(x + 2, cy + fontSize * 0.06);
        ctx.lineTo(x + rw * 0.22, cy - fontSize * 0.02);
        ctx.lineTo(x + rw * 0.48, cy + fontSize * 0.42);
        ctx.lineTo(x + rw, cy - fontSize * 0.54);
        ctx.lineTo(x + tk.w - fontSize * 0.06, cy - fontSize * 0.54);
        ctx.stroke();
        renderLatexTokens(ctx, tk.body, x + rw + fontSize * 0.08, cy + 2, fontSize);
      } else if (tk.kind === 'vec') {
        ctx.font = mathIt;
        ctx.fillText(tk.text, x + fontSize * 0.04, cy);
        const ax1 = x + fontSize * 0.03;
        const ax2 = x + tk.w - fontSize * 0.05;
        const ay = cy - fontSize * 0.52;
        ctx.lineWidth = Math.max(1.8, fontSize * 0.045);
        ctx.beginPath();
        ctx.moveTo(ax1, ay);
        ctx.lineTo(ax2, ay);
        ctx.moveTo(ax2 - fontSize * 0.12, ay - fontSize * 0.08);
        ctx.lineTo(ax2, ay);
        ctx.lineTo(ax2 - fontSize * 0.12, ay + fontSize * 0.08);
        ctx.stroke();
      } else if (tk.kind === 'overline') {
        renderLatexTokens(ctx, tk.body, x + fontSize * 0.04, cy, fontSize);
        ctx.lineWidth = Math.max(1.8, fontSize * 0.048);
        ctx.beginPath();
        ctx.moveTo(x + fontSize * 0.02, cy - fontSize * 0.52);
        ctx.lineTo(x + tk.w - fontSize * 0.02, cy - fontSize * 0.52);
        ctx.stroke();
      } else if (tk.kind === 'lim') {
        const cxLim = x + (tk.w - fontSize * 0.12) / 2;
        ctx.font = roman;
        ctx.fillText('lim', cxLim - tk.opW / 2, cy - fontSize * 0.08);
        ctx.font = `400 ${Math.round(fontSize * 0.56)}px "KaTeX_Main", Georgia, serif`;
        ctx.fillText(tk.sub, cxLim - tk.subW / 2, cy + fontSize * 0.52);
      } else if (tk.kind === 'int') {
        // Vẽ dấu tích phân ∫ chuẩn LaTeX bằng đường cong Bézier cân đối quanh tâm cy (không bao giờ lệch hay đè chữ!)
        const ix = x + fontSize * 0.34;
        const h = fontSize * 0.64;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(3.2, fontSize * 0.088);
        ctx.beginPath();
        ctx.moveTo(ix + fontSize * 0.17, cy - h);
        ctx.bezierCurveTo(
          ix + fontSize * 0.02, cy - h - fontSize * 0.02,
          ix + fontSize * 0.02, cy - h * 0.25,
          ix, cy
        );
        ctx.bezierCurveTo(
          ix - fontSize * 0.02, cy + h * 0.25,
          ix - fontSize * 0.02, cy + h + fontSize * 0.02,
          ix - fontSize * 0.17, cy + h
        );
        ctx.stroke();
        // Chấm giọt nước đầu trên & dưới đúng chuẩn Computer Modern LaTeX
        const dotR = Math.max(2.6, fontSize * 0.058);
        ctx.beginPath();
        ctx.arc(ix + fontSize * 0.18, cy - h + dotR * 0.35, dotR, 0, Math.PI * 2);
        ctx.arc(ix - fontSize * 0.18, cy + h - dotR * 0.35, dotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Cận trên & cận dưới đặt gọn bên phải dấu tích phân, tách bạch rõ ràng
        const limFont = `400 ${Math.round(fontSize * 0.56)}px "KaTeX_Main", "Cambria Math", "Times New Roman", Georgia, serif`;
        ctx.font = limFont;
        ctx.fillText(tk.high, ix + fontSize * 0.3, cy - h * 0.84);
        ctx.fillText(tk.low, ix + fontSize * 0.18, cy + h * 0.88);
      }
      x += tk.w || 0;
    });
  }

  function drawLatexFormula(ctx, tex, cx, cy, fontSize, color, strikeThrough, maxW) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const tokens = tokenizeLatex(tex);
    let fs = fontSize;
    let totalW = measureLatexTokens(ctx, tokens, fs);
    const limitW = maxW || 600;
    if (totalW > limitW && totalW > 0) {
      fs = Math.max(26, Math.floor(fs * (limitW / totalW)));
      totalW = measureLatexTokens(ctx, tokens, fs);
    }
    const startX = cx - totalW / 2;
    renderLatexTokens(ctx, tokens, startX, cy, fs);

    if (strikeThrough) {
      ctx.strokeStyle = '#334866';
      ctx.lineWidth = Math.max(3.6, fs * 0.075);
      ctx.beginPath();
      ctx.moveTo(startX - 8, cy + 6);
      ctx.lineTo(startX + totalW + 8, cy - 8);
      ctx.stroke();
    }

    ctx.restore();
    return totalW;
  }

  // Vẽ 1 dòng kết hợp văn bản tiếng Việt + công thức LaTeX nội tuyến ($...$) sắc nét trên giấy 3D!
  function drawMixedLatexLine(ctx, text, startX, cy, fontSize, color, maxW) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const raw = String(text || '');
    const segs = [];
    const re = /\$([^$]+)\$/g;
    let last = 0, m;
    while ((m = re.exec(raw)) !== null) {
      if (m.index > last) segs.push({ isMath: false, text: raw.slice(last, m.index) });
      segs.push({ isMath: true, tokens: tokenizeLatex(m[1]) });
      last = m.index + m[0].length;
    }
    if (last < raw.length) segs.push({ isMath: false, text: raw.slice(last) });

    const measureAll = (fs) => {
      let w = 0;
      const textFont = `600 ${fs}px "Lexend", sans-serif`;
      segs.forEach((sg) => {
        if (sg.isMath) {
          sg.w = measureLatexTokens(ctx, sg.tokens, Math.round(fs * 1.12));
        } else {
          ctx.font = textFont;
          sg.w = ctx.measureText(sg.text).width;
        }
        w += sg.w;
      });
      return w;
    };

    let fs = fontSize;
    let totalW = measureAll(fs);
    const limW = maxW || 620;
    if (totalW > limW && totalW > 0) {
      fs = Math.max(15, Math.floor(fs * (limW / totalW)));
      totalW = measureAll(fs);
    }

    let x = startX;
    const textFont = `600 ${fs}px "Lexend", sans-serif`;
    const mathFs = Math.round(fs * 1.12);
    segs.forEach((sg) => {
      if (sg.isMath) {
        renderLatexTokens(ctx, sg.tokens, x, cy, mathFs);
      } else {
        ctx.font = textFont;
        ctx.fillText(sg.text, x, cy);
      }
      x += sg.w;
    });

    ctx.restore();
    return totalW;
  }

  // Vẽ Phiếu Trả Lời Trắc Nghiệm OMR (chiếm đúng 50% trên của tờ giấy thi CK: y = 0..480)
  function drawSemesterOMRTopHalf(ctx, W, cardData) {
    // 4 ô đen định vị OMR 4 góc nửa trên
    ctx.fillStyle = '#111111';
    ctx.fillRect(24, 18, 22, 22);
    ctx.fillRect(W - 46, 18, 22, 22);
    ctx.fillRect(24, 448, 18, 18);
    ctx.fillRect(W - 42, 448, 18, 18);

    // Tiêu đề phiếu trắc nghiệm
    ctx.fillStyle = '#111817';
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
    ctx.fillText('PHIẾU TRẢ LỜI TRẮC NGHIỆM', W / 2 - 42, 40);
    ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`KIỂM TRA HỌC KỲ ${cardData.semester || 1} — MÔN TOÁN`, W / 2 - 42, 60);
    ctx.textAlign = 'left';

    // Hộp ĐIỂM bên trái (TN máy chấm sẵn 7đ, Tự luận 3đ, Tổng 10đ)
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = '#222826';
    ctx.lineWidth = 2;
    ctx.fillRect(46, 72, 184, 134);
    ctx.strokeRect(46, 72, 184, 134);

    ctx.fillStyle = '#111817';
    ctx.textAlign = 'center';
    ctx.font = '800 15px "Be Vietnam Pro", sans-serif';
    ctx.fillText('ĐIỂM', 138, 92);
    ctx.textAlign = 'left';

    ctx.font = '600 13px "Lexend", sans-serif';
    ctx.fillStyle = '#2A3532';
    ctx.fillText('Trắc nghiệm:', 56, 118);
    ctx.fillStyle = '#126B46';
    ctx.font = '800 16px "JetBrains Mono", monospace';
    ctx.fillText(`${Number(cardData.mcScore || 5.5).toFixed(2)}/7`, 148, 118);

    ctx.font = '600 13px "Lexend", sans-serif';
    ctx.fillStyle = '#2A3532';
    ctx.fillText('Tự luận:', 56, 148);
    if (cardData.essayScoreText) {
      ctx.fillStyle = '#C91F12';
      ctx.font = '800 16px "JetBrains Mono", monospace';
      ctx.fillText(`${cardData.essayScoreText}/3`, 148, 148);
    } else {
      ctx.fillStyle = '#8C9894';
      ctx.fillText('....... /3', 144, 148);
    }

    ctx.strokeStyle = '#9AA6A2';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(54, 162); ctx.lineTo(222, 162); ctx.stroke();

    ctx.font = '700 13.5px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#111817';
    ctx.fillText('Tổng điểm:', 56, 188);
    if (cardData.totalScoreText) {
      ctx.fillStyle = '#C91F12';
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.fillText(cardData.totalScoreText, 142, 190);
    } else {
      ctx.fillStyle = '#8C9894';
      ctx.font = '600 13px "Lexend", sans-serif';
      ctx.fillText('Chờ chấm TL', 136, 188);
    }

    // Khung thông tin thí sinh ở giữa
    ctx.strokeStyle = '#222826';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(238, 72, 310, 134);
    ctx.fillStyle = '#183E37';
    ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`1. Kỳ thi: Học kỳ ${cardData.semester || 1} • Lớp 11A`, 248, 95);
    ctx.fillStyle = '#111817';
    ctx.font = '800 17px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`2. Họ tên: ${cardData.student || 'Học sinh'}`, 248, 124);
    ctx.font = '600 13.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#334641';
    ctx.fillText(`3. SBD: ${cardData.sbd || '1108'}  |  Mã đề: ${cardData.examCode || '102'}`, 248, 152);
    ctx.fillStyle = '#126B46';
    ctx.font = '700 13px "Lexend", sans-serif';
    ctx.fillText('Máy chấm TN đã quét xong (7,0 điểm)', 248, 180);
    ctx.fillStyle = '#5B6E69';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(cardData.sheetLabel || 'Tờ 1', 248, 198);

    // Cột 7. SBD & 8. Mã đề bên phải (ô tô tròn OMR mini)
    const drawMiniDigitGrid = (gx, gy, cols, title, seed) => {
      ctx.fillStyle = '#111817';
      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      ctx.fillText(title, gx, gy - 4);
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(gx, gy, cols * 14 + 4, 126);
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = gx + 9 + c * 14;
          const cy = gy + 9 + r * 12;
          ctx.beginPath();
          ctx.arc(cx, cy, 4.3, 0, Math.PI * 2);
          if (((seed + c * 3) % 10) === r) {
            ctx.fillStyle = '#1E2428';
            ctx.fill();
          } else {
            ctx.strokeStyle = '#555';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };
    const seedNum = (cardData.omrSeed || 17);
    drawMiniDigitGrid(558, 78, 6, '7. Số báo danh', seedNum);
    drawMiniDigitGrid(656, 78, 3, '8. Mã đề', seedNum + 5);

    // PHẦN I: 4 cột x 5 hàng tiêu biểu (A B C D) mô phỏng phiếu OMR thực tế gọn sắc nét
    ctx.fillStyle = '#111817';
    ctx.font = '800 12px "Be Vietnam Pro", sans-serif';
    ctx.fillText('PHẦN I (Trắc nghiệm nhiều lựa chọn)', 46, 224);
    const colLabels = ['A', 'B', 'C', 'D'];
    for (let blk = 0; blk < 4; blk++) {
      const bx = 46 + blk * 172;
      const by = 230;
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, 162, 106);
      ctx.fillStyle = '#333';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      colLabels.forEach((ch, ci) => ctx.fillText(ch, bx + 38 + ci * 28, by + 12));
      for (let q = 0; q < 5; q++) {
        const qNum = blk * 10 + q + 1;
        const ry = by + 26 + q * 17;
        ctx.fillStyle = '#222';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(String(qNum), bx + 8, ry + 3);
        const pickAns = (seedNum + qNum * 7 + blk * 3) % 4;
        for (let ci = 0; ci < 4; ci++) {
          const cx = bx + 42 + ci * 28;
          ctx.beginPath();
          ctx.arc(cx, ry, 5.2, 0, Math.PI * 2);
          if (ci === pickAns) {
            ctx.fillStyle = '#23282D';
            ctx.fill();
          } else {
            ctx.strokeStyle = '#555';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    // PHẦN II (Đúng / Sai) & PHẦN III (Trả lời ngắn) đặt gọn thành 1 hàng dưới PHẦN I
    ctx.fillStyle = '#111817';
    ctx.font = '800 11.5px "Be Vietnam Pro", sans-serif';
    ctx.fillText('PHẦN II (Đúng / Sai)', 46, 353);
    ctx.fillText('PHẦN III (Trả lời ngắn — Tô số)', 404, 353);

    // 4 khung Đúng/Sai
    for (let k = 0; k < 4; k++) {
      const bx = 46 + k * 87;
      const by = 359;
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(bx, by, 82, 82);
      ctx.fillStyle = '#222';
      ctx.font = '700 10px "Be Vietnam Pro", sans-serif';
      ctx.fillText(`Câu ${k + 1}`, bx + 22, by + 13);
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillText('Đ   S', bx + 32, by + 25);
      ['a', 'b', 'c', 'd'].forEach((lit, ri) => {
        const ry = by + 37 + ri * 12;
        ctx.fillStyle = '#333';
        ctx.fillText(lit, bx + 9, ry + 3);
        const isTrue = ((seedNum + k * 5 + ri * 3) % 2) === 0;
        [0, 1].forEach((opt) => {
          ctx.beginPath();
          ctx.arc(bx + 36 + opt * 24, ry, 4.2, 0, Math.PI * 2);
          if ((opt === 0 && isTrue) || (opt === 1 && !isTrue)) {
            ctx.fillStyle = '#23282D';
            ctx.fill();
          } else {
            ctx.strokeStyle = '#555';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });
      });
    }

    // 4 khung Trả lời ngắn
    for (let k = 0; k < 4; k++) {
      const bx = 404 + k * 82;
      const by = 359;
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(bx, by, 76, 82);
      ctx.fillStyle = '#222';
      ctx.font = '700 10px "Be Vietnam Pro", sans-serif';
      ctx.fillText(`Câu ${k + 1}`, bx + 18, by + 13);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 4; c++) {
          const cx = bx + 14 + c * 16;
          const cy = by + 26 + r * 12;
          ctx.beginPath();
          ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
          if (((seedNum + k * 2 + c * 3) % 5) === r) {
            ctx.fillStyle = '#23282D';
            ctx.fill();
          } else {
            ctx.strokeStyle = '#666';
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }
    }

    // Đường phân cách 50% trang giấy giữa PHẦN TRẮC NGHIỆM (7đ) & PHẦN TỰ LUẬN (3đ)
    ctx.strokeStyle = '#183E37';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(26, 476);
    ctx.lineTo(W - 26, 476);
    ctx.stroke();
  }

  // Vẽ trực tiếp toàn bộ nội dung bài kiểm tra Toán của học sinh LÊN MẶT TỜ GIẤY 3D HD (1024x1280)!
  function updateActivePaper3D(cardData) {
    lastActiveCardData = cardData;
    ensureKatexFontsLoaded();
    if (!activePaperCanvas || !activePaperTex || !activePaperMesh) return;
    activePaperMesh.visible = true;
    activePaperDragX = 0;
    activePaperMesh.position.set(0, isGradingCam ? 1.72 : activePaperBaseY, isGradingCam ? 0.25 : 0.23);
    activePaperMesh.rotation.set(isGradingCam ? 0.56 : 0, 0, 0);

    const ctx = activePaperCanvas.getContext('2d');
    const W = 768;
    const H = 960;
    ctx.save();
    ctx.setTransform(activePaperCanvas.width / W, 0, 0, activePaperCanvas.height / H, 0, 0);

    // Nền giấy kiểm tra sáng rõ, sắc nét, có viền giấy ấm tự nhiên
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#FFFDF8');
    bgGrad.addColorStop(0.55, '#FFFCF4');
    bgGrad.addColorStop(1, '#F6EFE0');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Viền mép giấy sắc nét
    ctx.strokeStyle = '#D3C7AE';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);

    if (cardData.isSemesterExam) {
      // ===== ĐỀ THI CUỐI KỲ: 50% TRÊN PHIẾU OMR TRẮC NGHIỆM (7Đ MÁY CHẤM) + 50% DƯỚI TỰ LUẬN (3Đ GV CHẤM) =====
      drawSemesterOMRTopHalf(ctx, W, cardData);

      // Dòng kẻ ô ly nửa dưới (PHẦN TỰ LUẬN 3 ĐIỂM)
      ctx.strokeStyle = 'rgba(55, 108, 172, 0.16)';
      ctx.lineWidth = 1.6;
      for (let y = 526; y < H - 30; y += 38) {
        ctx.beginPath(); ctx.moveTo(42, y); ctx.lineTo(W - 42, y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(205, 64, 42, 0.42)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(76, 488); ctx.lineTo(76, H - 28); ctx.stroke();

      // Tiêu đề Phần Tự Luận (3 điểm) hỗ trợ LaTeX nội tuyến $...$
      drawMixedLatexLine(ctx, `Tự luận (3đ): ${cardData.prefix || ''}`, 94, 514, 21, '#143831', W - 130);

      drawLatexFormula(ctx, cardData.qTex, W / 2 + 16, 586, 54, '#0E2E27', false, 590);

      // Khung bài làm của học sinh (giao diện như cũ)
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#AEA085';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([10, 7]);
      ctx.fillRect(92, 650, W - 134, 224);
      ctx.strokeRect(92, 650, W - 134, 224);
      ctx.setLineDash([]);

      ctx.fillStyle = '#3C524D';
      ctx.font = '600 21px "Lexend", sans-serif';
      ctx.fillText('Bài làm tự luận của học sinh:', 114, 686);

      if (cardData.scratchTex) {
        drawLatexFormula(ctx, cardData.scratchTex, W / 2 - 110, 782, 46, '#787067', true, 250);
        drawLatexFormula(ctx, cardData.finalTex, W / 2 + 115, 782, 64, '#0D2F73', false, 280);
      } else {
        drawLatexFormula(ctx, cardData.finalTex, W / 2 + 16, 782, 68, '#0D2F73', false, 560);
      }

      ctx.fillStyle = '#6D6253';
      ctx.font = '500 19px "Lexend", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Kéo phải: Đúng (+3đ Tự luận) • Kéo trái: Sai (0đ Tự luận)', W / 2 + 14, H - 36);
      ctx.textAlign = 'left';

      ctx.restore();
      activePaperTex.needsUpdate = true;
      return;
    }

    // Dòng kẻ ô ly vở học sinh rõ nét (Bài kiểm tra thường)
    ctx.strokeStyle = 'rgba(55, 108, 172, 0.16)';
    ctx.lineWidth = 1.8;
    for (let y = 212; y < H - 36; y += 46) {
      ctx.beginPath(); ctx.moveTo(42, y); ctx.lineTo(W - 42, y); ctx.stroke();
    }
    // Lề đỏ dọc bên trái tờ giấy kiểm tra
    ctx.strokeStyle = 'rgba(205, 64, 42, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(82, 40); ctx.lineTo(82, H - 36); ctx.stroke();

    // Header đề bài (Be Vietnam Pro rõ dấu tiếng Việt + JetBrains Mono số tờ)
    ctx.fillStyle = '#143831';
    ctx.font = '700 25px "Be Vietnam Pro", sans-serif';
    ctx.fillText('KIỂM TRA TOÁN • LỚP 11A', 102, 78);

    ctx.fillStyle = '#11221E';
    ctx.font = '800 38px "Be Vietnam Pro", sans-serif';
    ctx.fillText(cardData.student || 'Học sinh', 102, 132);

    ctx.fillStyle = '#4B5E59';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(cardData.sheetLabel || 'Tờ 1', 102, 174);

    // Đường kẻ phân cách header
    ctx.strokeStyle = '#BEB299';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(44, 206); ctx.lineTo(W - 44, 206); ctx.stroke();

    // Ô ĐIỂM viền đỏ góc phải trên tờ giấy 3D!
    ctx.fillStyle = '#FFF6F4';
    ctx.strokeStyle = '#C43422';
    ctx.lineWidth = 4;
    ctx.fillRect(W - 208, 44, 162, 140);
    ctx.strokeRect(W - 208, 44, 162, 140);
    ctx.fillStyle = '#B22E1E';
    ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ĐIỂM', W - 127, 76);
    ctx.textAlign = 'left';

    // Nếu đã chấm -> ghi mực đỏ 10đ hoặc 0đ trực tiếp vào ô ĐIỂM trên texture 3D!
    if (cardData.scoreText) {
      ctx.save();
      ctx.fillStyle = '#C91F12';
      ctx.font = 'italic 800 66px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(cardData.scoreText, W - 127, 152);
      ctx.strokeStyle = '#C91F12';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(W - 182, 166);
      ctx.lineTo(W - 72, 162);
      ctx.stroke();
      ctx.restore();
    }

    // ĐỀ BÀI TOÁN (Chuẩn LaTeX KaTeX Computer Modern — hỗ trợ cả LaTeX nội tuyến $...$ trong lời dẫn!)
    drawMixedLatexLine(ctx, `Đề bài: ${cardData.prefix || ''}`, 102, 266, 23, '#3C524D', W - 144);

    drawLatexFormula(ctx, cardData.qTex, W / 2 + 16, 368, 64, '#0E2E27', false, 590);

    // KHUNG BÀI LÀM CỦA HỌC SINH (Mực xanh bút bi + gạch sửa chân thực!)
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#AEA085';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.fillRect(100, 470, W - 148, 300);
    ctx.strokeRect(100, 470, W - 148, 300);
    ctx.setLineDash([]);

    ctx.fillStyle = '#3C524D';
    ctx.font = '600 24px "Lexend", sans-serif';
    ctx.fillText('Bài làm của học sinh:', 126, 518);

    if (cardData.scratchTex) {
      drawLatexFormula(ctx, cardData.scratchTex, W / 2 - 112, 642, 52, '#787067', true, 250);
      drawLatexFormula(ctx, cardData.finalTex, W / 2 + 118, 642, 74, '#0D2F73', false, 280);
    } else {
      drawLatexFormula(ctx, cardData.finalTex, W / 2 + 18, 642, 80, '#0D2F73', false, 560);
    }

    // Dòng chỉ dẫn nhỏ ngay chân tờ giấy
    ctx.fillStyle = '#6D6253';
    ctx.font = '500 21px "Lexend", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Kéo tờ giấy sang phải (10đ) hoặc trái (0đ)', W / 2 + 16, H - 64);
    ctx.textAlign = 'left';

    ctx.restore();
    activePaperTex.needsUpdate = true;
  }

  function setPaperDragOffset3D(normDx) {
    activePaperDragX = Math.max(-1, Math.min(1, normDx));
  }

  function applyHomeCameraTarget() {
    if (isGradingCam) {
      // Camera đặt cân đối chính giữa nhìn thẳng vào tờ bài được dựng nghiêng 32 độ!
      targetCamPos = { x: 0, y: 4.1, z: 3.5 };
      targetCamLook = { x: 0, y: 1.56, z: 0.22 };
    } else {
      targetCamPos = { ...baseCamPos };
      targetCamLook = { ...baseCamLook };
    }
  }

  function setGradingCamera(enabled) {
    isGradingCam = !!enabled;
    if (currentSceneKey.startsWith('home')) {
      applyHomeCameraTarget();
    }
    resizeToHost();
  }

  // Bước 1: Cây bút đỏ 3D di chuyển tới đúng ô ĐIỂM trên tờ giấy dựng nghiêng!
  function stampScoreOnPaper3D(cardData, scoreText, extraFields) {
    updateActivePaper3D({ ...cardData, scoreText, ...(extraFields || {}) });
    penDipUntil = performance.now() + 260;
    penTargetPos = cardData && cardData.isSemesterExam
      ? { x: -0.45, y: 2.15, z: -0.22 }
      : { x: 0.52, y: 2.24, z: -0.24 };
  }

  // Bước 2: Tờ bài 3D (giữ nguyên texture vừa ghi 10đ/0đ!) từ tư thế dựng nghiêng hạ xuống bay xếp sang chồng Đã chấm bên phải!
  function animatePaperToGradedPile(scoreIs10) {
    if (!scene || !homeGradedGroup) return;
    homeGradedCount++;
    penTargetPos = null;

    // Tạo bản sao texture của đúng tờ bài vừa ghi điểm để đặt lên chồng bên phải!
    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = 320;
    snapCanvas.height = 400;
    if (activePaperCanvas) {
      snapCanvas.getContext('2d').drawImage(activePaperCanvas, 0, 0, 320, 400);
    }
    const snapTex = new THREE.CanvasTexture(snapCanvas);
    const sideMat = new THREE.MeshLambertMaterial({ color: 0xe6decb });
    const topMat = new THREE.MeshBasicMaterial({ map: snapTex, toneMapped: false });

    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.024, 1.44),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    const startY = 1.72 - 1.04;
    sheet.position.set(-1.62, startY, 0.03);
    sheet.rotation.x = 0.56;
    homeGradedGroup.add(sheet);

    // Giữ tối đa 16 tờ mesh trong chồng đã chấm để mượt 60fps
    if (homeGradedGroup.children.length > 16) {
      const oldest = homeGradedGroup.children[0];
      homeGradedGroup.remove(oldest);
      disposeObject(oldest);
    }

    flyingPaper = {
      mesh: sheet,
      startX: -1.62,
      startY,
      startRotX: 0.56,
      startTime: performance.now(),
      targetY: Math.min(16, homeGradedCount) * 0.028,
      targetRotY: (Math.random() - 0.5) * 0.14
    };
  }

  // =========================================================================
  // 3. PHÒNG HỘI ĐỒNG / GIÁO VIÊN RỘNG RÃI (ĐÔNG/ÍT NGƯỜI RANDOM, LAPTOP, TÁN GẪU)
  // =========================================================================
  function buildStaffroom3D(state) {
    const isParentMeeting = state && state.slot === 'sat_afternoon';
    const isSatMeeting = state && state.slot === 'sat_morning' && state.getWeekNumber && state.getWeekNumber() < 4;

    scene.background = new THREE.Color(0xf2ece0);
    ambientLightRef = new THREE.HemisphereLight(0xfffdf7, 0xb8a388, 0.92);
    scene.add(ambientLightRef);
    sunLightRef = new THREE.DirectionalLight(0xfff8e6, 0.85);
    sunLightRef.position.set(-6, 9, 5);
    sunLightRef.castShadow = true;
    scene.add(sunLightRef);

    // Phòng họp / phòng giáo viên RỘNG hơn hẳn (20 x 20)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), makeMat(0xdccbb2, 0.85));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(20, 20, 0xc7b59a, 0xd1bfa4);
    grid.position.y = 0.01;
    scene.add(grid);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6.5, 0.3), makeMat(0xf7f2e7, 0.9));
    backWall.position.set(0, 3.25, -7.2);
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.5, 20), makeMat(0xefe8da, 0.9));
    leftWall.position.set(-8.2, 3.25, 1);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.5, 20), makeMat(0xeae2d2, 0.9));
    rightWall.position.set(8.2, 3.25, 1);
    scene.add(rightWall);

    // Cửa sổ nắng rộng tường trái + Tủ hồ sơ & Bình nước góc phải
    for (let i = 0; i < 3; i++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 2.6), makeMat(0xb6e3ff, 0.2, 0, 0xb6e3ff, 0.3));
      win.position.set(-8.0, 3.2, -4.2 + i * 3.8);
      scene.add(win);
    }
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.1, 2.4), makeMat(0x8f663f, 0.7));
    cabinet.position.set(7.4, 1.55, -5.2);
    scene.add(cabinet);
    const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.6, 0.75), makeMat(0xffffff, 0.4));
    cooler.position.set(7.4, 0.8, -2.6);
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.65, 12), makeMat(0x7ac7f5, 0.2));
    jug.position.set(7.4, 1.9, -2.6);
    scene.add(cooler, jug);

    // Màn chiếu / Bảng tin phòng hội đồng
    const screen = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 0.14), makeMat(0x21544b, 0.45));
    screen.position.set(0, 3.2, -7.0);
    scene.add(screen);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.26, 0.16), makeMat(0xffe380, 0.4));
    bar.position.set(0, 3.7, -6.96);
    scene.add(bar);

    // Bàn dài rộng ở trung tâm
    const table = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 9.2), makeMat(0xc79560, 0.55));
    table.position.set(0, 1.0, -0.8);
    table.receiveShadow = true;
    scene.add(table);

    if (isParentMeeting) {
      principalActor = createCharacter3D({
        shirtColor: 0x3b6e8c,
        tieColor: 0xff844b,
        hairColor: 0x3a2d28,
        seated: true,
        isAdult: true,
        scale: 1.15
      });
      principalActor.group.position.set(0, 0.72, -1.6);
      scene.add(principalActor.group);
    } else {
      // Số lượng đồng nghiệp RANDOM theo ngày (ít người: 3–4 người, đông người/họp: 7–9 người!)
      const seed = (state.day || 1) * 7 + (state.slot === 'sat_morning' ? 5 : 1);
      const allSeats = [
        { x: -2.45, z: -4.2, rot: Math.PI / 2, col: 0xff844b },
        { x: 2.45, z: -4.2, rot: -Math.PI / 2, col: 0x4cc990 },
        { x: -2.45, z: -2.5, rot: Math.PI / 2, col: 0x5a9bd4 },
        { x: 2.45, z: -2.5, rot: -Math.PI / 2, col: 0xe76f51 },
        { x: -2.45, z: -0.8, rot: Math.PI / 2, col: 0x8e7cc3 },
        { x: 2.45, z: -0.8, rot: -Math.PI / 2, col: 0x3d9970 },
        { x: -2.45, z: 0.9, rot: Math.PI / 2, col: 0xd9822b },
        { x: 2.45, z: 0.9, rot: -Math.PI / 2, col: 0x4a7c9b }
      ];

      const crowdCount = isSatMeeting ? 8 : (seed % 3 === 0 ? 3 : seed % 3 === 1 ? 5 : 7);

      if (isSatMeeting || crowdCount >= 6) {
        principalActor = createCharacter3D({
          shirtColor: 0x1b4941,
          tieColor: 0xffc947,
          hairColor: 0x302d30,
          isAdult: true,
          scale: 1.05
        });
        principalActor.group.position.set(0, 0.72, -5.85);
        scene.add(principalActor.group);
      }

      const roles = ['laptop', 'chat', 'laptop', 'chat', 'tea', 'chat', 'laptop', 'tea'];
      for (let i = 0; i < crowdCount; i++) {
        const seat = allSeats[(i + (seed % 2)) % allSeats.length];
        const role = roles[(i + seed) % roles.length];
        const colChar = createCharacter3D({
          shirtColor: seat.col,
          seated: true,
          isAdult: true,
          scale: 0.96
        });
        colChar.group.position.set(seat.x, 0.72, seat.z);
        // Nếu đang tán gẫu thì xoay nhẹ hướng về bạn bên cạnh!
        colChar.group.rotation.y = seat.rot + (role === 'chat' ? (seat.x < 0 ? -0.35 : 0.35) : 0);
        scene.add(colChar.group);

        // Nếu dùng Laptop -> đặt máy tính xách tay 3D mở sáng ngay trước mặt trên bàn!
        if (role === 'laptop') {
          const lapX = seat.x < 0 ? -1.45 : 1.45;
          const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.56), makeMat(0x3a4752, 0.4));
          lapBase.position.set(lapX, 1.11, seat.z);
          const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.38, 0.54), makeMat(0x28323b, 0.4));
          lapLid.position.set(lapX + (seat.x < 0 ? 0.21 : -0.21), 1.3, seat.z);
          const lapScr = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.32, 0.48), makeMat(0xa8e6ff, 0.2, 0, 0x6ec6ff, 0.5));
          lapScr.position.set(lapX + (seat.x < 0 ? 0.19 : -0.19), 1.3, seat.z);
          scene.add(lapBase, lapLid, lapScr);
        } else {
          // Đặt tách trà / sổ trước mặt
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.18, 10), makeMat(0xfffdf7, 0.4));
          cup.position.set(seat.x < 0 ? -1.5 : 1.5, 1.18, seat.z);
          scene.add(cup);
        }

        staffColleagues.push({
          idx: i,
          role,
          worldHeadAnchor: new THREE.Vector3(seat.x, 1.95, seat.z),
          ...colChar
        });
      }
    }

    const nb = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.85), makeMat(0xfffdf7, 0.75));
    nb.position.set(-0.35, 1.13, 2.7);
    scene.add(nb);
    const myCup = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.26, 14), makeMat(0x95d5b2, 0.35));
    myCup.position.set(1.18, 1.23, 2.62);
    scene.add(myCup);

    // ĐIỆN THOẠI SMARTPHONE 3D CỦA GIÁO VIÊN ĐẶT NGAY TRÊN BÀN HỌP PHÒNG GIÁO VIÊN!
    const spGroup = new THREE.Group();
    const spBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.036, 0.62), makeMat(0x1b2026, 0.28, 0.35));
    const spCanvas = document.createElement('canvas');
    spCanvas.width = 256;
    spCanvas.height = 512;
    const spCtx = spCanvas.getContext('2d');
    spCtx.fillStyle = '#0F1A24';
    spCtx.fillRect(0, 0, 256, 512);
    spCtx.fillStyle = '#1E88E5';
    spCtx.fillRect(14, 150, 228, 130);
    spCtx.fillStyle = '#FFFFFF';
    spCtx.font = '800 22px "Be Vietnam Pro", sans-serif';
    spCtx.fillText('Zalo Tổ Toán', 28, 186);
    spCtx.font = '600 17px "Lexend", sans-serif';
    spCtx.fillText('DS phân công', 28, 222);
    spCtx.fillText('Coi thi Học kỳ!', 28, 250);
    const spTex = new THREE.CanvasTexture(spCanvas);
    spTex.minFilter = THREE.LinearFilter;
    spTex.magFilter = THREE.LinearFilter;
    const spScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.54),
      new THREE.MeshBasicMaterial({ map: spTex, toneMapped: false })
    );
    spScreen.rotation.x = -Math.PI / 2;
    spScreen.position.y = 0.02;
    const spNotch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.008, 0.025), makeMat(0x0b0e12, 0.5));
    spNotch.position.set(0, 0.021, -0.24);
    spGroup.add(spBody, spScreen, spNotch);
    spGroup.position.set(0.54, 1.115, 2.72);
    spGroup.rotation.y = -0.14;
    scene.add(spGroup);
    classroomProps.deskPhone = spGroup;
    classroomProps.deskPhoneScr = spScreen;

    baseCamPos = isParentMeeting ? { x: 0, y: 2.55, z: 3.4 } : { x: 0, y: 3.45, z: 5.85 };
    baseCamLook = isParentMeeting ? { x: 0, y: 1.45, z: -1.6 } : { x: 0, y: 1.45, z: -2.5 };
    targetCamPos = { ...baseCamPos };
    targetCamLook = { ...baseCamLook };
  }

  function getStaffColleagueCount() {
    return staffColleagues.length;
  }

  function projectStaffColleaguePct(idx) {
    if (!camera || !staffColleagues[idx]) return { xPct: 50, yPct: 45 };
    const v = staffColleagues[idx].worldHeadAnchor.clone().project(camera);
    return {
      xPct: Math.max(18, Math.min(82, (v.x * 0.5 + 0.5) * 100)),
      yPct: Math.max(16, Math.min(72, (-v.y * 0.5 + 0.5) * 100))
    };
  }

  // =========================================================================
  // 4. SÂN TRƯỜNG 3D NGOÀI TRỜI (HOẠT CẢNH QUÉT SÂN, DỌN CỎ & MINI-GAME!)
  // =========================================================================
  function buildYard3D() {
    scene.background = new THREE.Color(0xbce7ff);
    ambientLightRef = new THREE.HemisphereLight(0xfffdf7, 0x7ab872, 0.95);
    scene.add(ambientLightRef);
    sunLightRef = new THREE.DirectionalLight(0xfff5cf, 1.05);
    sunLightRef.position.set(8, 14, 6);
    sunLightRef.castShadow = true;
    scene.add(sunLightRef);

    // Sân trường lát gạch xám sáng + 2 bãi cỏ xanh hai bên
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), makeMat(0xdcd4c6, 0.9));
    yard.rotation.x = -Math.PI / 2;
    yard.receiveShadow = true;
    scene.add(yard);

    [-6.2, 6.2].forEach((gx) => {
      const grass = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 18), makeMat(0x63b56c, 0.85));
      grass.position.set(gx, 0.04, -1);
      grass.receiveShadow = true;
      scene.add(grass);
    });

    // Dãy phòng học mái ngói đỏ phía xa
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(16, 4.6, 2.2), makeMat(0xf7ebd2, 0.85));
    bldg.position.set(0, 2.3, -9.2);
    scene.add(bldg);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.9, 2.8), makeMat(0xc95238, 0.75));
    roof.position.set(0, 5.0, -9.2);
    scene.add(roof);
    for (let w = -5; w <= 5; w += 2.5) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 0.15), makeMat(0x235c52, 0.5));
      win.position.set(w, 2.7, -8.05);
      scene.add(win);
    }

    // Cây phượng / cây xanh rợp bóng & Thùng rác xanh
    [[-6.5, -5.5], [6.5, -5.5], [-6.8, 1.2], [6.8, 1.2]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.4, 8), makeMat(0x7d5330, 0.85));
      trunk.position.set(tx, 1.2, tz);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.55, 10, 8), makeMat(0x429c5c, 0.75));
      canopy.position.set(tx, 3.1, tz);
      scene.add(trunk, canopy);
    });
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.85, 10), makeMat(0x2e9a6b, 0.5));
    bin.position.set(3.8, 0.42, -5.6);
    scene.add(bin);

    // 8 Học sinh 3D cầm chổi đang quét sân & nhổ cỏ chuyển động liên tục!
    const workerPositions = [
      [-3.4, -3.5], [-1.2, -4.4], [1.4, -4.1], [3.5, -3.2],
      [-3.8, -0.5], [-1.0, -1.2], [1.6, -1.0], [3.6, 0.4]
    ];
    workerPositions.forEach(([wx, wz], idx) => {
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: idx % 2 ? 0x235c52 : 0xe76f51, scale: 0.92 });
      stu.group.position.set(wx, 0.02, wz);
      stu.group.rotation.y = (idx % 2 === 0 ? 0.5 : -0.5);

      // Gắn cây chổi 3D vào tay phải học sinh!
      const broom = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.25, 6), makeMat(0x9c6b3b));
      stick.position.y = -0.35;
      const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 6), makeMat(0xe5b84b));
      bristles.position.y = -1.0;
      broom.add(stick, bristles);
      broom.position.set(0, -0.25, 0.14);
      broom.rotation.x = 0.55;
      stu.rightArm.add(broom);

      scene.add(stu.group);
      yardWorkers.push({ stu, baseX: wx, baseZ: wz, phase: idx * 1.1 });
    });

    // 9 vị trí rác / lá rụng / cỏ dại trên sân trường cho mini-game!
    yardSpots = [
      { x: -3.6, y: 0.25, z: -3.2 }, { x: 0.0, y: 0.25, z: -3.8 }, { x: 3.4, y: 0.25, z: -3.0 },
      { x: -4.2, y: 0.25, z: -0.6 }, { x: -0.8, y: 0.25, z: -1.1 }, { x: 2.2, y: 0.25, z: -0.9 },
      { x: -2.8, y: 0.25, z: 1.6 },  { x: 0.4, y: 0.25, z: 1.8 },  { x: 3.3, y: 0.25, z: 1.4 }
    ];

    baseCamPos = { x: 0, y: 5.2, z: 7.4 };
    baseCamLook = { x: 0, y: 0.6, z: -1.8 };
    targetCamPos = { ...baseCamPos };
    targetCamLook = { ...baseCamLook };
  }

  function projectYardSpotPct(idx) {
    if (!camera || !yardSpots[idx]) return { xPct: 50, yPct: 50 };
    const p = yardSpots[idx];
    const v = new THREE.Vector3(p.x, p.y, p.z).project(camera);
    return {
      xPct: Math.max(14, Math.min(86, (v.x * 0.5 + 0.5) * 100)),
      yPct: Math.max(20, Math.min(82, (-v.y * 0.5 + 0.5) * 100))
    };
  }

  // =========================================================================
  // 5. DẠY THÊM & CUỐI TUẦN CHILL
  // =========================================================================
  function buildTutoring3D() {
    scene.background = new THREE.Color(0x1b2e36);
    ambientLightRef = new THREE.HemisphereLight(0xffe9c2, 0x1d2b30, 0.7);
    scene.add(ambientLightRef);
    const pendantLight = new THREE.PointLight(0xffd782, 2.2, 12);
    pendantLight.position.set(0, 3.4, -0.5);
    pendantLight.castShadow = true;
    scene.add(pendantLight);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.3), makeMat(0x243b45, 0.9));
    wall.position.set(0, 2.8, -3.8);
    scene.add(wall);
    const wb = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.0, 0.12), makeMat(0xfffdf7, 0.4));
    wb.position.set(0, 2.95, -3.6);
    scene.add(wb);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.45, 16), makeMat(0xff844b, 0.4, 0, 0xff9a4d, 0.3));
    lampShade.position.set(0, 3.85, -0.5);
    scene.add(lampShade);

    const table = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 2.8), makeMat(0xd4a373, 0.55));
    table.position.set(0, 0.95, 0.3);
    table.receiveShadow = true;
    scene.add(table);

    [-1.7, -0.85, 0, 0.85, 1.7].forEach((sx, idx) => {
      const stu = createCharacter3D({
        shirtColor: [0x4cc990, 0xffd15c, 0xff844b, 0x73c2fb, 0xffffff][idx],
        seated: true,
        scale: 0.95
      });
      stu.group.position.set(sx, 0.65, -1.35);
      scene.add(stu.group);
      classroomStudents.push({ deskIdx: idx, side: 0, worldHeadAnchor: new THREE.Vector3(sx, 1.85, -1.35), ...stu, animState: 'idle' });
    });

    baseCamPos = { x: 0, y: 2.65, z: 3.35 };
    baseCamLook = { x: 0, y: 1.5, z: -1.6 };
    targetCamPos = { ...baseCamPos };
    targetCamLook = { ...baseCamLook };
  }

  function buildChill3D() {
    scene.background = new THREE.Color(0xffe7bd);
    ambientLightRef = new THREE.HemisphereLight(0xfff7dc, 0xe8b888, 1.0);
    scene.add(ambientLightRef);
    sunLightRef = new THREE.DirectionalLight(0xfff0ba, 1.1);
    sunLightRef.position.set(4, 7, -3);
    scene.add(sunLightRef);

    [[-2.2, 3.6, -5], [0.8, 4.1, -6.2], [2.8, 3.3, -4.8]].forEach(([cx, cy, cz]) => {
      const cg = new THREE.Group();
      cg.position.set(cx, cy, cz);
      const m = makeMat(0xffffff, 0.9);
      cg.add(new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), m));
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), m);
      c2.position.set(0.55, -0.1, 0);
      cg.add(c2);
      scene.add(cg);
      clouds.push(cg);
    });

    const rail = new THREE.Mesh(new THREE.BoxGeometry(10, 0.14, 0.14), makeMat(0xffffff, 0.5));
    rail.position.set(0, 1.8, -2.4);
    scene.add(rail);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.65, 0.16, 28), makeMat(0xe3bc8e, 0.55));
    table.position.set(0, 0.85, 0.45);
    scene.add(table);

    const playerBox = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 0.9), makeMat(0x235c52, 0.45));
    playerBox.position.set(-0.68, 1.02, 0.32);
    scene.add(playerBox);
    vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24), makeMat(0x1f2428, 0.25, 0.3));
    vinylDisc.position.set(-0.68, 1.13, 0.32);
    vinylDisc.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), makeMat(0xff844b, 0.4)));
    scene.add(vinylDisc);

    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.42, 18), makeMat(0xff844b, 0.35));
    mug.position.set(0.68, 1.14, 0.52);
    scene.add(mug);
    for (let s = 0; s < 5; s++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), makeMat(0xffffff, 0.9));
      sp.material.transparent = true;
      sp.material.opacity = 0.45;
      sp.position.set(0.68, 1.45 + s * 0.16, 0.52);
      scene.add(sp);
      steamParticles.push({ mesh: sp, baseX: 0.68, baseY: 1.42, baseZ: 0.52, phase: s * 1.2 });
    }

    plantGroup = new THREE.Group();
    plantGroup.position.set(-2.2, 1.2, -1.6);
    plantGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.26, 0.5, 12), makeMat(0xd97a4a, 0.6)));
    for (let i = 0; i < 4; i++) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), makeMat(i % 2 ? 0x4cc990 : 0x2f8f68, 0.55));
      lf.position.set(Math.cos(i * 1.5) * 0.25, 0.45 + i * 0.12, Math.sin(i * 1.5) * 0.25);
      plantGroup.add(lf);
    }
    scene.add(plantGroup);

    baseCamPos = { x: 0, y: 2.35, z: 3.15 };
    baseCamLook = { x: 0, y: 1.35, z: -1.2 };
    targetCamPos = { ...baseCamPos };
    targetCamLook = { ...baseCamLook };
  }

  // =========================================================================
  // HIỆU ỨNG 3D CHO TOÀN BỘ 27/27 SỰ KIỆN ĐẦU BUỔI
  // =========================================================================
  function triggerCutscene(cue) {
    if (!scene || !isAvailable()) return;
    clearFx();
    targetCamPos = { ...baseCamPos };
    targetCamLook = { ...baseCamLook };
    if (isGradingCam && currentSceneKey.startsWith('home')) applyHomeCameraTarget();

    if (!cue || cue === 'idle') {
      activeCutscene = null;
      return;
    }

    const now = performance.now();
    activeCutscene = { type: cue, startedAt: now };
    fxGroup = new THREE.Group();
    scene.add(fxGroup);

    if (cue === 'monitor_walk' || cue === 'student_walk') {
      const actor = createCharacter3D({
        shirtColor: 0xffffff,
        tieColor: cue === 'monitor_walk' ? 0xe76f51 : 0x235c52,
        hairColor: 0x241e20,
        scale: 1.04
      });
      actor.group.position.set(0, 0.02, -3.0);
      scene.add(actor.group);
      animatedActor = { ...actor, startZ: -3.0, endZ: 4.55, startX: 0, endX: 0, duration: 1550 };
      primarySpeakerAnchor = () => new THREE.Vector3(actor.group.position.x, actor.group.position.y + 1.98, actor.group.position.z);
      targetCamPos = { x: 0, y: 3.35, z: 8.1 };
      targetCamLook = { x: 0, y: 1.5, z: 3.4 };
    } else if (cue === 'alumni_walk') {
      // TH8 Mở đầu: Cựu học sinh XÁCH TÚI ĐỰNG HỘP BÁNH bước từ cửa hành lang đi vào lớp, camera xoay theo!
      const alumni = createCharacter3D({
        shirtColor: 0x4cc990,
        pantsColor: 0x1f2f3d,
        tieColor: 0xffe380,
        hairColor: 0x241e20,
        isAdult: true,
        scale: 1.08
      });
      // Túi xách giấy đựng hộp bánh có quai xách cầm trên tay phải!
      const giftBag = new THREE.Group();
      const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.16), makeMat(0xfff1dc, 0.65));
      const bagStripe = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.08, 0.17), makeMat(0xe2713b, 0.5));
      bagStripe.position.y = -0.04;
      const cakeBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.12), makeMat(0xffc947, 0.5));
      cakeBox.position.y = 0.13;
      const cakeRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.15, 0.13), makeMat(0xd44730, 0.45));
      cakeRibbon.position.y = 0.13;
      const handleF = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 6, 12, Math.PI), makeMat(0xd44730, 0.5));
      handleF.position.set(0, 0.15, 0.06);
      const handleB = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 6, 12, Math.PI), makeMat(0xd44730, 0.5));
      handleB.position.set(0, 0.15, -0.06);
      giftBag.add(bagBody, bagStripe, cakeBox, cakeRibbon, handleF, handleB);
      giftBag.position.set(0.02, -0.54, 0.06);
      alumni.rightArm.add(giftBag);

      alumni.group.position.set(7.6, 0.02, 2.25);
      alumni.group.rotation.y = -Math.PI / 2;
      fxGroup.add(alumni.group);
      primarySpeakerAnchor = () => new THREE.Vector3(alumni.group.position.x, alumni.group.position.y + 2.08, alumni.group.position.z);

      targetCamPos = { x: 1.0, y: 3.35, z: 7.9 };
      targetCamLook = { x: 5.5, y: 1.55, z: 2.25 };
      fxAnimFn = (t) => {
        const wp = t * 9.5;
        if (t < 1.15) {
          // Bước từ ngoài hành lang qua cửa lớp vào lối đi trước bàn đầu
          const u = t / 1.15;
          alumni.group.position.set(7.6 - 3.2 * u, 0.02, 2.25 + 1.25 * u);
          alumni.group.rotation.y = -Math.PI / 2;
          alumni.leftLeg.rotation.x = Math.sin(wp) * 0.55;
          alumni.rightLeg.rotation.x = -Math.sin(wp) * 0.55;
          alumni.leftArm.rotation.x = -Math.sin(wp) * 0.35;
          alumni.rightArm.rotation.x = -0.35 + Math.sin(wp) * 0.1;
        } else if (t < 2.45) {
          // Đi ngang dọc lối đi trước bục giảng về giữa lớp (không đi xuyên qua HS!)
          const u = (t - 1.15) / 1.3;
          alumni.group.position.set(4.4 - 4.4 * u, 0.02, 3.5 + 0.9 * u);
          alumni.group.rotation.y = -Math.PI / 2;
          alumni.leftLeg.rotation.x = Math.sin(wp) * 0.55;
          alumni.rightLeg.rotation.x = -Math.sin(wp) * 0.55;
          alumni.leftArm.rotation.x = -Math.sin(wp) * 0.35;
          alumni.rightArm.rotation.x = -0.35 + Math.sin(wp) * 0.1;
        } else {
          // Đứng trước bàn giáo viên, quay mặt chào và đưa nhẹ túi bánh lên!
          alumni.group.position.set(0, 0.02, 4.4);
          alumni.group.rotation.y += (0 - alumni.group.rotation.y) * 0.16;
          alumni.leftLeg.rotation.x *= 0.82;
          alumni.rightLeg.rotation.x *= 0.82;
          alumni.rightArm.rotation.x += (-0.95 - alumni.rightArm.rotation.x) * 0.14;
          alumni.leftArm.rotation.x = -2.1 + Math.sin(t * 5) * 0.22;
        }
        // Camera lia theo Cựu học sinh từ cửa hành lang về tận bàn giáo viên!
        targetCamPos = { x: alumni.group.position.x * 0.2, y: 3.3, z: 8.1 };
        targetCamLook = { x: alumni.group.position.x * 0.85, y: 1.55, z: alumni.group.position.z };
      };
    } else if (cue === 'hallway_peek') {
      const actor = createCharacter3D({ shirtColor: 0x264653, tieColor: 0xffc947, isAdult: true, scale: 1.08 });
      actor.group.position.set(7.4, 0.02, 2.25);
      actor.group.rotation.y = -Math.PI / 2;
      scene.add(actor.group);
      animatedActor = { ...actor, startX: 7.4, endX: 5.2, startZ: 2.25, endZ: 2.25, duration: 1250 };
      primarySpeakerAnchor = () => new THREE.Vector3(actor.group.position.x, actor.group.position.y + 2.08, actor.group.position.z);
      targetCamPos = { x: 1.1, y: 3.45, z: 7.8 };
      targetCamLook = { x: 3.8, y: 1.55, z: 2.0 };
    } else if (cue === 'vp_walk_hallway') {
      // TH4 Mở đầu: Xoay cam về phía hành lang thấy Thầy Hiệu phó đi ngang qua rồi dừng nhìn vào lớp!
      const vp = createCharacter3D({ shirtColor: 0x1d3b4a, pantsColor: 0x18222a, tieColor: 0xffc947, hairColor: 0x353133, isAdult: true, scale: 1.1 });
      vp.group.position.set(7.45, 0.02, -2.8);
      vp.group.rotation.y = 0; // Đi dọc hành lang về phía +Z
      fxGroup.add(vp.group);
      primarySpeakerAnchor = () => new THREE.Vector3(vp.group.position.x, vp.group.position.y + 2.1, vp.group.position.z);
      targetCamPos = { x: 1.5, y: 3.15, z: 6.2 };
      targetCamLook = { x: 7.0, y: 1.55, z: 2.15 };
      fxAnimFn = (t) => {
        const p = Math.min(1, t / 2.2);
        const ease = 1 - Math.pow(1 - p, 2);
        vp.group.position.z = -2.8 + 5.05 * ease;
        if (p < 0.96) {
          const wp = t * 8;
          vp.leftLeg.rotation.x = Math.sin(wp) * 0.55;
          vp.rightLeg.rotation.x = -Math.sin(wp) * 0.55;
          vp.leftArm.rotation.x = -Math.sin(wp) * 0.4;
          vp.rightArm.rotation.x = Math.sin(wp) * 0.4;
        } else {
          vp.leftLeg.rotation.x *= 0.85;
          vp.rightLeg.rotation.x *= 0.85;
          vp.group.rotation.y += (-Math.PI / 2 - vp.group.rotation.y) * 0.14;
          vp.head.rotation.y = Math.sin(t * 2) * 0.22;
        }
      };
    } else if (cue === 'vp_greet') {
      // TH4 PA1: GV chủ động chào hỏi BGH; Thầy Hiệu phó đứng hành lang mỉm cười gật đầu hài lòng!
      const vp = createCharacter3D({ shirtColor: 0x1d3b4a, pantsColor: 0x18222a, tieColor: 0xffc947, hairColor: 0x353133, isAdult: true, scale: 1.1 });
      vp.group.position.set(6.95, 0.02, 2.25);
      vp.group.rotation.y = -Math.PI / 2;
      fxGroup.add(vp.group);
      primarySpeakerAnchor = new THREE.Vector3(4.2, 2.2, 3.6);
      targetCamPos = { x: 0.9, y: 3.25, z: 6.9 };
      targetCamLook = { x: 5.1, y: 1.55, z: 2.15 };
      fxAnimFn = (t) => {
        vp.head.rotation.x = Math.sin(t * 3.2) * 0.14;
        vp.rightArm.rotation.x = -0.35 + Math.sin(t * 2.5) * 0.12;
      };
    } else if (cue === 'student_board_write') {
      // TH4 PA2 & TH7: HS cao đứng trên bục giảng, tay phải cầm viên phấn trắng dài vươn lên viết thật trên bảng xanh!
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x235c52, hairColor: 0x221d1f, scale: 1.32 });
      stu.group.position.set(1.75, 0.62, 8.28);
      stu.group.rotation.y = 0; // Quay mặt vào bảng (+Z)
      // Bàn tay + viên phấn trắng nổi bật vươn thẳng lên mặt bảng
      const chalkHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), makeMat(0xffd7b5, 0.7));
      chalkHand.position.set(0, -0.36, 0.06);
      const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 8), makeMat(0xffffff, 0.9, 0, 0xffffff, 0.3));
      chalk.position.set(0, -0.36, 0.18);
      chalk.rotation.x = Math.PI / 2;
      stu.rightArm.add(chalkHand, chalk);
      fxGroup.add(stu.group);
      primarySpeakerAnchor = () => new THREE.Vector3(stu.group.position.x, stu.group.position.y + 2.4, stu.group.position.z);
      drawBlackboard('student_math', 0.02);
      targetCamPos = { x: 0.05, y: 2.85, z: 3.85 };
      targetCamLook = { x: 0, y: 2.6, z: 8.85 };
      fxAnimFn = (t) => {
        const prog = Math.min(1, t / 3.8);
        drawBlackboard('student_math', prog);
        const lineIdx = Math.min(4, Math.floor(prog * 5));
        const inLine = (prog * 5) % 1;
        // Chạy từ TRÁI (+X) sang PHẢI (-X) trùng khớp hoàn toàn với chiều chữ viết trên bảng!
        stu.group.position.x = 1.95 - inLine * 3.2;
        stu.rightArm.rotation.x = -2.35 + lineIdx * 0.14 + Math.sin(t * 16) * 0.08;
        stu.rightArm.rotation.z = Math.cos(t * 14) * 0.07;
      };
    } else if (cue === 'submit_snack') {
      // TH2 PA2: Học sinh bàn cuối đi thẳng dọc lối đi giữa lên nộp bịch bánh tráng lên bàn giáo viên!
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0xe76f51, scale: 1.02 });
      const snackBag = new THREE.Group();
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.14), makeMat(0xff8a3d, 0.55));
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.15), makeMat(0xffe066, 0.45));
      snackBag.add(bag, stripe);
      snackBag.position.set(0.06, 1.02, 0.34);
      stu.group.add(snackBag);
      stu.group.position.set(0, 0.02, -3.5);
      fxGroup.add(stu.group);
      primarySpeakerAnchor = () => new THREE.Vector3(stu.group.position.x, stu.group.position.y + 2.0, stu.group.position.z);
      let placed = false;
      targetCamPos = { x: 0.25, y: 3.35, z: 8.2 };
      targetCamLook = { x: 0, y: 1.55, z: 4.5 };
      fxAnimFn = (t) => {
        const p = Math.min(1, t / 1.9);
        const ease = 1 - Math.pow(1 - p, 2);
        stu.group.position.z = -3.5 + 8.9 * ease;
        stu.group.position.x = 0;
        if (p < 0.95) {
          const wp = t * 9;
          stu.leftLeg.rotation.x = Math.sin(wp) * 0.55;
          stu.rightLeg.rotation.x = -Math.sin(wp) * 0.55;
          stu.leftArm.rotation.x = -0.75;
          stu.rightArm.rotation.x = -0.75;
        } else {
          stu.leftLeg.rotation.x *= 0.85;
          stu.rightLeg.rotation.x *= 0.85;
          if (!placed) {
            placed = true;
            stu.group.remove(snackBag);
            snackBag.position.set(0.28, 1.76, 6.62);
            snackBag.rotation.x = Math.PI / 2;
            fxGroup.add(snackBag);
          }
          stu.head.rotation.x = 0.28; // Cúi đầu ngại ngùng nộp đồ ăn
          stu.leftArm.rotation.x *= 0.88;
          stu.rightArm.rotation.x *= 0.88;
        }
      };
    } else if (cue === 'milktea_ask') {
      // TH5 Mở đầu: HS đứng dậy từ bàn giơ tay xin ra cổng lấy trà sữa!
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x3b6e8c, scale: 1.0 });
      stu.group.position.set(1.35, 0.02, 2.35);
      fxGroup.add(stu.group);
      primarySpeakerAnchor = new THREE.Vector3(1.35, 2.0, 2.35);
      targetCamPos = { x: 0.5, y: 3.5, z: 8.0 };
      targetCamLook = { x: 1.35, y: 1.45, z: 1.8 };
      fxAnimFn = (t) => {
        stu.rightArm.rotation.x = -2.7 + Math.sin(t * 6) * 0.16;
        stu.head.rotation.x = -0.1;
      };
    } else if (cue === 'milktea_back') {
      // TH5 PA1: HS bưng khay 5 ly trà sữa đi VUÔNG GÓC theo lối đi (Cửa -> Lối trước -> Lối giữa xuống cuối lớp -> Rẽ trái bàn cuối -> Quay lại lối giữa về chỗ)!
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x3b6e8c, scale: 1.0 });
      const tray = new THREE.Group();
      tray.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.36), makeMat(0xe8d5b7, 0.6)));
      const cupCols = [0xf5d6a7, 0xb7e4c7, 0xffcad4, 0xf5d6a7, 0xffe599];
      for (let c = 0; c < 5; c++) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.17, 10), makeMat(cupCols[c], 0.35));
        cup.position.set(-0.22 + c * 0.11, 0.1, (c % 2 === 0 ? -0.05 : 0.05));
        const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.12, 6), makeMat(0x235c52, 0.5));
        straw.position.set(cup.position.x, 0.21, cup.position.z);
        tray.add(cup, straw);
      }
      tray.position.set(0, 0.98, 0.38);
      stu.group.add(tray);
      stu.group.position.set(6.0, 0.02, 2.25);
      fxGroup.add(stu.group);
      primarySpeakerAnchor = () => new THREE.Vector3(stu.group.position.x, stu.group.position.y + 2.0, stu.group.position.z);
      let dropped = false;
      targetCamPos = { x: -0.25, y: 4.05, z: 8.2 };
      targetCamLook = { x: -1.1, y: 1.0, z: -2.4 };
      fxAnimFn = (t) => {
        const wp = t * 9.5;
        const setWalk = () => {
          stu.leftLeg.rotation.x = Math.sin(wp) * 0.55;
          stu.rightLeg.rotation.x = -Math.sin(wp) * 0.55;
        };
        if (t < 0.7) {
          // Chặng 1: Từ cửa bước vuông góc lên lối đi phía trước dãy bàn đầu (z = 3.35)
          const u = t / 0.7;
          stu.group.position.set(6.0 - 1.4 * u, 0.02, 2.25 + 1.1 * u);
          stu.group.rotation.y = -Math.PI / 2;
          setWalk();
          stu.leftArm.rotation.x = -0.85; stu.rightArm.rotation.x = -0.85;
        } else if (t < 1.8) {
          // Chặng 2: Đi ngang dọc lối trước đến đúng lối đi giữa (x = 0, z = 3.35)
          const u = (t - 0.7) / 1.1;
          stu.group.position.set(4.6 * (1 - u), 0.02, 3.35);
          stu.group.rotation.y = -Math.PI / 2;
          setWalk();
          stu.leftArm.rotation.x = -0.85; stu.rightArm.rotation.x = -0.85;
        } else if (t < 3.55) {
          // Chặng 3: Rẽ vuông góc 90° đi THẲNG xuống lối giữa ra tận sau dãy bàn cuối (x = 0, z = -5.75)
          const u = (t - 1.8) / 1.75;
          stu.group.position.set(0, 0.02, 3.35 - 9.1 * u);
          stu.group.rotation.y = Math.PI;
          setWalk();
          stu.leftArm.rotation.x = -0.85; stu.rightArm.rotation.x = -0.85;
        } else if (t < 4.65) {
          // Chặng 4: Rẽ vuông góc 90° sang TRÁI dọc hành lang cuối lớp tới bàn góc (-3.7, -5.75)
          const u = (t - 3.55) / 1.1;
          stu.group.position.set(-3.7 * u, 0.02, -5.75);
          stu.group.rotation.y = -Math.PI / 2;
          setWalk();
          stu.leftArm.rotation.x = -0.85; stu.rightArm.rotation.x = -0.85;
        } else if (t < 5.15) {
          // Chặng 5: Đặt khay trà sữa lên bàn góc cuối lớp
          if (!dropped) {
            dropped = true;
            stu.group.remove(tray);
            tray.position.set(-4.35, 0.79, -6.25);
            fxGroup.add(tray);
          }
          stu.leftLeg.rotation.x *= 0.8; stu.rightLeg.rotation.x *= 0.8;
          stu.leftArm.rotation.x *= 0.85; stu.rightArm.rotation.x *= 0.85;
        } else if (t < 6.15) {
          // Chặng 6: Quay lại đi vuông góc sang phải về lối đi giữa (x = 0, z = -5.75)
          const u = (t - 5.15) / 1.0;
          stu.group.position.set(-3.7 * (1 - u), 0.02, -5.75);
          stu.group.rotation.y = Math.PI / 2;
          setWalk();
        } else {
          // Chặng 7: Rẽ vuông góc đi THẲNG lên lối giữa về lại dãy bàn đầu!
          const u = Math.min(1, (t - 6.15) / 1.45);
          stu.group.position.set(0, 0.02, -5.75 + 7.7 * u);
          stu.group.rotation.y = 0;
          if (u < 1) setWalk();
          else { stu.leftLeg.rotation.x = 0; stu.rightLeg.rotation.x = 0; }
        }
      };
    } else if (cue === 'power_outage') {
      // TH3 Cúp điện: Quạt trần dừng, HS lấy quạt giấy phe phẩy & quạt cầm tay mini + bong bóng than nóng!
      powerOut = true;
      const waves = [];
      for (let i = 0; i < 8; i++) {
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), makeMat(0xff9a62, 0.8));
        w.material.transparent = true;
        w.material.opacity = 0.24;
        w.position.set(-2.4 + (i % 4) * 1.6, 1.3 + Math.random(), -1.5 + Math.floor(i / 4) * 2.5);
        fxGroup.add(w);
        waves.push({ m: w, phase: i * 0.9 });
      }
      // Gắn quạt giấy & quạt cầm tay mini vào tay 10 học sinh ngồi trong lớp!
      const fanProps = [];
      const fanColors = [0xff844b, 0x6ec6ff, 0x95d5b2, 0xffd166, 0xf4a261];
      for (let k = 0; k < Math.min(classroomStudents.length, 28); k += 3) {
        const s = classroomStudents[k];
        const isMiniFan = k % 2 === 0;
        const prop = new THREE.Group();
        if (isMiniFan) {
          // Quạt cầm tay mini pastel có cánh quay vù vù!
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.16, 8), makeMat(fanColors[k % 5], 0.4));
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 16), makeMat(fanColors[k % 5], 0.4));
          ring.position.y = 0.15;
          const blades = new THREE.Group();
          blades.position.y = 0.15;
          for (let b = 0; b < 3; b++) {
            const bl = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.01), makeMat(0xffffff, 0.4));
            bl.rotation.z = (b * Math.PI) / 3;
            blades.add(bl);
          }
          prop.add(handle, ring, blades);
          prop.position.set(s.worldHeadAnchor.x + 0.22, s.worldHeadAnchor.y - 0.15, s.worldHeadAnchor.z + 0.18);
          fxGroup.add(prop);
          fanProps.push({ kind: 'mini', group: prop, blades, baseX: prop.position.x, phase: k });
        } else {
          // Quạt giấy / vở phe phẩy mạnh!
          const paperFan = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.02), makeMat(0xfff5d6, 0.75));
          prop.add(paperFan);
          prop.position.set(s.worldHeadAnchor.x + 0.2, s.worldHeadAnchor.y - 0.08, s.worldHeadAnchor.z + 0.2);
          fxGroup.add(prop);
          fanProps.push({ kind: 'paper', group: prop, phase: k });
        }
      }
      // Bong bóng than nóng hiện ngay trên đầu vài học sinh!
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.6, 1.95, 1.3), text: 'Nóng quá thầy/cô ơi!' },
        { worldPos: new THREE.Vector3(1.1, 1.95, 0.1), text: 'May quá có quạt mini!' },
        { worldPos: new THREE.Vector3(2.7, 1.95, 1.5), text: 'Quạt trần tắt rồi, oi quá...' }
      ];
      primarySpeakerAnchor = new THREE.Vector3(0, 1.95, 0.9);
      fxAnimFn = (t) => {
        waves.forEach((w) => { w.m.position.y = 1.2 + ((t * 0.6 + w.phase) % 2.2); });
        fanProps.forEach((fp) => {
          if (fp.kind === 'mini') {
            fp.blades.rotation.z = t * 28;
            fp.group.rotation.z = Math.sin(t * 2.4 + fp.phase) * 0.15;
          } else {
            fp.group.rotation.y = Math.sin(t * 14 + fp.phase) * 0.78;
            fp.group.rotation.z = Math.cos(t * 14 + fp.phase) * 0.35;
          }
        });
      };
    } else if (cue === 'rain_storm') {
      const drops = [];
      for (let i = 0; i < 42; i++) {
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.5, 0.035), makeMat(0x8ed6ff, 0.2, 0, 0x8ed6ff, 0.4));
        d.position.set(-5.7 + Math.random() * 0.6, 1.4 + Math.random() * 3.6, -4.8 + Math.random() * 8.5);
        d.rotation.z = 0.24;
        fxGroup.add(d);
        drops.push(d);
      }
      targetCamPos = { x: -0.7, y: 3.7, z: 8.2 };
      targetCamLook = { x: -3.5, y: 2.1, z: -0.6 };
      primarySpeakerAnchor = new THREE.Vector3(-2.75, 1.85, 1.1);
      fxAnimFn = () => drops.forEach((d) => { d.position.y -= 0.22; if (d.position.y < 1.1) d.position.y = 4.9; });
    } else if (cue === 'rain_close_wipe') {
      // TH6 PA1: Đóng kín 3 cánh cửa sổ bên trái + HS dãy sát cửa sổ đứng dậy cầm khăn lau khô bàn!
      const wipers = [];
      [-2.1, -0.6, 1.2].forEach((wz, idx) => {
        const st = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x235c52, scale: 0.94 });
        st.group.position.set(-4.35, 0.02, wz);
        st.group.rotation.y = -Math.PI / 2;
        const towel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.2), makeMat(0x8ed6ff, 0.85));
        towel.position.set(-2.95, 0.85, wz + 0.15);
        fxGroup.add(st.group, towel);
        wipers.push({ st, towel, baseZ: wz, phase: idx * 1.4 });
      });
      primarySpeakerAnchor = () => new THREE.Vector3(wipers[1].st.group.position.x, 2.02, wipers[1].st.group.position.z);
      targetCamPos = { x: -0.4, y: 3.55, z: 7.4 };
      targetCamLook = { x: -4.2, y: 1.75, z: -0.5 };
      fxAnimFn = (t) => {
        // Cánh cửa sổ đóng kín dần từ 0.55 -> 0
        classroomWindows.forEach((w) => {
          w.rotation.y += (0 - w.rotation.y) * 0.1;
        });
        wipers.forEach((w) => {
          if (t < 1.1) {
            // Đứng quay sang cửa sổ kéo đóng cửa
            w.st.group.rotation.y = -Math.PI / 2;
            w.st.rightArm.rotation.x = -1.6;
          } else {
            // Quay sang bàn cầm khăn lau khô mặt bàn!
            w.st.group.rotation.y = Math.PI / 2;
            w.st.group.position.x += (-3.55 - w.st.group.position.x) * 0.12;
            w.st.rightArm.rotation.x = -0.95 + Math.sin(t * 11 + w.phase) * 0.28;
            w.towel.position.z = w.baseZ + 0.15 + Math.sin(t * 11 + w.phase) * 0.28;
          }
        });
      };
    } else if (cue === 'teacher_parabola') {
      // TH6 PA2: GV đứng cao trên bục giảng cầm phấn vàng vẽ đường cong PARABOL trực tiếp từ trái sang phải!
      const teacher = createCharacter3D({
        shirtColor: 0xe2713b,
        pantsColor: 0x1e3832,
        tieColor: 0xffe380,
        hairColor: 0x262022,
        isAdult: true,
        scale: 1.34
      });
      teacher.group.position.set(1.6, 0.64, 8.26);
      teacher.group.rotation.y = 0; // Quay mặt vẽ lên bảng (+Z)
      const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 8), makeMat(0xffe380, 0.85, 0, 0xffe380, 0.25));
      chalk.position.set(0, -0.36, 0.18);
      chalk.rotation.x = Math.PI / 2;
      teacher.rightArm.add(chalk);
      fxGroup.add(teacher.group);
      primarySpeakerAnchor = () => new THREE.Vector3(teacher.group.position.x, 2.5, teacher.group.position.z);
      drawBlackboard('parabola', 0.02);
      targetCamPos = { x: 0.05, y: 2.88, z: 3.85 };
      targetCamLook = { x: 0, y: 2.6, z: 8.85 };
      fxAnimFn = (t) => {
        const prog = Math.min(1, t / 3.4);
        drawBlackboard('parabola', prog);
        teacher.group.position.x = 1.65 - prog * 3.1;
        teacher.rightArm.rotation.x = -2.35 + Math.sin(t * 10) * 0.2;
        teacher.rightArm.rotation.z = Math.cos(t * 8) * 0.16;
      };
    } else if (cue === 'alumni_present') {
      // TH8 PA2: Góc cam GV ngồi tại bàn GV — bên TRÁI thấy HS cũ thuyết trình, bên PHẢI thấy 1 phần lớp đang nghe!
      const alumni = createCharacter3D({
        shirtColor: 0x4cc990,
        pantsColor: 0x1f2f3d,
        tieColor: 0xffe380,
        hairColor: 0x241e20,
        isAdult: true,
        scale: 1.12
      });
      alumni.group.position.set(-1.45, 0.02, 4.75);
      alumni.group.rotation.y = Math.PI * 0.82; // Quay mặt nhìn xuống lớp học bên dưới
      fxGroup.add(alumni.group);
      primarySpeakerAnchor = new THREE.Vector3(-1.45, 2.25, 4.75);
      // Góc camera ngồi trên bàn GV nhìn chéo: bên trái là HS cũ thuyết trình, bên phải là dãy bàn HS đang nghe!
      targetCamPos = { x: 1.25, y: 2.85, z: 7.55 };
      targetCamLook = { x: -0.25, y: 1.45, z: 1.65 };
      fxAnimFn = (t) => {
        alumni.rightArm.rotation.x = -1.25 + Math.sin(t * 4.5) * 0.45;
        alumni.leftArm.rotation.x = -0.65 + Math.cos(t * 3.8) * 0.25;
        alumni.head.rotation.y = Math.sin(t * 1.8) * 0.35;
      };
    } else if (cue === 'empty_chalk') {
      // TH9 Mở đầu: Hộp phấn trên bàn GV trống rỗng + Lớp phó bước lên báo!
      if (classroomProps.chalkSticksGroup) classroomProps.chalkSticksGroup.visible = false;
      const vpStu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x235c52, scale: 1.02 });
      vpStu.group.position.set(0.55, 0.02, 4.55);
      fxGroup.add(vpStu.group);
      primarySpeakerAnchor = new THREE.Vector3(0.55, 2.02, 4.55);
      targetCamPos = { x: 0.75, y: 3.05, z: 8.1 };
      targetCamLook = { x: 1.35, y: 1.68, z: 6.2 };
      fxAnimFn = (t) => {
        vpStu.rightArm.rotation.x = -1.2 + Math.sin(t * 4) * 0.18;
      };
    } else if (cue === 'borrow_chalk') {
      // TH9 PA1: Lớp phó chạy vuông góc dọc lối trước ra cửa phòng bên, vài giây sau chạy về đặt hộp phấn lên bàn!
      if (classroomProps.chalkSticksGroup) classroomProps.chalkSticksGroup.visible = false;
      const runner = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x235c52, scale: 1.02 });
      const newBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.2), makeMat(0x4cc990, 0.45));
      newBox.position.set(0, 0.96, 0.32);
      newBox.visible = false;
      runner.group.add(newBox);
      runner.group.position.set(0.6, 0.02, 3.65);
      fxGroup.add(runner.group);
      primarySpeakerAnchor = () => new THREE.Vector3(runner.group.position.x, 2.02, runner.group.position.z);
      targetCamPos = { x: 0.8, y: 3.55, z: 8.1 };
      targetCamLook = { x: 3.1, y: 1.5, z: 2.7 };
      fxAnimFn = (t) => {
        const wp = t * 13;
        if (t < 0.85) {
          const u = t / 0.85;
          runner.group.position.set(0.6 + 4.4 * u, 0.02, 3.65);
          runner.group.rotation.y = Math.PI / 2;
          runner.leftLeg.rotation.x = Math.sin(wp) * 0.75;
          runner.rightLeg.rotation.x = -Math.sin(wp) * 0.75;
        } else if (t < 1.35) {
          const u = (t - 0.85) / 0.5;
          runner.group.position.set(5.0 + 3.0 * u, 0.02, 3.65 - 1.4 * u);
          runner.group.rotation.y = Math.PI / 2;
          runner.leftLeg.rotation.x = Math.sin(wp) * 0.75;
          runner.rightLeg.rotation.x = -Math.sin(wp) * 0.75;
        } else if (t < 2.65) {
          runner.group.visible = false;
        } else if (t < 3.25) {
          runner.group.visible = true;
          newBox.visible = true;
          const u = (t - 2.65) / 0.6;
          runner.group.position.set(8.0 - 3.0 * u, 0.02, 2.25 + 1.4 * u);
          runner.group.rotation.y = -Math.PI / 2;
          runner.leftLeg.rotation.x = Math.sin(wp) * 0.75;
          runner.rightLeg.rotation.x = -Math.sin(wp) * 0.75;
          runner.leftArm.rotation.x = -0.8; runner.rightArm.rotation.x = -0.8;
        } else if (t < 4.1) {
          runner.group.visible = true;
          newBox.visible = true;
          const u = (t - 3.25) / 0.85;
          runner.group.position.set(5.0 - 3.4 * u, 0.02, 3.65 + 1.15 * u);
          runner.group.rotation.y = -Math.PI / 2;
          runner.leftLeg.rotation.x = Math.sin(wp) * 0.75;
          runner.rightLeg.rotation.x = -Math.sin(wp) * 0.75;
          runner.leftArm.rotation.x = -0.8; runner.rightArm.rotation.x = -0.8;
        } else {
          runner.group.visible = true;
          newBox.visible = false;
          if (classroomProps.chalkSticksGroup) classroomProps.chalkSticksGroup.visible = true;
          runner.leftLeg.rotation.x = 0; runner.rightLeg.rotation.x = 0;
          runner.group.rotation.y = 0;
        }
      };
    } else if (cue === 'bag_chalk') {
      // TH9 PA2: Lôi hộp phấn màu dự phòng từ trong cặp da GV đặt gọn lên khoảng mặt bàn gỗ TRỐNG (không đè lên sách/laptop)!
      if (classroomProps.chalkSticksGroup) classroomProps.chalkSticksGroup.visible = false;
      const spareBox = new THREE.Group();
      spareBox.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.24), makeMat(0xe2713b, 0.48)));
      [0xffffff, 0xffe380, 0x8ed6ff, 0xff9eb5].forEach((col, i) => {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.16, 6), makeMat(col, 0.85));
        s.position.set(-0.09 + i * 0.06, 0.09, 0);
        spareBox.add(s);
      });
      spareBox.position.set(-2.42, 1.96, 7.06);
      fxGroup.add(spareBox);
      primarySpeakerAnchor = new THREE.Vector3(-2.15, 2.1, 6.55);
      targetCamPos = { x: -1.65, y: 2.95, z: 8.25 };
      targetCamLook = { x: -1.85, y: 1.72, z: 6.72 };
      fxAnimFn = (t) => {
        const p = Math.min(1, t / 1.45);
        const ease = 1 - Math.pow(1 - p, 3);
        // Hạ gọn xuống khoảng trống bên phải chiếc cặp, phía trước cuốn giáo án (z = 6.40) -> Không bao giờ đè đồ khác!
        spareBox.position.x = -2.42 + 0.34 * ease;
        spareBox.position.y = 1.96 - 0.23 * ease + Math.sin(p * Math.PI) * 0.45;
        spareBox.position.z = 7.06 - 0.64 * ease;
        spareBox.rotation.y = ease * 0.18;
      };
    } else if (cue === 'wet_board') {
      // TH16 Mở đầu: Xoay cam lên bảng phấn 3D còn ướt bóng nhẹp!
      drawBlackboard('wet', 0.0);
      targetCamPos = { x: 0, y: 2.8, z: 4.15 };
      targetCamLook = { x: 0, y: 2.6, z: 8.85 };
    } else if (cue === 'oral_quiz_wait') {
      // TH16 PA1: Gọi HS đứng dậy kiểm tra miệng (CHỈ 1 bong bóng hội thoại chính trên đầu HS, không chồng 2 box!)
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x38946e, scale: 1.0 });
      stu.group.position.set(-1.05, 0.02, 0.65);
      fxGroup.add(stu.group);
      primarySpeakerAnchor = new THREE.Vector3(-1.05, 2.02, 0.65);
      targetCamPos = { x: -0.35, y: 3.45, z: 7.7 };
      targetCamLook = { x: -1.05, y: 1.45, z: 0.65 };
      fxAnimFn = (t) => {
        stu.head.rotation.x = Math.sin(t * 5) * 0.1;
        stu.rightArm.rotation.x = -0.55 + Math.sin(t * 4) * 0.18;
      };
    } else if (cue === 'wipe_board_dry') {
      // TH16 PA2: Khăn lau di chuyển từ TRÁI (+2.55) sang PHẢI (-2.55) khớp 100% chiều khô của bảng xanh!
      if (classroomProps.eraserCloth) classroomProps.eraserCloth.visible = false;
      const wipeCloth = new THREE.Group();
      wipeCloth.add(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.08), makeMat(0x8ed6ff, 0.85)));
      wipeCloth.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.1), makeMat(0xffd7b5, 0.75)));
      wipeCloth.position.set(2.55, 2.6, 8.74);
      fxGroup.add(wipeCloth);
      drawBlackboard('wet', 0.0);
      targetCamPos = { x: 0, y: 2.8, z: 4.05 };
      targetCamLook = { x: 0, y: 2.6, z: 8.85 };
      fxAnimFn = (t) => {
        const prog = Math.min(1, t / 2.6);
        drawBlackboard('wet', prog);
        wipeCloth.position.x = 2.55 - prog * 5.1;
        wipeCloth.position.y = 2.6 + Math.sin(t * 14) * 0.65;
        wipeCloth.rotation.z = Math.sin(t * 14) * 0.25;
      };
    } else if (cue === 'big_formula_board') {
      // TH14 PA2: Xoay cam lên bảng phấn xem sơ đồ công thức viết cực to rõ!
      drawBlackboard('big_formula', 1);
      targetCamPos = { x: 0, y: 2.8, z: 4.15 };
      targetCamLook = { x: 0, y: 2.6, z: 8.85 };
    } else if (cue === 'call_hallway_student') {
      // TH15 PA1: Lớp trưởng ra cửa hành lang gọi Tuấn Anh quay vào lớp!
      const mon = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0xe76f51, scale: 1.0 });
      const truant = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x235c52, scale: 1.0 });
      mon.group.position.set(5.4, 0.02, 2.25);
      mon.group.rotation.y = Math.PI / 2;
      truant.group.position.set(8.2, 0.02, 2.25);
      truant.group.rotation.y = -Math.PI / 2;
      fxGroup.add(mon.group, truant.group);
      primarySpeakerAnchor = new THREE.Vector3(5.4, 2.02, 2.25);
      targetCamPos = { x: 0.9, y: 3.4, z: 7.7 };
      targetCamLook = { x: 4.4, y: 1.5, z: 2.2 };
      fxAnimFn = (t) => {
        mon.rightArm.rotation.x = -1.8 + Math.sin(t * 8) * 0.35;
        const p = Math.max(0, Math.min(1, (t - 0.5) / 1.8));
        truant.group.position.x = 8.2 - 4.4 * p;
        if (p > 0 && p < 1) {
          truant.leftLeg.rotation.x = Math.sin(t * 9) * 0.5;
          truant.rightLeg.rotation.x = -Math.sin(t * 9) * 0.5;
        }
      };
    } else if (cue === 'aroma_back') {
      const puffs = [];
      for (let i = 0; i < 14; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.15 + Math.random() * 0.1, 8, 8), makeMat(i % 2 === 0 ? 0xff844b : 0xffe680, 0.8));
        p.material.transparent = true;
        p.material.opacity = 0.6;
        p.position.set(-2.7 + (Math.random() - 0.5) * 0.8, 1.1, -3.1 + (Math.random() - 0.5) * 0.7);
        fxGroup.add(p);
        puffs.push({ m: p, phase: i * 0.55 });
      }
      targetCamPos = { x: -0.5, y: 3.65, z: 8.1 };
      targetCamLook = { x: -2.2, y: 1.4, z: -2.8 };
      primarySpeakerAnchor = new THREE.Vector3(-2.7, 1.9, -3.1);
      fxAnimFn = (t) => puffs.forEach((p) => { const cyc = (t * 0.45 + p.phase) % 1; p.m.position.y = 1.0 + cyc * 2.1; p.m.material.opacity = Math.sin(cyc * Math.PI) * 0.65; });
    } else if (cue === 'window_focus') {
      const tears = [];
      for (let i = 0; i < 5; i++) {
        const tr = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), makeMat(0x6ec6ff, 0.2, 0, 0x6ec6ff, 0.4));
        tr.position.set(-2.75 + (Math.random() - 0.5) * 0.5, 1.8, 0.5);
        fxGroup.add(tr);
        tears.push({ m: tr, phase: i * 0.4 });
      }
      targetCamPos = { x: -0.9, y: 3.4, z: 7.7 };
      targetCamLook = { x: -2.6, y: 1.3, z: 0.4 };
      primarySpeakerAnchor = new THREE.Vector3(-2.75, 1.88, 0.5);
      fxAnimFn = (t) => tears.forEach((tr) => { tr.m.position.y = 2.0 - ((t * 0.8 + tr.phase) % 1) * 0.9; });
    } else if (cue === 'phone_buzz') {
      // TH13: Điện thoại GV thật trên bàn sáng màn hình Zalo, rung lắc & phát vòng sóng thông báo!
      if (classroomProps.deskPhoneScreen) {
        classroomProps.deskPhoneScreen.material.emissive.setHex(0x2ea3ff);
        classroomProps.deskPhoneScreen.material.emissiveIntensity = 0.85;
      }
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 18, 1, true), makeMat(0x4cc990, 0.2, 0, 0x4cc990, 0.85));
      ring.position.set(0.06, 1.74, 6.86);
      fxGroup.add(ring);
      targetCamPos = { x: 0.06, y: 2.95, z: 8.1 };
      targetCamLook = { x: 0.06, y: 1.65, z: 6.45 };
      fxAnimFn = (t) => {
        if (classroomProps.deskPhone) {
          classroomProps.deskPhone.position.x = 0.06 + Math.sin(t * 46) * 0.022;
        }
        const sc = 0.8 + ((t * 1.9) % 1) * 1.35;
        ring.scale.set(sc, 1, sc);
      };
    } else if (cue === 'mic_spark') {
      const mic = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.5, 10), makeMat(0x2b3640, 0.4));
      handle.rotation.z = Math.PI / 2;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), makeMat(0x5a6875, 0.5));
      head.position.x = 0.28;
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), makeMat(0xff3b30, 0.2, 0, 0xff3b30, 1));
      led.position.set(0.05, 0.06, 0);
      mic.add(handle, head, led);
      mic.position.set(0.15, 1.76, 6.55);
      fxGroup.add(mic);
      targetCamPos = { x: 0.1, y: 3.2, z: 8.0 };
      targetCamLook = { x: 0.15, y: 1.6, z: 4.9 };
      fxAnimFn = (t) => { led.visible = Math.floor(t * 6) % 2 === 0; };
    } else if (cue === 'music_waves') {
      // TH19 Mở đầu: Các nốt nhạc vector & chữ cái xì xào vọng từ ngoài cửa lớp kế bên bay vào!
      const items = [
        { txt: '', isMusic: true, bg: '#FFF4E6', fg: '#E2713B' },
        { txt: 'Một, hai, ba!', isMusic: false, bg: '#FFFDF5', fg: '#183E37' },
        { txt: '', isMusic: true, bg: '#FFF9DB', fg: '#D48A00' },
        { txt: 'Xì xào...', isMusic: false, bg: '#EDF7F2', fg: '#21544B' },
        { txt: 'Bước đều nào!', isMusic: false, bg: '#FCE8E4', fg: '#C93A28' },
        { txt: '', isMusic: true, bg: '#E8F4FF', fg: '#1B6EC2' }
      ];
      const floaters = items.map((it, idx) => {
        const sp = makeFloatingNoteSprite(it.txt, it.bg, it.fg, it.isMusic);
        sp.position.set(5.9, 1.7 + (idx % 3) * 0.72, -1.2 + idx * 0.9);
        fxGroup.add(sp);
        return { sp, baseY: 1.65 + (idx % 3) * 0.7, baseZ: -1.1 + idx * 0.85, phase: idx * 0.17 };
      });
      camShake = 0.025;
      targetCamPos = { x: 0.45, y: 3.65, z: 8.1 };
      targetCamLook = { x: 2.8, y: 1.9, z: 1.0 };
      fxAnimFn = (t) => {
        floaters.forEach((f) => {
          const cyc = (t * 0.42 + f.phase) % 1;
          f.sp.position.x = 6.2 - cyc * 6.8;
          f.sp.position.y = f.baseY + Math.sin(t * 4.5 + f.phase * 10) * 0.25;
          f.sp.material.opacity = Math.sin(cyc * Math.PI);
        });
      };
    } else if (cue === 'close_door_quiet') {
      // TH19 PA1: HS bàn gần cửa đứng dậy đi ra đóng sập cửa ra vào (và đóng cửa sổ) chống ồn!
      const closer = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x235c52, scale: 1.0 });
      closer.group.position.set(4.1, 0.02, 2.25);
      closer.group.rotation.y = Math.PI / 2;
      fxGroup.add(closer.group);
      primarySpeakerAnchor = () => new THREE.Vector3(closer.group.position.x, 2.02, closer.group.position.z);
      targetCamPos = { x: 1.1, y: 3.4, z: 7.7 };
      targetCamLook = { x: 4.9, y: 1.65, z: 2.15 };
      fxAnimFn = (t) => {
        if (t < 0.9) {
          const u = t / 0.9;
          closer.group.position.x = 4.1 + 1.65 * u;
          closer.leftLeg.rotation.x = Math.sin(t * 10) * 0.5;
          closer.rightLeg.rotation.x = -Math.sin(t * 10) * 0.5;
        } else {
          closer.leftLeg.rotation.x = 0;
          closer.rightLeg.rotation.x = 0;
          closer.rightArm.rotation.x = -1.45;
          if (classroomProps.doorPivot) {
            classroomProps.doorPivot.rotation.y += (0 - classroomProps.doorPivot.rotation.y) * 0.14;
          }
          classroomWindows.forEach((w) => {
            w.rotation.y += (0 - w.rotation.y) * 0.12;
          });
        }
      };
    } else if (cue === 'projector_no_signal') {
      // TH18 Mở đầu: Xoay cam lên bảng & máy chiếu trên trần — màn chiếu kéo xuống hiện "NO SIGNAL"!
      drawProjectorScreen('no_signal');
      if (classroomProps.projScreen) classroomProps.projScreen.visible = true;
      if (classroomProps.projBeam) classroomProps.projBeam.visible = true;
      if (classroomProps.projLed) {
        classroomProps.projLed.material.color.setHex(0xff844b);
        classroomProps.projLed.material.emissive.setHex(0xff844b);
      }
      targetCamPos = { x: 0.15, y: 2.95, z: 3.55 };
      targetCamLook = { x: 0, y: 2.95, z: 8.8 };
      fxAnimFn = (t) => {
        if (classroomProps.projLed) {
          classroomProps.projLed.visible = Math.floor(t * 5) % 2 === 0;
        }
      };
    } else if (cue === 'teacher_board_pyramid') {
      // TH18 PA1: Cuộn màn chiếu lên, GV cao đứng trên bục cầm thước phấn vẽ hình chóp S.ABCD (SA nét liền, không chữ thừa!)
      if (classroomProps.projScreen) classroomProps.projScreen.visible = false;
      if (classroomProps.projBeam) classroomProps.projBeam.visible = false;
      const teacher = createCharacter3D({
        shirtColor: 0xe2713b,
        pantsColor: 0x1e3832,
        tieColor: 0xffe380,
        hairColor: 0x262022,
        isAdult: true,
        scale: 1.34
      });
      teacher.group.position.set(1.3, 0.64, 8.26);
      teacher.group.rotation.y = 0;
      const ruler = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.03, 3), makeMat(0xffd45e, 0.45));
      ruler.position.set(0, -0.35, 0.12);
      teacher.leftArm.add(ruler);
      const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 8), makeMat(0xffe380, 0.85));
      chalk.position.set(0, -0.36, 0.18);
      chalk.rotation.x = Math.PI / 2;
      teacher.rightArm.add(chalk);
      fxGroup.add(teacher.group);
      drawBlackboard('pyramid', 0.05);
      targetCamPos = { x: 0.05, y: 2.85, z: 3.85 };
      targetCamLook = { x: 0, y: 2.6, z: 8.85 };
      fxAnimFn = (t) => {
        const prog = Math.min(1, t / 2.8);
        drawBlackboard('pyramid', prog);
        teacher.group.position.x = 1.35 - prog * 2.55;
        teacher.rightArm.rotation.x = -2.3 + Math.sin(t * 10) * 0.2;
        teacher.leftArm.rotation.x = -1.75;
      };
    } else if (cue === 'hdmi_fixed') {
      // TH18 PA2: Bạn IT lớp chỉnh dây HDMI xong -> Màn chiếu bật sáng slide Hình chóp 3D đẹp mắt!
      drawProjectorScreen('no_signal');
      if (classroomProps.projScreen) classroomProps.projScreen.visible = true;
      if (classroomProps.projBeam) classroomProps.projBeam.visible = true;
      const itStu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x3b6e8c, scale: 1.0 });
      itStu.group.position.set(-0.85, 0.02, 6.2);
      itStu.group.rotation.y = 0;
      fxGroup.add(itStu.group);
      primarySpeakerAnchor = new THREE.Vector3(-0.85, 2.02, 6.2);
      let switched = false;
      targetCamPos = { x: 0.25, y: 2.9, z: 3.65 };
      targetCamLook = { x: 0, y: 2.85, z: 8.8 };
      fxAnimFn = (t) => {
        if (t < 1.1) {
          itStu.rightArm.rotation.x = -1.1 + Math.sin(t * 12) * 0.2;
        } else if (!switched) {
          switched = true;
          drawProjectorScreen('slide_3d');
          if (classroomProps.projLed) {
            classroomProps.projLed.visible = true;
            classroomProps.projLed.material.color.setHex(0x4cc990);
            classroomProps.projLed.material.emissive.setHex(0x4cc990);
          }
        } else {
          itStu.rightArm.rotation.x = -2.4; // Giơ tay ăn mừng!
        }
      };
    } else if (cue === 'mini_cheatsheet') {
      // TH20 Mở đầu: Nâng tờ công thức mini gấp tư (in chữ siêu nhỏ kẻ bảng chi chít) lên cho GV xem cận cảnh!
      const csCanvas = document.createElement('canvas');
      csCanvas.width = 640;
      csCanvas.height = 800;
      drawMiniCheatsheetTexture(csCanvas);
      const csTex = new THREE.CanvasTexture(csCanvas);
      csTex.generateMipmaps = false;
      csTex.minFilter = THREE.LinearFilter;
      csTex.magFilter = THREE.LinearFilter;

      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 1.92, 0.025),
        [
          makeMat(0xe5decb, 0.8),
          makeMat(0xe5decb, 0.8),
          makeMat(0xe5decb, 0.8),
          makeMat(0xe5decb, 0.8),
          new THREE.MeshBasicMaterial({ map: csTex }),
          makeMat(0xf4efe0, 0.8)
        ]
      );
      sheet.position.set(0, 2.75, 5.45);
      sheet.rotation.x = -0.18;
      fxGroup.add(sheet);
      targetCamPos = { x: 0, y: 3.05, z: 7.75 };
      targetCamLook = { x: 0, y: 2.65, z: 5.45 };
      fxAnimFn = (t) => {
        sheet.position.y = 2.72 + Math.sin(t * 2.6) * 0.05;
        sheet.rotation.y = Math.sin(t * 1.4) * 0.07;
      };
    } else if (cue === 'sketch_focus') {
      // TH17: Minh họa thật trang vở vẽ Chibi Thầy/Cô Toán cầm thước ê-ke của họa sĩ bàn 3!
      const skCanvas = document.createElement('canvas');
      skCanvas.width = 512;
      skCanvas.height = 640;
      drawChibiSketchTexture(skCanvas);
      const skTex = new THREE.CanvasTexture(skCanvas);
      skTex.generateMipmaps = false;
      skTex.minFilter = THREE.LinearFilter;
      skTex.magFilter = THREE.LinearFilter;

      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(1.48, 1.85, 0.03),
        [
          makeMat(0xe5decb, 0.8),
          makeMat(0xe5decb, 0.8),
          makeMat(0xe5decb, 0.8),
          makeMat(0xe5decb, 0.8),
          new THREE.MeshBasicMaterial({ map: skTex }),
          makeMat(0xf4efe0, 0.8)
        ]
      );
      sheet.position.set(-0.35, 2.75, 5.35);
      sheet.rotation.x = -0.16;
      fxGroup.add(sheet);
      targetCamPos = { x: -0.35, y: 3.05, z: 7.65 };
      targetCamLook = { x: -0.35, y: 2.65, z: 5.35 };
      fxAnimFn = (t) => {
        sheet.position.y = 2.72 + Math.sin(t * 2.8) * 0.06;
        sheet.rotation.y = Math.sin(t * 1.6) * 0.09;
      };
    } else if (cue === 'mid_paper_plane') {
      // SỰ CỐ GIỮA GIỜ TH1: Máy bay giấy ORIGAMI tam giác nhọn đúng chuẩn lớp học bay cong vèo đáp xuống giữa bàn đầu Tổ 2 & Tổ 3!
      const planeGroup = new THREE.Group();
      const topPaperMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide });
      const foldPaperMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.8, side: THREE.DoubleSide });
      const makeTriMesh = (pts, mat) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        g.computeVertexNormals();
        return new THREE.Mesh(g, mat);
      };
      // Mũi nhọn ở +Z = 0.44, hai cánh tam giác vát gọn về -Z = -0.34, sống gập chữ V ở giữa!
      const wingL = makeTriMesh([0, 0.01, 0.44,  -0.3, 0.06, -0.34,  -0.055, 0.01, -0.30], topPaperMat);
      const wingR = makeTriMesh([0, 0.01, 0.44,   0.055, 0.01, -0.30,   0.3, 0.06, -0.34], topPaperMat);
      const keelL = makeTriMesh([0, 0.01, 0.44,  -0.055, 0.01, -0.30,   0, -0.11, -0.28], foldPaperMat);
      const keelR = makeTriMesh([0, 0.01, 0.44,   0, -0.11, -0.28,   0.055, 0.01, -0.30], foldPaperMat);
      planeGroup.add(wingL, wingR, keelL, keelR);
      planeGroup.position.set(2.6, 1.55, -3.2);
      fxGroup.add(planeGroup);

      // Tạo đường vệt trắng mờ theo quỹ đạo bay cong
      const trailDots = [];
      for (let d = 0; d < 10; d++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), makeMat(0xffffff, 0.9));
        dot.material.transparent = true;
        dot.material.opacity = 0;
        fxGroup.add(dot);
        trailDots.push(dot);
      }

      targetCamPos = { x: 0.2, y: 3.7, z: 7.8 };
      targetCamLook = { x: 0.1, y: 1.15, z: 1.2 };
      const getPlanePos = (u) => {
        // Quỹ đạo cong chữ S từ cuối lớp (2.6, 1.55, -3.2) đáp xuống giữa bàn đầu Tổ 2 & Tổ 3 (0.0, 0.08, 1.9)!
        const x = 2.6 * (1 - u) - Math.sin(u * Math.PI) * 1.85;
        const y = 1.55 * (1 - u) + 0.08 * u + Math.sin(u * Math.PI) * 1.95;
        const z = -3.2 + 5.1 * u;
        return new THREE.Vector3(x, y, z);
      };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 1.85);
        const cur = getPlanePos(u);
        planeGroup.position.copy(cur);
        if (u < 0.99) {
          const nxt = getPlanePos(Math.min(1, u + 0.04));
          planeGroup.lookAt(nxt);
          planeGroup.rotation.z += Math.sin(u * Math.PI * 2) * 0.55;
        } else {
          planeGroup.rotation.set(0.05, 0.35, 0.12);
        }
        trailDots.forEach((dot, idx) => {
          const du = Math.max(0, u - (idx + 1) * 0.055);
          dot.position.copy(getPlanePos(du));
          dot.material.opacity = u < 0.98 && du > 0 ? Math.max(0, 0.45 - idx * 0.04) : 0;
        });
      };
    } else if (
      cue === 'mid_suspect_phone' || cue === 'mid_suspect_copy' || cue === 'mid_suspect_note' ||
      cue === 'mid_suspect_dizzy' || cue === 'mid_suspect_earbud' ||
      cue === 'mid_suspect_snack' || cue === 'mid_suspect_comic' || cue === 'mid_suspect_nosebleed' ||
      cue === 'mid_suspect_rubik' || cue === 'mid_suspect_mirror'
    ) {
      // MỌI TÌNH HUỐNG CÓ DẤU (!) ĐỀU CHỌN NGẪU NHIÊN 1 HỌC SINH KHÁC NHAU MỖI LẦN!
      let pool = classroomStudents.filter((s) => `${s.deskIdx}-${s.side}` !== lastSuspectKey);
      if (cue === 'mid_suspect_dizzy') {
        const backPool = pool.filter((s) => (s.rowIdx || 0) >= 3);
        if (backPool.length) pool = backPool;
      } else if (cue === 'mid_suspect_nosebleed') {
        const frontPool = pool.filter((s) => (s.rowIdx || 0) <= 1);
        if (frontPool.length) pool = frontPool;
      }
      if (!pool.length) pool = classroomStudents;
      const stu = pool[Math.floor(Math.random() * pool.length)];
      if (stu) {
        lastSuspectKey = `${stu.deskIdx}-${stu.side}`;
        classroomProps.suspectStudent = stu;
        classroomProps.suspectAnchor = stu.worldHeadAnchor.clone();
        stu.animState = (cue === 'mid_suspect_earbud' || cue === 'mid_suspect_comic' || cue === 'mid_suspect_mirror') ? 'idle' : 'sleep';
        targetCamPos = { x: stu.deskX * 0.14, y: 3.85, z: 8.2 };
        targetCamLook = { x: stu.deskX * 0.65, y: 1.25, z: stu.deskZ * 0.65 };

        if (cue === 'mid_suspect_note') {
          const noteTri = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.03, 3), makeMat(0xfff9db, 0.75));
          noteTri.position.set(stu.deskX + stu.sideOffset * 0.25, 0.9, stu.deskZ - 0.12);
          fxGroup.add(noteTri);
          fxAnimFn = (t) => {
            noteTri.position.x = stu.deskX + Math.sin(t * 4) * 0.28;
            stu.head.rotation.y = (stu.side === 0 ? 0.55 : -0.55);
          };
        } else if (cue === 'mid_suspect_dizzy' || cue === 'mid_suspect_nosebleed') {
          const mate = classroomStudents.find((s) => s.deskIdx === stu.deskIdx && s.side !== stu.side);
          if (mate) mate.animState = 'speak';
          activeSceneBubbles = [
            {
              worldPos: new THREE.Vector3(stu.deskX, 2.02, stu.deskZ - 0.35),
              text: cue === 'mid_suspect_nosebleed' ? 'Thầy/cô ơi bạn bị chảy máu cam!' : 'Thầy/cô ơi bạn ấy chóng mặt ạ!'
            }
          ];
        } else if (cue === 'mid_suspect_earbud') {
          const miniNote = makeFloatingNoteSprite('', '#E8F4FF', '#1B6EC2', true);
          miniNote.scale.set(0.68, 0.26, 1);
          miniNote.position.set(stu.worldHeadAnchor.x + 0.28, stu.worldHeadAnchor.y + 0.24, stu.worldHeadAnchor.z);
          fxGroup.add(miniNote);
          fxAnimFn = (t) => {
            stu.head.rotation.z = Math.sin(t * 6.5) * 0.16;
            stu.head.rotation.x = Math.sin(t * 13) * 0.06;
            miniNote.position.y = stu.worldHeadAnchor.y + 0.24 + Math.sin(t * 5) * 0.08;
          };
        } else if (cue === 'mid_suspect_snack') {
          fxAnimFn = (t) => {
            stu.head.rotation.x = 0.28 + Math.sin(t * 9) * 0.09;
            stu.rightArm.rotation.x = -1.2 + Math.sin(t * 4.5) * 0.35;
          };
        } else if (cue === 'mid_suspect_comic') {
          fxAnimFn = (t) => {
            stu.head.rotation.x = 0.22;
            stu.head.rotation.z = Math.sin(t * 5) * 0.08;
          };
        } else if (cue === 'mid_suspect_rubik') {
          const sp = makeFloatingNoteSprite('Cạch cạch...', '#FFFDF5', '#183E37', false);
          sp.scale.set(0.85, 0.32, 1);
          sp.position.set(stu.worldHeadAnchor.x, stu.worldHeadAnchor.y + 0.32, stu.worldHeadAnchor.z);
          fxGroup.add(sp);
          fxAnimFn = (t) => {
            sp.position.y = stu.worldHeadAnchor.y + 0.32 + Math.sin(t * 7) * 0.06;
            stu.head.rotation.x = 0.45;
          };
        } else if (cue === 'mid_suspect_mirror') {
          const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), makeMat(0xfffdf0, 0.1, 0, 0xffe680, 1));
          glint.position.set(stu.worldHeadAnchor.x, 4.35, stu.worldHeadAnchor.z + 0.4);
          fxGroup.add(glint);
          fxAnimFn = (t) => {
            glint.position.x = stu.worldHeadAnchor.x + Math.sin(t * 4.2) * 0.7;
            glint.rotation.y = t * 5;
          };
        }
      }
    } else if (
      cue === 'mid_catch_phone' || cue === 'mid_catch_copy' || cue === 'mid_catch_note' ||
      cue === 'mid_catch_dizzy' || cue === 'mid_catch_earbud' ||
      cue === 'mid_catch_snack' || cue === 'mid_catch_comic' || cue === 'mid_catch_nosebleed' ||
      cue === 'mid_catch_rubik' || cue === 'mid_catch_mirror'
    ) {
      // BƯỚC 2 CỦA TẤT CẢ SỰ CỐ CÓ (!): GV ĐI XUỐNG QUAN SÁT RÕ RÀNG QUA VAI / CẠNH BÀN CỦA ĐÚNG HS NGẪU NHIÊN ĐÓ!
      const stu = classroomProps.suspectStudent || classroomStudents[12];
      const sx = stu ? stu.deskX + stu.sideOffset : -1.35;
      const sz = stu ? stu.deskZ : -0.58;
      const camSide = sx >= 0 ? -1 : 1; // Đứng ở lối đi bên cạnh nhìn qua vai xuống đùi/bàn -> KHÔNG BAO GIỜ bị tấm gỗ trước bàn che!
      if (stu) stu.animState = cue === 'mid_catch_earbud' ? 'idle' : 'sleep';

      let propAnim = null;
      let lookTarget = new THREE.Vector3(sx, 0.86, sz - 0.14);
      let endCam = new THREE.Vector3(sx + camSide * 0.62, 1.88, sz - 0.88);

      if (cue === 'mid_catch_phone') {
        // Điện thoại màn hình GAME sống động (joystick, nút skill, thanh máu) đặt ngay lòng tay HS (không bị bàn che!)
        const gc = document.createElement('canvas');
        gc.width = 256; gc.height = 144;
        const gctx = gc.getContext('2d');
        gctx.fillStyle = '#183C2B'; gctx.fillRect(0, 0, 256, 144);
        gctx.fillStyle = '#2A6F4B'; gctx.fillRect(10, 10, 236, 124);
        // Thanh máu & bản đồ mini góc trên
        gctx.fillStyle = '#FF4D4D'; gctx.fillRect(18, 16, 86, 12);
        gctx.fillStyle = '#4CC990'; gctx.fillRect(18, 32, 64, 8);
        gctx.fillStyle = '#1E2D38'; gctx.fillRect(198, 14, 42, 42);
        // Cần joystick trái & cụm nút chiêu thức phải
        gctx.strokeStyle = 'rgba(255,255,255,0.85)'; gctx.lineWidth = 4;
        gctx.beginPath(); gctx.arc(46, 102, 22, 0, Math.PI * 2); gctx.stroke();
        gctx.fillStyle = '#FFE066'; gctx.beginPath(); gctx.arc(212, 104, 16, 0, Math.PI * 2); gctx.fill();
        gctx.fillStyle = '#52A8FF'; gctx.beginPath(); gctx.arc(178, 114, 11, 0, Math.PI * 2); gctx.fill();
        gctx.fillStyle = '#FF7A45'; gctx.beginPath(); gctx.arc(192, 78, 11, 0, Math.PI * 2); gctx.fill();
        gctx.fillStyle = '#FFFFFF'; gctx.font = '800 18px "Be Vietnam Pro", sans-serif'; gctx.textAlign = 'center';
        gctx.fillText('VICTORY!', 128, 76);

        const handPhone = new THREE.Group();
        handPhone.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.032, 0.24), makeMat(0x1b232c, 0.25)));
        const scr = new THREE.Mesh(
          new THREE.PlaneGeometry(0.37, 0.2),
          new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc) })
        );
        scr.rotation.x = -Math.PI / 2;
        scr.position.y = 0.018;
        const handL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), makeMat(0xffd7b5, 0.7));
        handL.position.set(-0.23, 0.01, 0.02);
        const handR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), makeMat(0xffd7b5, 0.7));
        handR.position.set(0.23, 0.01, 0.02);
        const thumbL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), makeMat(0xf5c39c, 0.7));
        thumbL.position.set(-0.15, 0.035, 0.04);
        const thumbR = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), makeMat(0xf5c39c, 0.7));
        thumbR.position.set(0.15, 0.035, 0.04);
        handPhone.add(scr, handL, handR, thumbL, thumbR);
        handPhone.position.set(sx, 0.86, sz - 0.18);
        handPhone.rotation.set(0.32, Math.PI, 0); // Hướng thuận mắt học sinh (chữ & màn hình không bị lật ngược!)
        fxGroup.add(handPhone);
        lookTarget.set(sx, 0.86, sz - 0.18);
        endCam.set(sx + camSide * 0.42, 1.72, sz - 0.92);
        propAnim = (t) => {
          thumbL.position.x = -0.15 + Math.sin(t * 14) * 0.025;
          thumbR.position.z = 0.04 + Math.cos(t * 18) * 0.025;
          handPhone.rotation.z = Math.sin(t * 10) * 0.05;
        };
      } else if (cue === 'mid_catch_copy') {
        // Vở Ngữ Văn bìa hồng + trang giấy viết chi chít đặt rõ trên bàn/đùi kèm tay cầm bút xanh hý hoáy chép!
        const lc = document.createElement('canvas');
        lc.width = 256; lc.height = 180;
        const lctx = lc.getContext('2d');
        lctx.fillStyle = '#E05A7A'; lctx.fillRect(0, 0, 124, 180);
        lctx.fillStyle = '#FFFDF5'; lctx.fillRect(128, 6, 122, 168);
        lctx.fillStyle = '#FFFFFF'; lctx.font = '800 20px "Be Vietnam Pro", sans-serif'; lctx.textAlign = 'center';
        lctx.fillText('NGỮ VĂN', 62, 76);
        lctx.fillText('LỚP 11', 62, 108);
        lctx.strokeStyle = '#3B6EC2'; lctx.lineWidth = 3;
        for (let y = 26; y < 156; y += 18) {
          lctx.beginPath(); lctx.moveTo(138, y); lctx.lineTo(238, y); lctx.stroke();
        }

        const litBook = new THREE.Group();
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.03, 0.38),
          [makeMat(0xd64c6c), makeMat(0xd64c6c), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lc) }), makeMat(0xd64c6c), makeMat(0xd64c6c), makeMat(0xd64c6c)]
        );
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), makeMat(0xffd7b5, 0.7));
        hand.position.set(0.14, 0.06, 0.02);
        const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 8), makeMat(0x1e4ea8, 0.4));
        pen.rotation.z = 0.68;
        pen.position.set(0.16, 0.14, 0.02);
        litBook.add(bk, hand, pen);
        litBook.position.set(sx, 0.86, sz - 0.04);
        litBook.rotation.y = Math.PI; // Trang vở & chữ NGỮ VĂN hướng đúng chiều đọc của HS!
        fxGroup.add(litBook);
        lookTarget.set(sx, 0.86, sz - 0.06);
        endCam.set(sx + camSide * 0.45, 1.76, sz - 0.88);
        propAnim = (t) => {
          hand.position.x = 0.12 + Math.sin(t * 16) * 0.09;
          pen.position.x = 0.14 + Math.sin(t * 16) * 0.09;
          hand.position.z = -0.02 + Math.cos(t * 4) * 0.05;
          pen.position.z = -0.02 + Math.cos(t * 4) * 0.05;
        };
      } else if (cue === 'mid_catch_note') {
        const nc = document.createElement('canvas');
        nc.width = 320; nc.height = 200;
        const nctx = nc.getContext('2d');
        nctx.fillStyle = '#FFFDF2'; nctx.fillRect(0, 0, 320, 200);
        nctx.strokeStyle = '#C9BFA9'; nctx.lineWidth = 6; nctx.strokeRect(3, 3, 314, 194);
        nctx.fillStyle = '#12336E'; nctx.font = '700 26px "Lexend", sans-serif'; nctx.textAlign = 'center';
        nctx.fillText('Ra chơi xuống', 160, 82);
        nctx.fillText('căn-tin không?!', 160, 126);
        const noteCard = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.022, 0.3),
          [makeMat(0xebe3d3), makeMat(0xebe3d3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(nc) }), makeMat(0xebe3d3), makeMat(0xebe3d3), makeMat(0xebe3d3)]
        );
        noteCard.position.set(sx, 0.86, sz - 0.04);
        noteCard.rotation.y = Math.PI; // Chữ thư tay hướng thuận chiều mắt học sinh!
        fxGroup.add(noteCard);
        lookTarget.set(sx, 0.86, sz - 0.04);
        endCam.set(sx + camSide * 0.42, 1.72, sz - 0.82);
      } else if (cue === 'mid_catch_dizzy') {
        lookTarget.set(sx, 1.32, sz - 0.35);
        endCam.set(sx + camSide * 0.65, 1.95, sz + 0.85);
        activeSceneBubbles = [
          { worldPos: new THREE.Vector3(sx, 1.88, sz - 0.35), text: 'Em hơi hoa mắt vì sáng quên ăn...' }
        ];
      } else if (cue === 'mid_catch_earbud') {
        // Tai nghe Bluetooth MÀU ĐEN nhỏ gọn gắn SÁT VÀO CHỖ LỖ TAI bên hông đầu học sinh (bám trực tiếp vào stu.head để không bao giờ bay lơ lửng!)
        const bud = new THREE.Group();
        const matteBlack = makeMat(0x16181c, 0.32, 0.25);
        const glossBlack = makeMat(0x0b0c0e, 0.14, 0.45);
        const silverDot = makeMat(0xcbd3dc, 0.2, 0.8);
        const earSkin = makeMat(0xf1c29b, 0.65);

        // Vành tai nhỏ bên hông đầu (ngay giữa đầu ngang mắt) để thấy rõ vị trí đeo tai nghe
        const earMesh = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), earSkin);
        earMesh.scale.set(0.55, 1.15, 0.85);
        earMesh.position.set(0.204, -0.015, 0.03);
        bud.add(earMesh);

        // Nút cao su nhét sát lỗ tai + thân củ tai nghe màu đen bóng
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), matteBlack);
        tip.position.set(0.214, -0.015, 0.035);
        const shell = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), glossBlack);
        shell.scale.set(0.75, 1.05, 1.0);
        shell.position.set(0.228, -0.012, 0.038);

        // Cuống tai nghe Bluetooth màu đen ôm xuôi dọc má + đầu mic kim loại mảnh
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.010, 0.105, 10), matteBlack);
        stem.position.set(0.234, -0.068, 0.048);
        stem.rotation.z = 0.14;
        stem.rotation.x = 0.18;
        const micCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.014, 10), silverDot);
        micCap.position.set(0.241, -0.118, 0.057);
        micCap.rotation.z = 0.14;
        micCap.rotation.x = 0.18;

        // Nút cảm ứng bạc nhỏ xíu trên thân tai nghe đen
        const touchDot = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10), silverDot);
        touchDot.rotation.y = Math.PI / 2;
        touchDot.position.set(0.256, -0.012, 0.038);

        bud.add(tip, shell, stem, micCap, touchDot);

        let headWorld = new THREE.Vector3(sx, 1.24, sz - 0.4);
        if (stu && stu.head) {
          stu.head.add(bud);
          stu.group.updateMatrixWorld(true);
          stu.head.getWorldPosition(headWorld);
        } else {
          bud.position.set(sx, 1.24, sz - 0.4);
          fxGroup.add(bud);
        }

        lookTarget.set(headWorld.x + 0.12, headWorld.y - 0.02, headWorld.z + 0.02);
        endCam.set(headWorld.x + 0.82, headWorld.y + 0.08, headWorld.z + 0.34);
        propAnim = (t) => {
          if (stu && stu.head) {
            stu.head.rotation.z = Math.sin(t * 6.5) * 0.08;
            stu.head.rotation.x = 0.06 + Math.sin(t * 3.2) * 0.04;
          }
        };
      } else if (cue === 'mid_catch_snack') {
        // GG15: Gói snack đỏ nổi bật + mấy miếng bánh giòn đặt ngay dưới bàn/trên đùi HS!
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.24), makeMat(0xe63946, 0.4));
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.04, 0.1), makeMat(0xffd15c, 0.45));
        const bagGrp = new THREE.Group();
        bagGrp.add(bag, stripe);
        for (let k = 0; k < 4; k++) {
          const chip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 8), makeMat(0xffb703, 0.7));
          chip.position.set(0.18 + (k % 2) * 0.06, -0.02, -0.05 + Math.floor(k / 2) * 0.09);
          bagGrp.add(chip);
        }
        bagGrp.position.set(sx, 0.88, sz - 0.14);
        fxGroup.add(bagGrp);
        lookTarget.set(sx, 0.88, sz - 0.14);
        endCam.set(sx + camSide * 0.45, 1.72, sz - 0.86);
      } else if (cue === 'mid_catch_comic') {
        // GG16: Cuốn truyện tranh bìa màu sặc sỡ kẹp ngay bên trong sách giáo khoa Toán!
        const cc = document.createElement('canvas');
        cc.width = 256; cc.height = 180;
        const cctx = cc.getContext('2d');
        cctx.fillStyle = '#2B8A5E'; cctx.fillRect(0, 0, 256, 180);
        cctx.fillStyle = '#FF9F1C'; cctx.fillRect(36, 18, 184, 144);
        cctx.fillStyle = '#143831'; cctx.font = '900 22px "Be Vietnam Pro", sans-serif'; cctx.textAlign = 'center';
        cctx.fillText('MANGA', 128, 80);
        cctx.fillStyle = '#FFFFFF'; cctx.font = '800 18px "Be Vietnam Pro", sans-serif';
        cctx.fillText('TẬP 42', 128, 114);
        const comic = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.04, 0.36),
          [makeMat(0x2b8a5e), makeMat(0x2b8a5e), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cc) }), makeMat(0x2b8a5e), makeMat(0x2b8a5e), makeMat(0x2b8a5e)]
        );
        comic.position.set(sx, 0.86, sz - 0.04);
        comic.rotation.y = Math.PI; // Bìa truyện MANGA hướng thuận mắt HS ngồi đọc!
        fxGroup.add(comic);
        lookTarget.set(sx, 0.86, sz - 0.04);
        endCam.set(sx + camSide * 0.45, 1.76, sz - 0.86);
      } else if (cue === 'mid_catch_nosebleed') {
        // GG20 (chảy máu cam): Thiết kế nhẹ nhàng, sạch sẽ, không ghê — HS cúi nhẹ cầm khăn lạnh xanh pastel, bạn kế đưa bình nước chăm sóc!
        const coolPack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.11), makeMat(0xb8e6ff, 0.65));
        coolPack.position.set(sx, 1.18, sz - 0.24);
        const water = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 12), makeMat(0x7ac7f5, 0.35));
        water.position.set(sx + (stu && stu.side === 0 ? 0.32 : -0.32), 0.92, sz - 0.05);
        fxGroup.add(coolPack, water);
        lookTarget.set(sx, 1.24, sz - 0.32);
        endCam.set(sx + camSide * 0.88, 2.02, sz + 1.05);
        activeSceneBubbles = [
          { worldPos: new THREE.Vector3(sx, 1.92, sz - 0.35), text: 'Trời hơi nóng, để bạn lấy khăn lạnh chườm giúp nha...' }
        ];
      } else if (cue === 'mid_catch_rubik') {
        // GG22: Khối Rubik 3x3 đầy màu sắc đang xoay tít dưới tay HS!
        const rubik = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.18, 0.18),
          [makeMat(0xe63946, 0.35), makeMat(0xff9f1c, 0.35), makeMat(0xffffff, 0.35), makeMat(0xffd15c, 0.35), makeMat(0x2a9d8f, 0.35), makeMat(0x1d70b8, 0.35)]
        );
        rubik.position.set(sx, 0.9, sz - 0.14);
        fxGroup.add(rubik);
        lookTarget.set(sx, 0.9, sz - 0.14);
        endCam.set(sx + camSide * 0.45, 1.68, sz - 0.82);
        propAnim = (t) => { rubik.rotation.x = t * 3.5; rubik.rotation.y = t * 4.2; };
      } else if (cue === 'mid_catch_mirror') {
        // GG27: Chiếc gương tròn viền hồng dựng nghiêng MẶT GƯƠNG HƯỚNG VỀ PHÍA MẶT HS & tay cầm ở phía tay HS!
        const mir = new THREE.Group();
        const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.022, 18), makeMat(0xff8fab, 0.4));
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.026, 18), makeMat(0xdcf4ff, 0.08, 0.85, 0xa8e6ff, 0.4));
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8), makeMat(0xff8fab, 0.4));
        handle.rotation.x = Math.PI / 2;
        handle.position.z = -0.18; // Tay cầm hướng về phía học sinh (-Z)!
        mir.add(frame, glass, handle);
        mir.position.set(sx, 0.98, sz - 0.06);
        mir.rotation.set(-0.78, 0, 0); // Mặt kính trên (+Y) nghiêng thẳng về phía mặt HS ở (-Z)!
        fxGroup.add(mir);
        lookTarget.set(sx, 0.98, sz - 0.08);
        endCam.set(sx + camSide * 0.46, 1.72, sz - 0.86);
        propAnim = (t) => { mir.rotation.y = Math.sin(t * 3.5) * 0.16; };
      }

      // Camera đi bộ dọc lối giữa tới đúng bàn HS rồi quay nghiêng nhìn cận cảnh rõ ràng!
      fxAnimFn = (t) => {
        const p = Math.min(1, t / 1.4);
        const ease = 1 - Math.pow(1 - p, 2.2);
        const bob = p < 0.95 ? Math.abs(Math.sin(t * 11)) * 0.08 : 0;
        const walkX = p < 0.55 ? 0 : endCam.x * ((p - 0.55) / 0.45);
        targetCamPos = {
          x: walkX,
          y: 3.55 + (endCam.y - 3.55) * ease + bob,
          z: 7.4 + (endCam.z - 7.4) * ease
        };
        targetCamLook = { x: lookTarget.x, y: lookTarget.y, z: lookTarget.z };
        if (propAnim) propAnim(t);
      };
    } else if (cue === 'mid_argument') {
      // SỰ CỐ GIỮA GIỜ TH3: 2 bạn bàn đôi cãi nhau máy tính Casio — 2 bong bóng tách rõ trái/phải & cao/thấp không bao giờ đè nhau!
      const midDesks = [4, 5, 6, 8, 9, 10];
      const dIdx = midDesks[Math.floor(Math.random() * midDesks.length)];
      const sA = classroomStudents.find((s) => s.deskIdx === dIdx && s.side === 0);
      const sB = classroomStudents.find((s) => s.deskIdx === dIdx && s.side === 1);
      const dx = sA ? sA.deskX : 1.05;
      const dz = sA ? sA.deskZ : 0.66;
      if (sA) sA.animState = 'talk';
      if (sB) sB.animState = 'talk';
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(dx - 0.78, 2.22, dz - 0.35), text: 'Trả máy Casio đây, tao mua mà!' },
        { worldPos: new THREE.Vector3(dx + 0.78, 1.68, dz - 0.35), text: 'Mượn bấm 1 câu mà keo vậy?!' }
      ];
      targetCamPos = { x: dx * 0.55, y: 3.15, z: dz + 4.4 };
      targetCamLook = { x: dx, y: 1.32, z: dz - 0.2 };
      fxAnimFn = (t) => {
        if (sA) {
          sA.head.rotation.y = 0.85 + Math.sin(t * 14) * 0.16;
          sA.rightArm.rotation.x = -1.1 + Math.sin(t * 12) * 0.35;
        }
        if (sB) {
          sB.head.rotation.y = -0.85 - Math.sin(t * 14) * 0.16;
          sB.leftArm.rotation.x = -1.1 + Math.cos(t * 12) * 0.35;
        }
      };
    } else if (cue === 'mid_ball_window') {
      // SỰ CỐ GIỮA GIỜ TH5: Quả bóng ngoài sân bay vèo qua cửa sổ trái nảy 2 nhịp vào giữa lớp!
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), makeMat(0xffffff, 0.5));
      const patch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.246, 0), makeMat(0x222831, 0.6));
      patch.material.wireframe = true;
      ball.add(patch);
      ball.position.set(-6.4, 3.1, 0.2);
      fxGroup.add(ball);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.75, 1.95, 0.4), text: 'Á! Bóng ngoài sân bay vào lớp!' }
      ];
      targetCamPos = { x: -0.35, y: 3.6, z: 7.9 };
      targetCamLook = { x: -1.4, y: 1.25, z: 0.2 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 1.75);
        ball.position.x = -6.4 + 6.45 * u;
        ball.position.z = 0.2 + 1.45 * u;
        if (u < 0.45) {
          const p = u / 0.45;
          ball.position.y = 3.1 * (1 - p) + 0.24 * p + Math.sin(p * Math.PI) * 0.8;
        } else if (u < 0.78) {
          const p = (u - 0.45) / 0.33;
          ball.position.y = 0.24 + Math.sin(p * Math.PI) * 1.15;
        } else {
          const p = (u - 0.78) / 0.22;
          ball.position.y = 0.24 + Math.sin(p * Math.PI) * 0.42;
        }
        ball.rotation.z -= u < 0.99 ? 0.22 : 0;
        ball.rotation.x += u < 0.99 ? 0.14 : 0;
      };
    } else if (cue === 'mid_spill_water') {
      // SỰ CỐ GIỮA GIỜ TH7: Bình nước ngã lăn trên bàn ngẫu nhiên, vũng nước xanh loang rộng + 2 HS bật dậy!
      const stu = classroomStudents[Math.floor(Math.random() * Math.min(24, classroomStudents.length))] || classroomStudents[6];
      const bx = stu ? stu.deskX : -1.05;
      const bz = stu ? stu.deskZ : 0.66;
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 12), makeMat(0x52a8ff, 0.25));
      bottle.position.set(bx, 0.95, bz);
      const puddleDesk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.012, 18), makeMat(0x6ec6ff, 0.15));
      puddleDesk.material.transparent = true;
      puddleDesk.material.opacity = 0.72;
      puddleDesk.position.set(bx, 0.83, bz);
      const puddleFloor = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.015, 20), makeMat(0x6ec6ff, 0.15));
      puddleFloor.material.transparent = true;
      puddleFloor.material.opacity = 0.65;
      puddleFloor.position.set(bx, 0.02, bz + 0.32);
      fxGroup.add(bottle, puddleDesk, puddleFloor);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(bx, 2.02, bz - 0.35), text: 'Ối! Đổ bình nước ướt hết vở rồi!' }
      ];
      targetCamPos = { x: bx * 0.4, y: 3.35, z: bz + 4.8 };
      targetCamLook = { x: bx, y: 0.95, z: bz };
      fxAnimFn = (t) => {
        const p = Math.min(1, t / 0.8);
        bottle.rotation.z = p * (Math.PI / 2);
        bottle.position.y = 0.95 - 0.09 * p;
        const sc = 0.25 + Math.min(1, t / 1.6) * 0.95;
        puddleDesk.scale.set(sc, 1, sc);
        puddleFloor.scale.set(sc * 1.1, 1, sc * 1.1);
      };
    } else if (cue === 'mid_phone_alarm') {
      // SỰ CỐ GIỮA GIỜ TH8: Chuông điện thoại reo ầm ĩ từ cặp treo cạnh bàn ngẫu nhiên!
      const stu = classroomStudents[Math.floor(Math.random() * Math.min(28, classroomStudents.length))] || classroomStudents[10];
      const bx = stu ? stu.deskX + 0.62 : 1.65;
      const bz = stu ? stu.deskZ : -0.58;
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.32), makeMat(0x3b6e8c, 0.65));
      bag.position.set(bx, 0.52, bz);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 18, 1, true), makeMat(0xff4d3b, 0.2, 0, 0xff4d3b, 0.9));
      ring.position.set(bx, 0.72, bz);
      fxGroup.add(bag, ring);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(bx, 1.55, bz), text: 'Reng reng reng!!' },
        { worldPos: new THREE.Vector3(bx - 0.55, 1.98, bz - 0.35), text: 'Ơ chuông báo thức của ai kìa?!' }
      ];
      targetCamPos = { x: bx * 0.45, y: 3.3, z: bz + 5.1 };
      targetCamLook = { x: bx, y: 0.9, z: bz };
      fxAnimFn = (t) => {
        bag.position.x = bx + Math.sin(t * 42) * 0.03;
        const sc = 0.7 + ((t * 2.2) % 1) * 1.6;
        ring.scale.set(sc, 1, sc);
      };
    } else if (cue === 'mid_stray_cat') {
      // SỰ CỐ GIỮA GIỜ TH9: Chú mèo mướp cam 3D dễ thương (tai hồng, mắt to long lanh, râu mép, 4 chân tất trắng bước đi, đuôi cong)!
      const cat = new THREE.Group();
      const fur = makeMat(0xf2994a, 0.72);
      const stripeMat = makeMat(0xc86a24, 0.75);
      const cream = makeMat(0xfff5e4, 0.78);
      const pink = makeMat(0xff9eb5, 0.55);
      const darkEye = makeMat(0x1b191d, 0.15);
      const shineMat = makeMat(0xffffff, 0.1, 0, 0xffffff, 0.8);

      // Thân tròn mũm mĩm + bụng kem + 3 sọc mướp trên lưng
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), fur);
      body.scale.set(0.85, 0.78, 1.32);
      body.position.set(0, 0.26, 0);
      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), cream);
      chest.position.set(0, 0.24, 0.19);
      cat.add(body, chest);
      [-0.1, 0.02, 0.13].forEach((sz) => {
        const st = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.02, 6, 14, Math.PI), stripeMat);
        st.position.set(0, 0.27, sz);
        cat.add(st);
      });

      // Đầu mèo tròn đáng yêu + 2 tai tam giác có lòng tai hồng + mắt to lấp lánh + mũi hồng + râu mép
      const headG = new THREE.Group();
      headG.position.set(0, 0.44, 0.28);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), fur);
      head.scale.set(1.06, 0.96, 0.96);
      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), cream);
      muzzle.scale.set(1.2, 0.8, 0.8);
      muzzle.position.set(0, -0.04, 0.14);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pink);
      nose.position.set(0, -0.015, 0.185);
      headG.add(head, muzzle, nose);

      [-1, 1].forEach((side) => {
        const earOut = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.13, 4), fur);
        earOut.position.set(side * 0.1, 0.16, 0.01);
        earOut.rotation.z = -side * 0.22;
        const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.085, 4), pink);
        earIn.position.set(side * 0.1, 0.155, 0.032);
        earIn.rotation.z = -side * 0.22;
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), darkEye);
        eye.position.set(side * 0.068, 0.025, 0.148);
        const shine = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), shineMat);
        shine.position.set(side * 0.06, 0.036, 0.174);
        headG.add(earOut, earIn, eye, shine);
        // 3 sợi râu mép thanh mảnh mỗi bên
        [-0.02, 0, 0.02].forEach((wy, wi) => {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 4), cream);
          w.rotation.z = Math.PI / 2 + side * (wi - 1) * 0.15;
          w.position.set(side * 0.11, -0.035 + wy, 0.15);
          headG.add(w);
        });
      });
      cat.add(headG);

      // 4 chân + bàn chân tất trắng có khớp xoay bước đi!
      const catLegs = [];
      [[-0.09, 0.16], [0.09, 0.16], [-0.09, -0.15], [0.09, -0.15]].forEach(([lx, lz]) => {
        const legPivot = new THREE.Group();
        legPivot.position.set(lx, 0.16, lz);
        const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.16, 8), fur);
        legMesh.position.y = -0.07;
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), cream);
        paw.scale.set(1, 0.65, 1.25);
        paw.position.set(0, -0.14, 0.015);
        legPivot.add(legMesh, paw);
        cat.add(legPivot);
        catLegs.push(legPivot);
      });

      // Đuôi cong dựng đáng yêu chóp trắng
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.3, -0.26);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.22, 8), fur);
      t1.position.set(0, 0.09, -0.05); t1.rotation.x = -0.45;
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.18, 8), fur);
      t2.position.set(0, 0.25, -0.1); t2.rotation.x = 0.2;
      const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), cream);
      tTip.position.set(0, 0.34, -0.08);
      tailPivot.add(t1, t2, tTip);
      cat.add(tailPivot);

      cat.scale.setScalar(1.22);
      cat.position.set(6.3, 0.02, 2.35);
      cat.rotation.y = -Math.PI / 2;
      fxGroup.add(cat);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-1.1, 1.98, 1.75), text: 'Trời ơi mèo cam dễ thương quá!' },
        { worldPos: new THREE.Vector3(1.4, 1.72, 1.75), text: 'Meo meo kìa thầy/cô ơi!' }
      ];
      targetCamPos = { x: 0.35, y: 3.15, z: 7.5 };
      targetCamLook = { x: 1.2, y: 0.72, z: 3.1 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 2.2);
        cat.position.x = 6.3 - 5.9 * u;
        cat.position.z = 2.35 + 1.15 * Math.min(1, u * 1.5);
        tailPivot.rotation.z = Math.sin(t * 7.5) * 0.38;
        headG.rotation.y = Math.sin(t * 3) * 0.24;
        if (u < 0.98) {
          const wp = t * 12;
          catLegs[0].rotation.x = Math.sin(wp) * 0.55;
          catLegs[3].rotation.x = Math.sin(wp) * 0.55;
          catLegs[1].rotation.x = -Math.sin(wp) * 0.55;
          catLegs[2].rotation.x = -Math.sin(wp) * 0.55;
        } else {
          catLegs.forEach((l) => { l.rotation.x *= 0.8; });
          cat.rotation.y += (0 - cat.rotation.y) * 0.12;
        }
      };
    } else if (cue === 'mid_chalk_snap') {
      // SỰ CỐ GIỮA GIỜ TH11: Xoay cam lên bảng thấy viên phấn gãy đôi rơi xuống kèm vòng rít chói tai!
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 8), makeMat(0xffffff, 0.9));
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 8), makeMat(0xffffff, 0.9));
      p1.position.set(-0.08, 2.85, 8.7);
      p2.position.set(0.08, 2.85, 8.7);
      const screech = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 18), makeMat(0xffe380, 0.2, 0, 0xff844b, 0.9));
      screech.position.set(0, 2.85, 8.68);
      fxGroup.add(p1, p2, screech);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(0, 3.25, 8.68), text: 'KÉT!! (Phấn gãy đôi!)' }
      ];
      targetCamPos = { x: 0, y: 2.85, z: 4.15 };
      targetCamLook = { x: 0, y: 2.75, z: 8.8 };
      fxAnimFn = (t) => {
        const fall = Math.min(1, t / 0.85);
        p1.position.y = 2.85 - 1.22 * fall * fall;
        p2.position.y = 2.85 - 1.22 * fall * fall;
        p1.position.x = -0.08 - 0.35 * fall;
        p2.position.x = 0.08 + 0.35 * fall;
        p1.rotation.z = fall * 2.6;
        p2.rotation.z = -fall * 2.2;
        const sc = 0.8 + ((t * 2.4) % 1) * 1.9;
        screech.scale.set(sc, sc, 1);
      };
    } else if (cue === 'mid_flicker_lamp') {
      // SỰ CỐ GIỮA GIỜ TH12: Đèn tuýp trên trần chớp tắt liên hồi + quạt trần lắc kêu cọt kẹt!
      const tube = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.12), makeMat(0xffffff, 0.1, 0, 0xd8f3ff, 1));
      tube.position.set(-2.4, 5.45, -1.2);
      const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), makeMat(0xffe380, 0.1, 0, 0xff844b, 1));
      spark.position.set(-2.4, 5.15, -1.2);
      fxGroup.add(tube, spark);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.4, 2.0, -1.0), text: 'Đèn chớp & quạt kêu cọt kẹt sợ quá!' }
      ];
      targetCamPos = { x: -0.2, y: 3.45, z: 7.8 };
      targetCamLook = { x: -2.2, y: 4.5, z: -1.2 };
      fxAnimFn = (t) => {
        const blink = Math.sin(t * 36) > 0;
        tube.material.emissiveIntensity = blink ? 1.1 : 0.05;
        spark.visible = Math.floor(t * 14) % 3 === 0;
        if (ceilingFans[0]) ceilingFans[0].rotation.z = Math.sin(t * 14) * 0.22;
      };
    } else if (cue === 'mid_chair_tip') {
      // SỰ CỐ GIỮA GIỜ TH13: HS ngẫu nhiên bập bênh ghế ngã bật ngửa ra sau rung camera!
      const pool = classroomStudents.filter((s) => (s.rowIdx || 0) >= 1 && (s.rowIdx || 0) <= 3);
      const stu = pool[Math.floor(Math.random() * pool.length)] || classroomStudents[8];
      const sx = stu ? stu.deskX + stu.sideOffset : 0.72;
      const sz = stu ? stu.deskZ : 0.66;
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(sx, 1.85, sz - 0.35), text: 'Á! Em trượt ghế ngã rồi!' }
      ];
      targetCamPos = { x: sx * 0.45, y: 3.25, z: sz + 4.8 };
      targetCamLook = { x: sx, y: 1.15, z: sz - 0.3 };
      fxAnimFn = (t) => {
        const fall = Math.min(1, t / 0.55);
        camShake = t < 0.75 ? 0.055 : 0;
        if (stu && stu.group) {
          stu.group.rotation.x = -1.15 * fall;
          stu.group.position.y = 0.52 - 0.18 * fall;
          stu.leftArm.rotation.x = -2.2 * fall;
          stu.rightArm.rotation.x = -2.2 * fall;
        }
      };
    } else if (cue === 'staff_phone_buzz' || cue === 'staff_phone_open') {
      // Cận cảnh điện thoại 3D trên bàn họp Phòng GV rung báo Zalo Danh sách Coi thi Học kỳ!
      const ph = classroomProps.deskPhone;
      if (ph) {
        const bx = ph.position.x;
        const bz = ph.position.z;
        const isOpen = cue === 'staff_phone_open';
        targetCamPos = isOpen
          ? { x: bx, y: 1.98, z: bz + 1.05 }
          : { x: bx - 0.06, y: 2.15, z: bz + 1.18 };
        targetCamLook = isOpen
          ? { x: bx, y: 1.38, z: bz }
          : { x: bx, y: 1.14, z: bz };
        fxAnimFn = (t) => {
          if (isOpen) {
            ph.position.set(bx, 1.38, bz);
            ph.rotation.set(0.95, 0, 0);
          } else {
            ph.position.set(bx + Math.sin(t * 48) * 0.014, 1.115, bz + Math.cos(t * 42) * 0.008);
            ph.rotation.set(0, -0.14 + Math.sin(t * 36) * 0.04, 0);
          }
        };
      }
    } else if (cue === 'mid_pencil_drop') {
      // GG17: Hộp bút kim loại rơi loảng xoảng xuống sàn, bút thước văng tung tóe!
      const pCase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.14), makeMat(0x5282a8, 0.3, 0.55));
      pCase.position.set(-0.25, 0.95, 0.45);
      const pens = [0xe63946, 0x1d70b8, 0xffd15c].map((col, idx) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 8), makeMat(col, 0.4));
        m.rotation.z = Math.PI / 2;
        m.position.set(-0.25, 0.95, 0.45);
        fxGroup.add(m);
        return { m, dx: (idx - 1) * 0.28, dz: (idx % 2 === 0 ? 0.22 : -0.18) };
      });
      fxGroup.add(pCase);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-0.35, 1.75, 0.45), text: 'LOẢNG XOẢNG! Rơi hộp bút rồi!' }
      ];
      targetCamPos = { x: 0.4, y: 2.95, z: 4.5 };
      targetCamLook = { x: -0.25, y: 0.55, z: 0.45 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 0.55);
        pCase.position.y = 0.95 - 0.9 * u * u;
        pCase.rotation.z = u * 1.4;
        camShake = u > 0.85 && t < 0.85 ? 0.04 : 0;
        pens.forEach((p) => {
          p.m.position.y = 0.95 - 0.92 * u * u;
          p.m.position.x = -0.25 + p.dx * u;
          p.m.position.z = 0.45 + p.dz * u;
        });
      };
    } else if (cue === 'mid_loud_sneeze') {
      // GG18: View rộng toàn lớp cân đối — 1 HS bàn giữa hắt xì 3 tiếng cực to + bong bóng thoại!
      const stu = classroomStudents[8] || classroomStudents[4];
      const sx = stu ? stu.deskX + stu.sideOffset : 0.85;
      const sz = stu ? stu.deskZ : 0.66;
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(sx, 2.08, sz - 0.35), text: 'HẮT XÌ!! HẮT XÌ!!' },
        { worldPos: new THREE.Vector3(sx - 1.55, 1.75, sz - 0.35), text: 'Chúc sức khỏe bạn ơi!' }
      ];
      targetCamPos = { x: 0, y: 3.75, z: 8.15 };
      targetCamLook = { x: 0, y: 1.25, z: -1.1 };
      fxAnimFn = (t) => {
        if (stu) stu.head.rotation.x = Math.abs(Math.sin(t * 9)) * 0.55;
      };
    } else if (cue === 'mid_whisper_back') {
      // GG19: View rộng toàn lớp, tập trung bong bóng thoại thì thầm ở dãy bàn cuối lớp!
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-1.75, 2.08, -3.35), text: 'Tối nay leo rank không?' },
        { worldPos: new THREE.Vector3(1.75, 1.76, -3.35), text: 'Rủ thêm tổ 3 luôn nha!' }
      ];
      targetCamPos = { x: 0, y: 3.7, z: 8.05 };
      targetCamLook = { x: 0, y: 1.22, z: -2.2 };
      fxAnimFn = (t) => {
        classroomStudents.filter((s) => (s.rowIdx || 0) >= 3).forEach((s) => {
          s.head.rotation.y = (s.deskX < 0 ? 0.5 : -0.5) + Math.sin(t * 8) * 0.1;
        });
      };
    } else if (cue === 'mid_ink_spill') {
      // GG21: Vết mực xanh đậm loang trên trang vở bàn 2!
      const blot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.008, 16), makeMat(0x16429c, 0.3));
      blot.position.set(-1.35, 0.85, 0.65);
      fxGroup.add(blot);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-1.35, 1.85, 0.45), text: 'Á! Bút chảy mực lem hết tay rồi!' }
      ];
      targetCamPos = { x: -0.45, y: 2.55, z: 2.85 };
      targetCamLook = { x: -1.35, y: 1.05, z: 0.65 };
      fxAnimFn = (t) => { blot.scale.setScalar(0.5 + Math.min(1, t / 1.2) * 0.9); };
    } else if (cue === 'mid_wind_papers') {
      // GG23: Gió lớn thổi tung 6 tờ giấy nháp bay lả tả từ dãy cửa sổ trái!
      const sheets = [];
      for (let i = 0; i < 6; i++) {
        const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
        sh.position.set(-3.2 + (i % 3) * 0.7, 1.1 + i * 0.22, -1.2 + i * 0.65);
        fxGroup.add(sh);
        sheets.push({ sh, bx: sh.position.x, by: sh.position.y, bz: sh.position.z, p: i * 0.9 });
      }
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.4, 2.05, 0.4), text: 'Gió thổi bay hết giấy nháp rồi!' }
      ];
      targetCamPos = { x: 0.2, y: 3.45, z: 7.4 };
      targetCamLook = { x: -1.8, y: 1.75, z: 0.2 };
      fxAnimFn = (t) => {
        sheets.forEach((s) => {
          s.sh.position.x = s.bx + Math.sin(t * 2.5 + s.p) * 1.4 + t * 0.45;
          s.sh.position.y = s.by + Math.sin(t * 4 + s.p) * 0.45 + 0.35;
          s.sh.rotation.x = t * 3 + s.p;
          s.sh.rotation.y = t * 2.2;
        });
      };
    } else if (cue === 'mid_snore_sleep') {
      // GG24: HS bàn cuối gục ngủ ngáy "Zzz..." nổi lơ lửng trên đầu!
      const back = classroomStudents.filter((s) => (s.rowIdx || 0) >= 3);
      const stu = back[Math.floor(Math.random() * back.length)] || classroomStudents[14];
      const sx = stu ? stu.deskX + stu.sideOffset : -2.45;
      const sz = stu ? stu.deskZ : -3.1;
      const zzz = makeFloatingNoteSprite('Zzz...', '#FFFDF5', '#183E37', false);
      zzz.position.set(sx, 1.75, sz - 0.35);
      fxGroup.add(zzz);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(sx + 0.9, 1.82, sz - 0.35), text: 'Khò khò... ngủ quên trời đất luôn!' }
      ];
      targetCamPos = { x: sx * 0.35, y: 2.95, z: sz + 4.4 };
      targetCamLook = { x: sx, y: 1.3, z: sz - 0.35 };
      fxAnimFn = (t) => {
        if (stu) { stu.head.rotation.x = 0.72; stu.group.position.y = 0.45; }
        zzz.position.y = 1.65 + ((t * 0.45) % 0.75);
      };
    } else if (cue === 'mid_false_bell') {
      // GG25: Chuông tường reo nhầm giữa giờ -> nửa lớp tưởng hết tiết đứng bật dậy!
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 20), makeMat(0xff6b35, 0.1, 0, 0xff6b35, 1));
      ring.position.set(5.2, 4.2, 4.8);
      ring.rotation.y = Math.PI / 2;
      fxGroup.add(ring);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-1.8, 2.15, 0.8), text: 'Ủa hết tiết rồi hả?!' },
        { worldPos: new THREE.Vector3(1.8, 1.82, -0.4), text: 'Mới phút 22 mà chuông kêu!' }
      ];
      targetCamPos = { x: 0, y: 3.65, z: 7.9 };
      targetCamLook = { x: 0.4, y: 1.6, z: 0.4 };
      fxAnimFn = (t) => {
        const sc = 0.7 + ((t * 2.2) % 1) * 2.0;
        ring.scale.set(sc, sc, 1);
        classroomStudents.forEach((s, i) => {
          if (i % 2 === 0) s.group.position.y = 0.78;
        });
      };
    } else if (cue === 'mid_ruler_duel') {
      // GG26: Hai bạn bàn đôi giơ thước nhựa vàng đấu kiếm cạch cạch!
      const sA = classroomStudents.find((s) => s.deskIdx === 5 && s.side === 0) || classroomStudents[4];
      const sB = classroomStudents.find((s) => s.deskIdx === 5 && s.side === 1) || classroomStudents[5];
      const dx = sA ? sA.deskX : 1.05;
      const dz = sA ? sA.deskZ : 0.66;
      const rA = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.02), makeMat(0xffd15c, 0.4));
      const rB = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.02), makeMat(0x52b788, 0.4));
      rA.position.set(dx - 0.18, 1.32, dz - 0.18);
      rB.position.set(dx + 0.18, 1.32, dz - 0.18);
      fxGroup.add(rA, rB);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(dx, 1.98, dz - 0.35), text: 'Xem chiêu thước kẻ nè!' }
      ];
      targetCamPos = { x: dx * 0.4, y: 2.85, z: dz + 3.8 };
      targetCamLook = { x: dx, y: 1.32, z: dz - 0.2 };
      fxAnimFn = (t) => {
        rA.rotation.z = -0.35 + Math.sin(t * 14) * 0.42;
        rB.rotation.z = 0.35 - Math.sin(t * 14) * 0.42;
      };
    } else if (cue === 'mid_proj_glitch') {
      // GG28: Màn chiếu bật xuống nhấp nháy chập chờn mất hình!
      drawProjectorScreen('no_signal');
      if (classroomProps.projScreen) classroomProps.projScreen.visible = true;
      if (classroomProps.projBeam) classroomProps.projBeam.visible = true;
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(0, 3.6, 8.6), text: 'Màn chiếu chập chờn mất hình rồi!' }
      ];
      targetCamPos = { x: 0.15, y: 2.95, z: 3.6 };
      targetCamLook = { x: 0, y: 2.9, z: 8.8 };
      fxAnimFn = (t) => {
        const on = Math.sin(t * 28) > -0.2;
        if (classroomProps.projBeam) classroomProps.projBeam.visible = on;
        if (classroomProps.projScreen) classroomProps.projScreen.visible = on;
      };
    } else if (cue === 'mid_hallway_run') {
      // GG29: 2 học sinh lớp khác chạy vụt qua hành lang cười nói ầm ĩ!
      const r1 = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0xff844b, scale: 0.96 });
      const r2 = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x3b8ec2, scale: 0.96 });
      r1.group.position.set(6.5, 0.02, -1.5);
      r2.group.position.set(6.5, 0.02, -2.8);
      fxGroup.add(r1.group, r2.group);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(5.8, 2.05, 2.25), text: 'Haha chạy lẹ tụi bây ơi!' }
      ];
      targetCamPos = { x: 1.5, y: 2.85, z: 3.1 };
      targetCamLook = { x: 6.1, y: 1.45, z: 2.25 };
      fxAnimFn = (t) => {
        if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = 1.15;
        const cyc = (t * 2.8) % 6.8;
        r1.group.position.z = -1.2 + cyc;
        r2.group.position.z = -2.4 + cyc;
        const wp = t * 14;
        r1.leftLeg.rotation.x = Math.sin(wp) * 0.6; r1.rightLeg.rotation.x = -Math.sin(wp) * 0.6;
        r2.leftLeg.rotation.x = Math.sin(wp) * 0.6; r2.rightLeg.rotation.x = -Math.sin(wp) * 0.6;
      };
    } else if (cue === 'mid_casio_dead') {
      // GG30: HS giơ cao chiếc máy tính Casio màn hình tắt ngóm lên cầu cứu!
      const stu = classroomStudents[6] || classroomStudents[2];
      const sx = stu ? stu.deskX + stu.sideOffset : 1.05;
      const sz = stu ? stu.deskZ : 0.66;
      const calc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.03), makeMat(0x232a32, 0.4));
      calc.position.set(sx + 0.14, 1.55, sz - 0.18);
      fxGroup.add(calc);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(sx, 1.98, sz - 0.35), text: 'Máy Casio em hết pin đen thui rồi!' }
      ];
      targetCamPos = { x: sx * 0.4, y: 2.75, z: sz + 3.2 };
      targetCamLook = { x: sx, y: 1.35, z: sz - 0.25 };
      fxAnimFn = (t) => {
        if (stu) stu.rightArm.rotation.x = -2.2 + Math.sin(t * 7) * 0.18;
        calc.rotation.z = Math.sin(t * 7) * 0.18;
      };
    } else if (cue === 'close_windows') {
      // Đóng đồng loạt 3 cánh cửa sổ trái & cửa hành lang (TH35 chắn nắng, TH39 chống ồn khoan!)
      targetCamPos = { x: 0.4, y: 3.15, z: 6.2 };
      targetCamLook = { x: -3.6, y: 2.25, z: -0.4 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 0.9);
        classroomWindows.forEach((leaf) => {
          leaf.rotation.y = (1 - u) * 0.55;
        });
        if (classroomProps.doorPivot) {
          classroomProps.doorPivot.rotation.y = (1 - u) * -1.35;
        }
      };
    } else if (cue === 'th26_late_door' || cue === 'th26_walk_in') {
      // TH26: HS đi trễ thở dốc đứng ngoài cửa hành lang -> PA1/PA2 đi vuông góc vào bàn
      const late = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0xe76f51, scale: 0.98 });
      late.group.position.set(6.05, 0.02, 2.25);
      late.group.rotation.y = -Math.PI / 2;
      fxGroup.add(late.group);
      primarySpeakerAnchor = () => late.group.position.clone().add(new THREE.Vector3(0, 1.85, 0));
      if (cue === 'th26_late_door') {
        targetCamPos = { x: 1.6, y: 2.75, z: 3.1 };
        targetCamLook = { x: 6.1, y: 1.45, z: 2.25 };
        fxAnimFn = (t) => {
          if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = Math.min(1.15, t * 2.2);
          late.rightArm.rotation.x = -1.6 + Math.sin(t * 7) * 0.25;
          late.group.position.y = 0.02 + Math.abs(Math.sin(t * 4.5)) * 0.04;
        };
      } else {
        targetCamPos = { x: 0.4, y: 3.7, z: 7.9 };
        targetCamLook = { x: 1.4, y: 1.25, z: 1.5 };
        fxAnimFn = (t) => {
          if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = 1.1;
          const wp = t * 9;
          late.leftLeg.rotation.x = Math.sin(wp) * 0.5;
          late.rightLeg.rotation.x = -Math.sin(wp) * 0.5;
          if (t < 1.3) {
            const u = t / 1.3;
            late.group.position.set(6.05 - 6.05 * u, 0.02, 2.25 + 1.1 * u);
            late.group.rotation.y = -Math.PI / 2;
          } else {
            const u = Math.min(1, (t - 1.3) / 1.4);
            late.group.position.set(0, 0.02, 3.35 - 4.0 * u);
            late.group.rotation.y = Math.PI;
            if (u >= 1) { late.leftLeg.rotation.x = 0; late.rightLeg.rotation.x = 0; }
          }
        };
      }
    } else if (cue === 'th27_pe_shirt') {
      // TH27: 1 HS ngẫu nhiên mặc áo thể dục màu xanh lam nổi bật giữa lớp toàn áo sơ mi trắng!
      const pool = classroomStudents.filter((s) => (s.rowIdx || 0) <= 3);
      const stu = pool[Math.floor(Math.random() * pool.length)] || classroomStudents[4];
      const sx = stu ? stu.deskX + stu.sideOffset : -1.05;
      const sz = stu ? stu.deskZ : 0.66;
      const peOverlay = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.28), makeMat(0x1f8ac0, 0.55));
      peOverlay.position.set(sx, 0.94, sz - 0.4);
      fxGroup.add(peOverlay);
      primarySpeakerAnchor = new THREE.Vector3(sx, 1.68, sz - 0.4);
      targetCamPos = { x: sx * 0.4, y: 2.55, z: sz + 2.4 };
      targetCamLook = { x: sx, y: 1.18, z: sz - 0.4 };
      fxAnimFn = (t) => {
        if (stu) stu.head.rotation.z = Math.sin(t * 3.5) * 0.1;
      };
    } else if (cue === 'th28_dodge_eyes') {
      // TH28: Cả lớp đồng loạt cúi gằm mặt né ánh mắt GV + nhiều bong bóng thoại
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.6, 1.75, 0.6), text: 'Đừng gọi em...' },
        { worldPos: new THREE.Vector3(2.4, 1.65, -0.8), text: 'Em chưa kịp thuộc!' }
      ];
      targetCamPos = { x: 0, y: 3.65, z: 7.8 };
      targetCamLook = { x: 0, y: 1.15, z: -0.6 };
      fxAnimFn = (t) => {
        const duck = Math.min(1, t / 0.6);
        classroomStudents.forEach((s) => {
          s.head.rotation.x = 0.55 * duck;
        });
      };
    } else if (cue === 'th29_share_book') {
      // TH29: Bàn sau chuyền quyển sách Toán xanh lên cho bàn trước dùng chung!
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.28), makeMat(0x2b8a5e, 0.55));
      book.position.set(-1.05, 0.92, -0.55);
      fxGroup.add(book);
      primarySpeakerAnchor = new THREE.Vector3(-1.05, 1.72, 0.35);
      targetCamPos = { x: -0.25, y: 2.65, z: 2.9 };
      targetCamLook = { x: -1.05, y: 1.05, z: 0.45 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 1.4);
        book.position.set(-1.05, 0.92 + Math.sin(u * Math.PI) * 0.32, -0.55 + 1.2 * u);
      };
    } else if (cue === 'th30_swap_seats') {
      // TH30: 2 HS đứng dậy ôm cặp đi dọc lối giữa đổi chỗ lại đúng sơ đồ lớp!
      const s1 = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x3b6e8c, scale: 0.92 });
      const s2 = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0xe76f51, scale: 0.92 });
      s1.group.position.set(-0.22, 0.02, -3.1);
      s2.group.position.set(0.22, 0.02, 1.4);
      s2.group.rotation.y = Math.PI;
      fxGroup.add(s1.group, s2.group);
      primarySpeakerAnchor = new THREE.Vector3(0, 1.85, -0.8);
      targetCamPos = { x: 0.3, y: 3.7, z: 7.7 };
      targetCamLook = { x: 0, y: 1.25, z: -0.9 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 2.2);
        const wp = t * 8.5;
        s1.group.position.z = -3.1 + 4.5 * u;
        s2.group.position.z = 1.4 - 4.5 * u;
        if (u < 1) {
          s1.leftLeg.rotation.x = Math.sin(wp) * 0.45; s1.rightLeg.rotation.x = -Math.sin(wp) * 0.45;
          s2.leftLeg.rotation.x = Math.sin(wp) * 0.45; s2.rightLeg.rotation.x = -Math.sin(wp) * 0.45;
        } else {
          s1.leftLeg.rotation.x = 0; s1.rightLeg.rotation.x = 0;
          s2.leftLeg.rotation.x = 0; s2.rightLeg.rotation.x = 0;
        }
      };
    } else if (cue === 'th31_broom_podium') {
      // TH31: Chổi & xô rác đặt trên bục giảng, 1 HS trực nhật cầm chổi quét nhanh!
      const sweeper = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x38946e, scale: 0.98 });
      sweeper.group.position.set(-1.2, 0.02, 4.4);
      const broom = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 8), makeMat(0xc49a6c, 0.7));
      const headB = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.09), makeMat(0xdfb15b, 0.85));
      headB.position.y = -0.62;
      broom.add(handle, headB);
      broom.position.set(0.28, 0.75, 0.32);
      sweeper.group.add(broom);
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.38, 12), makeMat(0x3b8ec2, 0.5));
      bucket.position.set(-1.95, 0.21, 4.55);
      fxGroup.add(sweeper.group, bucket);
      primarySpeakerAnchor = new THREE.Vector3(-1.2, 1.95, 4.4);
      targetCamPos = { x: 0.6, y: 3.15, z: 7.9 };
      targetCamLook = { x: -1.1, y: 1.15, z: 4.4 };
      fxAnimFn = (t) => {
        broom.rotation.z = Math.sin(t * 7.5) * 0.38;
        sweeper.rightArm.rotation.x = -0.9 + Math.sin(t * 7.5) * 0.25;
      };
    } else if (cue === 'th32_flip_books') {
      // TH32: Đổi tiết bất ngờ — Cả lớp nháo nhào mở cặp lục tìm sách Toán!
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.3, 1.85, 0.8), text: 'Ủa tiết Toán hả?!' },
        { worldPos: new THREE.Vector3(2.2, 1.65, -0.5), text: 'Sách Toán đâu rồi!' }
      ];
      targetCamPos = { x: 0, y: 3.65, z: 7.9 };
      targetCamLook = { x: 0, y: 1.25, z: -0.4 };
      fxAnimFn = (t) => {
        classroomStudents.forEach((s, idx) => {
          s.head.rotation.y = Math.sin(t * 6 + idx) * 0.32;
          s.leftArm.rotation.x = -0.7 + Math.sin(t * 8 + idx) * 0.35;
        });
      };
    } else if (cue === 'th33_dirty_board') {
      // TH33: Camera quay lên bảng thấy mảng bụi phấn loang lổ do khăn bẩn!
      drawBlackboard('dirty', 1);
      targetCamPos = { x: 0, y: 2.85, z: 4.0 };
      targetCamLook = { x: 0, y: 2.75, z: 8.85 };
    } else if (cue === 'th34_wobbly_chair') {
      // TH34: Ghế bàn đầu nghiêng lắc cọt kẹt + HS đứng dậy giữ bàn
      const stu = classroomStudents[0];
      const sx = stu ? stu.deskX + stu.sideOffset : -2.75;
      const sz = stu ? stu.deskZ : 1.9;
      primarySpeakerAnchor = new THREE.Vector3(sx, 1.75, sz - 0.35);
      targetCamPos = { x: sx + 1.4, y: 2.35, z: sz + 2.4 };
      targetCamLook = { x: sx, y: 1.0, z: sz - 0.35 };
      fxAnimFn = (t) => {
        if (stu) {
          stu.group.rotation.z = Math.sin(t * 10) * 0.22;
          stu.leftArm.rotation.x = -1.1;
          stu.rightArm.rotation.x = -1.1;
        }
      };
    } else if (cue === 'th35_sun_glare') {
      // TH35: Luồng nắng vàng chói chiếu xiên từ cửa sổ lên bảng phấn!
      drawBlackboard('glare', 1);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(2.2, 7.5, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfff1a6, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.position.set(-2.6, 3.0, 6.2);
      beam.rotation.z = -1.1;
      beam.rotation.y = 0.45;
      fxGroup.add(beam);
      targetCamPos = { x: 0.35, y: 2.95, z: 3.9 };
      targetCamLook = { x: -0.25, y: 2.72, z: 8.8 };
    } else if (cue === 'th36_low_battery') {
      // TH35 (cue th36_low_battery): Cận cảnh laptop trên bàn GV — icon cục pin yếu nằm ngang to chính giữa màn hình nhấp nháy đỏ!
      const batC = document.createElement('canvas');
      batC.width = 512;
      batC.height = 300;
      const bctx = batC.getContext('2d');
      const batTex = new THREE.CanvasTexture(batC);
      const drawLowBatteryScreen = (blinkOn) => {
        bctx.fillStyle = '#0D131A';
        bctx.fillRect(0, 0, 512, 300);
        // Viền cảnh báo mảnh quanh màn hình laptop
        bctx.strokeStyle = blinkOn ? '#E04334' : '#3A1E20';
        bctx.lineWidth = 8;
        bctx.strokeRect(10, 10, 492, 280);

        // Icon cục pin nằm ngang, to, đặt chính giữa màn hình
        const bx = 96, by = 78, bw = 296, bh = 128;
        bctx.strokeStyle = blinkOn ? '#FF4D3D' : '#8A3A34';
        bctx.lineWidth = 14;
        bctx.beginPath();
        bctx.roundRect(bx, by, bw, bh, 22);
        bctx.stroke();
        // Cực dương (+) của cục pin bên phải
        bctx.fillStyle = blinkOn ? '#FF4D3D' : '#8A3A34';
        bctx.beginPath();
        bctx.roundRect(bx + bw + 8, by + 34, 24, 60, 8);
        bctx.fill();

        // Vạch pin yếu đỏ rực nhấp nháy ở mép trái trong lõi pin!
        if (blinkOn) {
          bctx.fillStyle = '#FF3B2D';
          bctx.beginPath();
          bctx.roundRect(bx + 18, by + 18, 46, bh - 36, 10);
          bctx.fill();
        }
        // Dấu chấm than cảnh báo nhỏ giữa lõi pin
        bctx.fillStyle = blinkOn ? '#FFE6E3' : '#6A302C';
        bctx.font = '800 56px "Lexend", sans-serif';
        bctx.textAlign = 'center';
        bctx.fillText('5%', bx + bw * 0.56, by + 84);

        // Chữ cảnh báo bên dưới cục pin
        bctx.fillStyle = blinkOn ? '#FF6B5C' : '#6E3834';
        bctx.font = '700 24px "Be Vietnam Pro", sans-serif';
        bctx.fillText('PIN YẾU — CẮM SẠC NGAY', 256, 256);
        batTex.needsUpdate = true;
      };
      drawLowBatteryScreen(true);

      // Gắn khớp chính xác lên mặt màn hình laptop giáo viên (cùng vị trí & góc nghiêng lid!)
      const lapOverlay = new THREE.Group();
      lapOverlay.position.set(-0.78, 1.67, 6.82);
      lapOverlay.rotation.y = 0.16;
      const scr = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.40),
        new THREE.MeshBasicMaterial({ map: batTex })
      );
      scr.position.set(0, 0.25, -0.219);
      scr.rotation.x = 0.18;
      lapOverlay.add(scr);
      fxGroup.add(lapOverlay);

      targetCamPos = { x: -0.60, y: 2.08, z: 7.72 };
      targetCamLook = { x: -0.78, y: 1.92, z: 6.58 };
      let lastBlink = true;
      fxAnimFn = (t) => {
        const on = Math.sin(t * 7.5) > -0.15;
        if (on !== lastBlink) {
          lastBlink = on;
          drawLowBatteryScreen(on);
        }
      };
    } else if (cue === 'th37_broken_ruler' || cue === 'th37_straight_line') {
      if (cue === 'th37_broken_ruler') {
        // Thước gỗ gãy làm đôi trên khay bảng!
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.08), makeMat(0xdeb05c, 0.55));
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.08), makeMat(0xdeb05c, 0.55));
        r1.position.set(-0.38, 1.66, 8.76); r1.rotation.z = 0.18;
        r2.position.set(0.38, 1.65, 8.76); r2.rotation.z = -0.22;
        fxGroup.add(r1, r2);
        targetCamPos = { x: 0, y: 2.35, z: 5.5 };
        targetCamLook = { x: 0, y: 1.75, z: 8.76 };
      } else {
        // GV vẽ tay đường thẳng siêu nét trên bảng xanh + lớp khen ngợi!
        targetCamPos = { x: 0, y: 2.85, z: 4.15 };
        targetCamLook = { x: 0, y: 2.75, z: 8.85 };
        let lastStep = -1;
        fxAnimFn = (t) => {
          const prog = Math.min(1, t / 1.8);
          const step = Math.floor(prog * 14);
          if (step !== lastStep) { lastStep = step; drawBlackboard('straight_line', prog); }
        };
      }
    } else if (cue === 'th38_bee_fly' || cue === 'th38_bee_out') {
      // TH38: Chú ong vàng 3D bay vòng vèo gần cửa sổ -> mở cửa sổ bay vút ra ngoài!
      const bee = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), makeMat(0xffd029, 0.4));
      body.scale.set(1.35, 0.9, 0.9);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.045, 10), makeMat(0x1a1a1a, 0.6));
      stripe.rotation.z = Math.PI / 2;
      const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.06), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
      const wR = wL.clone();
      wL.position.set(0, 0.07, 0.06); wR.position.set(0, 0.07, -0.06);
      bee.add(body, stripe, wL, wR);
      fxGroup.add(bee);
      targetCamPos = { x: -0.35, y: 3.1, z: 6.4 };
      targetCamLook = { x: -3.2, y: 1.9, z: 0.2 };
      fxAnimFn = (t) => {
        wL.rotation.x = Math.sin(t * 45) * 0.7;
        wR.rotation.x = -Math.sin(t * 45) * 0.7;
        if (cue === 'th38_bee_fly') {
          bee.position.set(-2.9 + Math.cos(t * 3.8) * 1.15, 2.0 + Math.sin(t * 5.2) * 0.45, 0.4 + Math.sin(t * 3.8) * 1.15);
        } else {
          const u = Math.min(1, t / 1.5);
          if (classroomWindows[1]) {
            classroomWindows[1].rotation.y = 0.55 + 0.75 * Math.min(1, t * 2);
          }
          bee.position.set(-2.6 - 5.2 * u, 2.1 + 0.9 * u, 0.2 - 0.5 * u);
        }
      };
    } else if (cue === 'th39_drill_noise') {
      // TH39: Tiếng khoan tầng trên rung nhẹ cam + chữ RÈ RÈ rơi từ trần xuống
      const s1 = makeFloatingNoteSprite('RÈ RÈ!!', '#FFFDF5', '#C93A28', false);
      const s2 = makeFloatingNoteSprite('KHOAN...', '#FFFDF5', '#C93A28', false);
      s1.position.set(-1.6, 4.4, -0.5);
      s2.position.set(1.8, 4.1, 0.8);
      fxGroup.add(s1, s2);
      targetCamPos = { x: 0, y: 3.45, z: 7.8 };
      targetCamLook = { x: 0, y: 2.35, z: -0.6 };
      fxAnimFn = (t) => {
        camShake = 0.022;
        s1.position.y = 4.4 - ((t * 0.8) % 1.4);
        s2.position.y = 4.1 - (((t + 0.5) * 0.8) % 1.4);
      };
    } else if (cue === 'th40_door_slam' || cue === 'th40_door_stop') {
      // TH39 (cue th40_door_*): Cánh cửa mở vào phòng bị gió đập rầm -> PA1 chêm nêm gỗ tam giác sát dưới mép cánh cửa!
      if (cue === 'th40_door_stop') {
        const doorAng = -0.82; // Mở vào phía trong lớp ~47° để thấy rõ cánh cửa và chân nêm gỗ
        const dist = 1.28;
        const wx = 6.52 + dist * Math.sin(doorAng);
        const wz = 1.51 + dist * Math.cos(doorAng);
        // Tạo khối nêm gỗ hình lăng trụ tam giác chêm sát gầm cánh cửa!
        const wShape = new THREE.Shape();
        wShape.moveTo(-0.18, 0);
        wShape.lineTo(0.18, 0);
        wShape.lineTo(-0.18, 0.14);
        wShape.closePath();
        const wGeo = new THREE.ExtrudeGeometry(wShape, { depth: 0.16, bevelEnabled: false });
        wGeo.translate(0, 0, -0.08);
        const wedgeGroup = new THREE.Group();
        const wMesh = new THREE.Mesh(wGeo, makeMat(0x8c5628, 0.72));
        // Đế cao su chống trượt màu đen mỏng dưới đáy nêm gỗ
        const rubber = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.165), makeMat(0x22262b, 0.85));
        rubber.position.set(0, 0.009, 0);
        wedgeGroup.add(wMesh, rubber);
        // Xoay vuông góc với mặt cánh cửa để mũi nhọn luồn đúng dưới khe cửa!
        wedgeGroup.rotation.y = doorAng;
        wedgeGroup.position.set(wx - 0.36, 0.01, wz + 0.32);
        fxGroup.add(wedgeGroup);

        targetCamPos = { x: 3.05, y: 1.45, z: 4.35 };
        targetCamLook = { x: wx + 0.15, y: 0.42, z: wz - 0.12 };
        fxAnimFn = (t) => {
          if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = doorAng;
          const u = Math.min(1, t / 0.75);
          const ease = 1 - Math.pow(1 - u, 3);
          wedgeGroup.position.set(
            (wx - 0.36) + (0.36 - 0.14 * Math.cos(doorAng)) * ease,
            0.01,
            (wz + 0.32) + (-0.32 + 0.14 * Math.sin(doorAng)) * ease
          );
        };
      } else {
        targetCamPos = { x: 1.9, y: 2.55, z: 3.4 };
        targetCamLook = { x: 5.9, y: 1.4, z: 2.25 };
        fxAnimFn = (t) => {
          const swing = Math.abs(Math.sin(t * 4.5));
          if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = -swing * 1.05;
          camShake = swing < 0.12 ? 0.045 : 0;
        };
      }
    } else if (cue === 'th41_debate_ab') {
      // TH41: Nửa lớp trái hô đáp án A, nửa lớp phải hô đáp án B!
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.1, 2.05, 0.6), text: 'Đáp án A mới đúng!' },
        { worldPos: new THREE.Vector3(2.1, 1.72, -0.3), text: 'Không, đáp án B chứ!' }
      ];
      targetCamPos = { x: 0, y: 3.6, z: 7.9 };
      targetCamLook = { x: 0, y: 1.35, z: -0.2 };
      fxAnimFn = (t) => {
        classroomStudents.forEach((s) => {
          if (s.deskX < 0) s.rightArm.rotation.x = -2.2 + Math.sin(t * 7) * 0.25;
          else s.leftArm.rotation.x = -2.2 + Math.cos(t * 7) * 0.25;
        });
      };
    } else if (cue === 'th41_two_students_board') {
      // TH40 PA1: 2 HS đứng song song trên bục giảng, mỗi bạn giải trên một nửa bảng xanh (1 ĐÚNG — 1 SAI DẤU)!
      const mkBoardStu = (tieCol, hairCol, startX) => {
        const s = createCharacter3D({ shirtColor: 0xffffff, tieColor: tieCol, hairColor: hairCol, scale: 1.28 });
        s.group.position.set(startX, 0.62, 8.28);
        s.group.rotation.y = 0; // Quay mặt vào bảng (+Z)
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), makeMat(0xffd7b5, 0.7));
        hand.position.set(0, -0.35, 0.06);
        const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 8), makeMat(0xffffff, 0.9, 0, 0xffffff, 0.3));
        chalk.position.set(0, -0.35, 0.17);
        chalk.rotation.x = Math.PI / 2;
        s.rightArm.add(hand, chalk);
        fxGroup.add(s.group);
        return s;
      };
      // Trên màn hình nhìn về +Z: nửa bảng TRÁI là +X (Bạn A - ĐÚNG), nửa bảng PHẢI là -X (Bạn B - SAI)
      const stuA = mkBoardStu(0x235c52, 0x221d1f, 2.05);
      const stuB = mkBoardStu(0xd95f36, 0x3b261e, -0.75);
      drawBlackboard('debate_ab', 0.04);
      targetCamPos = { x: 0, y: 2.9, z: 3.75 };
      targetCamLook = { x: 0, y: 2.65, z: 8.85 };
      let lastStep = -1;
      fxAnimFn = (t) => {
        const prog = Math.min(1, t / 3.4);
        const step = Math.floor(prog * 18);
        if (step !== lastStep) { lastStep = step; drawBlackboard('debate_ab', prog); }
        const lineIdx = Math.min(3, Math.floor(prog * 4));
        const inLine = (prog * 4) % 1;
        if (prog < 1) {
          stuA.group.position.x = 2.25 - inLine * 1.45;
          stuA.rightArm.rotation.x = -2.3 + lineIdx * 0.15 + Math.sin(t * 16) * 0.08;
          stuB.group.position.x = -0.55 - inLine * 1.45;
          stuB.rightArm.rotation.x = -2.3 + lineIdx * 0.15 + Math.cos(t * 15) * 0.08;
        } else {
          // Viết xong: hai bạn né nhẹ ra hai bên rìa bảng để cả lớp nhìn rõ 2 bài giải ĐÚNG/SAI!
          const stepOut = Math.min(1, (t - 3.4) / 0.65);
          stuA.group.position.x = 1.9 + 1.15 * stepOut;
          stuA.group.rotation.y = Math.PI * 0.85 * stepOut;
          stuA.rightArm.rotation.x = -0.3;
          stuB.group.position.x = -1.9 - 1.15 * stepOut;
          stuB.group.rotation.y = -Math.PI * 0.85 * stepOut;
          stuB.rightArm.rotation.x = -0.3;
        }
      };
    } else if (cue === 'th42_typo_fix' || cue === 'th42_board_fix') {
      if (cue === 'th42_typo_fix') {
        const stu = classroomStudents[5] || classroomStudents[0];
        const sx = stu ? stu.deskX + stu.sideOffset : -1.05;
        const sz = stu ? stu.deskZ : 0.66;
        const paper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.02), makeMat(0xffffff, 0.8));
        paper.position.set(sx + 0.15, 1.42, sz - 0.2);
        fxGroup.add(paper);
        primarySpeakerAnchor = new THREE.Vector3(sx, 1.85, sz - 0.35);
        targetCamPos = { x: sx * 0.4, y: 2.65, z: sz + 2.6 };
        targetCamLook = { x: sx, y: 1.25, z: sz - 0.35 };
        fxAnimFn = (t) => { if (stu) stu.rightArm.rotation.x = -2.1 + Math.sin(t * 5) * 0.15; };
      } else {
        drawBlackboard('typo_fix', 1);
        targetCamPos = { x: 0, y: 2.85, z: 4.1 };
        targetCamLook = { x: 0, y: 2.75, z: 8.85 };
      }
    } else if (cue === 'th43_share_casio') {
      // TH43: Cận cảnh bạn kế bên đẩy chiếc máy tính Casio 3D vào giữa bàn đôi dùng chung!
      const calc = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.3), makeMat(0x28323c, 0.4));
      const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.07), new THREE.MeshBasicMaterial({ color: 0xa8d5ba }));
      lcd.rotation.x = -Math.PI / 2; lcd.position.set(0, 0.017, -0.08);
      calc.add(lcd);
      calc.position.set(1.32, 0.84, 0.64);
      fxGroup.add(calc);
      primarySpeakerAnchor = new THREE.Vector3(1.05, 1.72, 0.45);
      targetCamPos = { x: 0.45, y: 2.35, z: 2.4 };
      targetCamLook = { x: 1.05, y: 0.95, z: 0.64 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 1.1);
        calc.position.x = 1.32 - 0.27 * u;
      };
    } else if (cue === 'th44_exam_sheet') {
      // TH44: Lớp trưởng mang tờ đề thi thử đặt lên bàn giáo viên!
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.58), makeMat(0xfffef8, 0.75));
      sheet.position.set(0.32, 1.66, 6.72);
      fxGroup.add(sheet);
      targetCamPos = { x: 0.15, y: 2.85, z: 8.0 };
      targetCamLook = { x: 0.25, y: 1.65, z: 6.72 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 0.8);
        sheet.position.z = 6.2 + 0.52 * u;
        sheet.position.y = 1.78 - 0.12 * u;
      };
    } else if (cue === 'th45_deriv_int_table') {
      // TH45: Bảng 2 cột so sánh Đạo hàm vs Nguyên hàm trên bảng xanh
      drawBlackboard('deriv_int', 1);
      targetCamPos = { x: 0, y: 2.85, z: 4.15 };
      targetCamLook = { x: 0, y: 2.75, z: 8.85 };
    } else if (cue === 'th46_neat_notebook') {
      // TH46: Quyển vở sạch đẹp tỏa sao vàng trên bàn học sinh!
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), makeMat(0xffd15c, 0.2, 0.3, 0xffc947, 0.75));
      star.position.set(-1.05, 1.35, 1.88);
      fxGroup.add(star);
      targetCamPos = { x: -0.35, y: 2.55, z: 3.7 };
      targetCamLook = { x: -1.05, y: 1.05, z: 1.88 };
      fxAnimFn = (t) => { star.rotation.y = t * 3.5; star.position.y = 1.35 + Math.sin(t * 4) * 0.1; };
    } else if (cue === 'th47_short_sol') {
      // TH47: Cách giải siêu ngắn 2 dòng trên bảng phấn!
      drawBlackboard('short_sol', 1);
      targetCamPos = { x: 0, y: 2.85, z: 4.15 };
      targetCamLook = { x: 0, y: 2.75, z: 8.85 };
    } else if (cue === 'th48_beg_postpone') {
      // TH48: Cả lớp chắp tay giơ cao năn nỉ dời lịch kiểm tra!
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.0, 1.95, 0.7), text: 'Thầy/cô ơi cứu tụi em!' },
        { worldPos: new THREE.Vector3(2.0, 1.72, -0.4), text: 'Dời sang mai nha thầy/cô!' }
      ];
      targetCamPos = { x: 0, y: 3.6, z: 7.9 };
      targetCamLook = { x: 0, y: 1.3, z: -0.4 };
      fxAnimFn = (t) => {
        classroomStudents.forEach((s, i) => {
          s.leftArm.rotation.x = -1.9 + Math.sin(t * 6 + i) * 0.2;
          s.rightArm.rotation.x = -1.9 + Math.sin(t * 6 + i) * 0.2;
        });
      };
    } else if (cue === 'th49_birthday_cake') {
      // TH49: Chiếc bánh sinh nhật nhỏ có cây nến sáng lung linh trên bàn 2!
      const cake = new THREE.Group();
      const baseC = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 16), makeMat(0xffe0e9, 0.55));
      const topC = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 16), makeMat(0xff7aa2, 0.4));
      topC.position.y = 0.08;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8), makeMat(0xffffff, 0.4));
      candle.position.y = 0.16;
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), makeMat(0xffd15c, 0.1, 0, 0xff9f1c, 1));
      flame.position.y = 0.25;
      cake.add(baseC, topC, candle, flame);
      cake.position.set(1.05, 0.91, 0.66);
      fxGroup.add(cake);
      primarySpeakerAnchor = new THREE.Vector3(1.05, 1.78, 0.66);
      targetCamPos = { x: 0.35, y: 2.35, z: 2.45 };
      targetCamLook = { x: 1.05, y: 1.05, z: 0.66 };
      fxAnimFn = (t) => { flame.scale.setScalar(0.88 + Math.sin(t * 16) * 0.2); };
    } else if (cue === 'th50_sick_escort' || cue === 'th50_escort_out') {
      // TH50: HS ôm bụng gục trên bàn -> PA1 bạn cùng bàn dìu ra cửa hành lang!
      if (cue === 'th50_sick_escort') {
        const stu = classroomStudents[3] || classroomStudents[0];
        const sx = stu ? stu.deskX + stu.sideOffset : -1.05;
        const sz = stu ? stu.deskZ : 1.9;
        primarySpeakerAnchor = new THREE.Vector3(sx, 1.7, sz - 0.35);
        targetCamPos = { x: sx * 0.45, y: 2.45, z: sz + 2.3 };
        targetCamLook = { x: sx, y: 1.1, z: sz - 0.35 };
        fxAnimFn = () => { if (stu) { stu.head.rotation.x = 0.72; stu.group.position.y = 0.44; } };
      } else {
        const sA = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x3b6e8c, scale: 0.94 });
        const sB = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0xe76f51, scale: 0.94 });
        sA.group.position.set(0.2, 0.02, 2.3);
        sB.group.position.set(0.2, 0.02, 2.75);
        sA.group.rotation.y = Math.PI / 2;
        sB.group.rotation.y = Math.PI / 2;
        fxGroup.add(sA.group, sB.group);
        primarySpeakerAnchor = () => sA.group.position.clone().add(new THREE.Vector3(0, 1.8, 0));
        targetCamPos = { x: 0.2, y: 3.45, z: 7.4 };
        targetCamLook = { x: 3.2, y: 1.3, z: 2.4 };
        fxAnimFn = (t) => {
          if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = 1.15;
          const u = Math.min(1, t / 2.2);
          sA.group.position.x = 0.2 + 5.4 * u;
          sB.group.position.x = 0.2 + 5.4 * u;
          const wp = t * 7;
          sA.leftLeg.rotation.x = Math.sin(wp) * 0.35; sB.leftLeg.rotation.x = Math.sin(wp) * 0.35;
        };
      }
    } else if (cue === 'th51_team_tension') {
      // TH51: Hai tổ 1 & tổ 4 quay mặt nhìn nhau căng thẳng!
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-2.6, 1.9, 0.6), text: 'Tổ 4 quên đóng cửa mà!' },
        { worldPos: new THREE.Vector3(2.6, 1.7, 0.6), text: 'Đổ oan cho tụi tui hoài!' }
      ];
      targetCamPos = { x: 0, y: 3.65, z: 7.9 };
      targetCamLook = { x: 0, y: 1.3, z: 0.2 };
    } else if (cue === 'th52_desk_flower') {
      // TH52: Bông hoa tươi đặt cạnh hộp phấn trên bàn giáo viên!
      const flower = new THREE.Group();
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.16, 12), makeMat(0xcbeeff, 0.25));
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8), makeMat(0x2d9b58, 0.6));
      stem.position.y = 0.14;
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), makeMat(0xffbe2e, 0.4));
      center.position.y = 0.32;
      flower.add(cup, stem, center);
      for (let p = 0; p < 6; p++) {
        const ang = (p * Math.PI) / 3;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), makeMat(0xff5e7e, 0.45));
        pet.position.set(Math.cos(ang) * 0.068, 0.32, Math.sin(ang) * 0.068);
        flower.add(pet);
      }
      flower.position.set(0.68, 1.74, 6.72);
      fxGroup.add(flower);
      targetCamPos = { x: 0.55, y: 2.55, z: 7.95 };
      targetCamLook = { x: 0.68, y: 1.88, z: 6.72 };
      fxAnimFn = (t) => { flower.rotation.y = Math.sin(t * 2) * 0.18; };
    } else if (cue === 'th53_lost_match') {
      // TH53: Mấy bạn nam gục đầu ủ rũ tiếc trận bóng đá
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(-1.8, 1.75, -0.4), text: 'Tiếc trái sút trúng xà ngang quá...' }
      ];
      targetCamPos = { x: 0, y: 3.55, z: 7.8 };
      targetCamLook = { x: -0.8, y: 1.2, z: -0.4 };
      fxAnimFn = () => {
        classroomStudents.forEach((s, i) => {
          if (i % 2 === 0) s.head.rotation.x = 0.52;
        });
      };
    } else if (cue === 'th54_glasses_front') {
      // TH54: HS bàn cuối đứng dậy đi dọc lối giữa lên bàn đầu ngồi gần bảng!
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x235c52, scale: 0.94 });
      stu.group.position.set(0, 0.02, -4.4);
      fxGroup.add(stu.group);
      primarySpeakerAnchor = () => stu.group.position.clone().add(new THREE.Vector3(0, 1.85, 0));
      targetCamPos = { x: 0.25, y: 3.6, z: 7.8 };
      targetCamLook = { x: 0, y: 1.3, z: -0.4 };
      fxAnimFn = (t) => {
        const u = Math.min(1, t / 2.2);
        stu.group.position.z = -4.4 + 6.4 * u;
        const wp = t * 9;
        if (u < 1) { stu.leftLeg.rotation.x = Math.sin(wp) * 0.48; stu.rightLeg.rotation.x = -Math.sin(wp) * 0.48; }
        else { stu.leftLeg.rotation.x = 0; stu.rightLeg.rotation.x = 0; }
      };
    } else if (cue === 'th55_hsg_award') {
      // TH55: Loa trường vinh danh + sao vàng xoay trên đầu HS đạt giải HSG!
      const stu = classroomStudents[6] || classroomStudents[2];
      const sx = stu ? stu.deskX + stu.sideOffset : 1.05;
      const sz = stu ? stu.deskZ : 0.66;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), makeMat(0xffd15c, 0.2, 0.3, 0xffc947, 0.85));
      star.position.set(sx, 2.25, sz - 0.38);
      fxGroup.add(star);
      activeSceneBubbles = [
        { worldPos: new THREE.Vector3(sx, 2.65, sz - 0.38), text: 'Chúc mừng giải Nhì HSG!' }
      ];
      targetCamPos = { x: sx * 0.4, y: 3.15, z: sz + 4.2 };
      targetCamLook = { x: sx, y: 1.55, z: sz - 0.38 };
      fxAnimFn = (t) => {
        star.rotation.y = t * 3.5;
        star.position.y = 2.25 + Math.sin(t * 4) * 0.12;
        if (stu) stu.group.position.y = 0.82;
      };
    } else if (cue === 'th56_guard_survey') {
      // TH56: Bác bảo vệ mặc đồng phục xanh đứng ngoài cửa giao xấp phiếu khảo sát!
      const guard = createCharacter3D({ shirtColor: 0x3b8ec2, pantsColor: 0x1c2c3a, tieColor: 0x1c2c3a, isAdult: true, scale: 1.1 });
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.28), makeMat(0xffffff, 0.8));
      stack.position.set(0, 0.95, 0.32);
      guard.group.add(stack);
      guard.group.position.set(6.0, 0.02, 2.25);
      guard.group.rotation.y = -Math.PI / 2;
      fxGroup.add(guard.group);
      primarySpeakerAnchor = new THREE.Vector3(5.9, 2.25, 2.25);
      targetCamPos = { x: 1.6, y: 2.75, z: 3.05 };
      targetCamLook = { x: 6.0, y: 1.55, z: 2.25 };
      fxAnimFn = (t) => { if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = Math.min(1.15, t * 2.2); };
    } else if (cue === 'th57_nurse_visit' || cue === 'th57_board_note') {
      if (cue === 'th57_nurse_visit') {
        const nurse = createCharacter3D({ shirtColor: 0xf8fbff, pantsColor: 0x2b4555, tieColor: 0xd93829, isAdult: true, scale: 1.06 });
        nurse.group.position.set(6.0, 0.02, 2.25);
        nurse.group.rotation.y = -Math.PI / 2;
        fxGroup.add(nurse.group);
        primarySpeakerAnchor = new THREE.Vector3(5.9, 2.2, 2.25);
        targetCamPos = { x: 1.6, y: 2.75, z: 3.05 };
        targetCamLook = { x: 6.0, y: 1.55, z: 2.25 };
        fxAnimFn = (t) => { if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = Math.min(1.15, t * 2.2); };
      } else {
        drawBlackboard('health_note', 1);
        targetCamPos = { x: 0.45, y: 2.85, z: 4.15 };
        targetCamLook = { x: 0.65, y: 2.75, z: 8.85 };
      }
    } else if (cue === 'th58_school_pa') {
      // TH58: Loa phát thanh góc tường phát vòng sóng âm thông báo toàn trường!
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.28), makeMat(0x2c363e, 0.5));
      spk.position.set(5.45, 4.35, 5.2);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 20), makeMat(0xffe380, 0.2, 0, 0xffb703, 0.85));
      ring.position.set(5.1, 4.35, 5.2);
      ring.rotation.y = Math.PI / 2;
      fxGroup.add(spk, ring);
      targetCamPos = { x: 0.8, y: 3.25, z: 7.4 };
      targetCamLook = { x: 4.9, y: 4.1, z: 5.2 };
      fxAnimFn = (t) => {
        const sc = 0.7 + ((t * 1.6) % 1) * 2.1;
        ring.scale.set(sc, sc, 1);
      };
    } else if (cue === 'th59_lunchbox_door') {
      // TH59: Lớp phó ra cửa hành lang xách túi hộp cơm đi vuông góc vào lớp!
      const stu = createCharacter3D({ shirtColor: 0xffffff, tieColor: 0x38946e, scale: 0.96 });
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.2), makeMat(0xff844b, 0.45));
      bag.position.set(0.28, 0.65, 0.14);
      stu.group.add(bag);
      stu.group.position.set(5.9, 0.02, 2.25);
      stu.group.rotation.y = -Math.PI / 2;
      fxGroup.add(stu.group);
      primarySpeakerAnchor = () => stu.group.position.clone().add(new THREE.Vector3(0, 1.85, 0));
      targetCamPos = { x: 0.6, y: 3.55, z: 7.6 };
      targetCamLook = { x: 2.2, y: 1.35, z: 2.2 };
      fxAnimFn = (t) => {
        if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = 1.15;
        const u = Math.min(1, t / 2.0);
        stu.group.position.x = 5.9 - 5.9 * u;
        const wp = t * 8.5;
        if (u < 1) { stu.leftLeg.rotation.x = Math.sin(wp) * 0.45; stu.rightLeg.rotation.x = -Math.sin(wp) * 0.45; }
        else { stu.leftLeg.rotation.x = 0; stu.rightLeg.rotation.x = 0; }
      };
    } else if (cue === 'th60_fire_drill') {
      // TH60: Đèn báo diễn tập cam nhấp nháy ngoài cửa + hàng đầu đứng dậy xếp hàng trật tự!
      const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), makeMat(0xff6b35, 0.1, 0, 0xff6b35, 1));
      strobe.position.set(5.85, 3.85, 2.25);
      fxGroup.add(strobe);
      targetCamPos = { x: 0.4, y: 3.45, z: 7.6 };
      targetCamLook = { x: 3.5, y: 1.75, z: 2.25 };
      fxAnimFn = (t) => {
        if (classroomProps.doorPivot) classroomProps.doorPivot.rotation.y = 1.25;
        strobe.material.emissiveIntensity = Math.sin(t * 14) > 0 ? 1.2 : 0.15;
        classroomStudents.slice(0, 6).forEach((s) => { s.group.position.y = 0.8; });
      };
    } else if (cue === 'laptop_lag') {
      const spinner = new THREE.Group();
      spinner.position.set(-0.78, 1.92, 6.6);
      for (let k = 0; k < 6; k++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), makeMat(0xffe680, 0.2, 0, 0xffe680, 0.9));
        dot.position.set(Math.cos((k * Math.PI) / 3) * 0.12, Math.sin((k * Math.PI) / 3) * 0.12, 0);
        spinner.add(dot);
      }
      fxGroup.add(spinner);
      targetCamPos = { x: -0.65, y: 2.9, z: 7.95 };
      targetCamLook = { x: -0.78, y: 1.82, z: 6.45 };
      fxAnimFn = (t) => { spinner.rotation.z = -t * 5.5; };
    } else if (cue === 'back_star') {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), makeMat(0xffd15c, 0.2, 0.3, 0xffc947, 0.65));
      star.position.set(2.75, 2.15, -2.9);
      fxGroup.add(star);
      targetCamPos = { x: 0.6, y: 3.55, z: 7.9 };
      targetCamLook = { x: 2.3, y: 1.5, z: -2.6 };
      primarySpeakerAnchor = new THREE.Vector3(2.75, 1.95, -2.9);
      fxAnimFn = (t) => { star.rotation.y = t * 3.2; star.position.y = 2.15 + Math.sin(t * 4) * 0.15; };
    } else if (cue === 'bgh_inspect') {
      targetCamPos = { x: 0.8, y: 3.7, z: 7.7 };
      targetCamLook = { x: 2.1, y: 1.35, z: -5.6 };
      primarySpeakerAnchor = new THREE.Vector3(2.3, 1.95, -6.2);
    } else if (cue === 'teacher_review' || cue === 'teacher_closing') {
      // HÌNH ẢNH GIÁO VIÊN 3D ĐỨNG Ở GÓC PHẢI TRƯỚC LỚP NHẬN XÉT & DẶN DÒ CUỐI TIẾT!
      const teacher = createCharacter3D({
        shirtColor: 0xe2713b,
        pantsColor: 0x1e3832,
        tieColor: 0xffe380,
        hairColor: 0x262022,
        isAdult: true,
        scale: 1.24
      });
      // Đứng ngay khu vực khung bên phải phía trước các dãy bàn (đúng vùng ảnh 2!)
      teacher.group.position.set(1.95, 0.02, 4.35);
      teacher.group.rotation.y = -0.45;
      scene.add(teacher.group);
      primarySpeakerAnchor = new THREE.Vector3(1.95, 2.35, 4.35);
      animatedActor = {
        ...teacher,
        startX: 1.95,
        endX: 1.95,
        startZ: 4.35,
        endZ: 4.35,
        duration: 1
      };
      targetCamPos = { x: 0.35, y: 3.55, z: 8.2 };
      targetCamLook = { x: 0.85, y: 1.35, z: 0.4 };
    } else if (cue.startsWith('tutor_focus_')) {
      const parts = cue.split('_');
      const sIdx = Math.max(0, Math.min(4, Number(parts[2]) || 0));
      const anim = parts[3] || 'speak';
      const stu = classroomStudents.find((s) => s.deskIdx === sIdx);
      if (stu) {
        stu.animState = anim;
        primarySpeakerAnchor = stu.worldHeadAnchor.clone().add(new THREE.Vector3(0, 0.22, 0));
        targetCamPos = { x: stu.worldHeadAnchor.x * 0.45, y: 2.55, z: 3.0 };
        targetCamLook = { x: stu.worldHeadAnchor.x * 0.85, y: 1.48, z: -1.35 };
      }
    }
  }

  function setStudentAction(deskIdx, side, actionType) {
    const stu = classroomStudents.find((s) => s.deskIdx === deskIdx && s.side === side);
    if (!stu) return null;
    stu.animState = actionType || 'idle';
    return stu;
  }

  function projectStudentToScreenPct(deskIdx, side) {
    if (!camera) return { xPct: 50, yPct: 50 };
    const stu = classroomStudents.find((s) => s.deskIdx === deskIdx && s.side === side);
    if (!stu) return { xPct: 50, yPct: 50 };
    const v = stu.worldHeadAnchor.clone().project(camera);
    return {
      xPct: Math.max(11, Math.min(89, (v.x * 0.5 + 0.5) * 100)),
      yPct: Math.max(15, Math.min(82, (-v.y * 0.5 + 0.5) * 100))
    };
  }

  function animateLoop(now) {
    rafId = requestAnimationFrame(animateLoop);
    if (!renderer || !scene || !camera) return;

    const t = (now - clockStart) * 0.001;
    const swayAmt = isGradingCam ? 0.01 : 0.04;
    const swayX = Math.sin(t * 0.65) * swayAmt + (camShake ? Math.sin(t * 28) * camShake : 0);
    const swayY = Math.cos(t * 0.9) * (swayAmt * 0.6) + (camShake ? Math.cos(t * 32) * camShake : 0);

    camera.position.x += (targetCamPos.x + swayX - camera.position.x) * 0.08;
    camera.position.y += (targetCamPos.y + swayY - camera.position.y) * 0.08;
    camera.position.z += (targetCamPos.z - camera.position.z) * 0.08;
    camera.lookAt(targetCamLook.x, targetCamLook.y, targetCamLook.z);

    ceilingFans.forEach((f, idx) => {
      if (!powerOut) f.rotation.y += idx % 2 === 0 ? 0.08 : -0.08;
    });

    if (ambientLightRef && sunLightRef && currentSceneKey.startsWith('classroom')) {
      ambientLightRef.intensity += ((powerOut ? 0.42 : 0.85) - ambientLightRef.intensity) * 0.06;
      sunLightRef.intensity += ((powerOut ? 0.4 : 0.95) - sunLightRef.intensity) * 0.06;
    }

    for (let i = 0; i < classroomStudents.length; i++) {
      const s = classroomStudents[i];
      if (s.animState === 'speak') {
        s.rightArm.rotation.x += (-2.85 + Math.sin(t * 10 + i) * 0.2 - s.rightArm.rotation.x) * 0.2;
        s.head.rotation.x += (-0.15 - s.head.rotation.x) * 0.15;
      } else if (s.animState === 'talk') {
        const dir = s.side === 0 ? 0.72 : -0.72;
        s.head.rotation.y += (dir + Math.sin(t * 9 + i) * 0.14 - s.head.rotation.y) * 0.2;
        s.rightArm.rotation.x += (0 - s.rightArm.rotation.x) * 0.15;
      } else if (s.animState === 'sleep') {
        s.head.rotation.x += (0.78 - s.head.rotation.x) * 0.15;
        s.head.position.y += (s.baseHeadY - 0.12 - s.head.position.y) * 0.15;
      } else {
        s.rightArm.rotation.x += (0 - s.rightArm.rotation.x) * 0.12;
        s.head.rotation.x += (Math.sin(t * 1.4 + i) * 0.05 - s.head.rotation.x) * 0.1;
        s.head.rotation.y += (Math.cos(t * 0.9 + i * 1.3) * 0.08 - s.head.rotation.y) * 0.1;
        s.head.position.y += (s.baseHeadY - s.head.position.y) * 0.12;
      }
    }

    // Hoạt ảnh đồng nghiệp trong Phòng Giáo Viên (gõ laptop / gật gù tán gẫu!)
    staffColleagues.forEach((c, idx) => {
      if (c.role === 'laptop') {
        c.leftArm.rotation.x = -0.85 + Math.sin(t * 11 + idx) * 0.1;
        c.rightArm.rotation.x = -0.85 + Math.cos(t * 11 + idx) * 0.1;
        c.head.rotation.x = 0.22;
      } else if (c.role === 'chat') {
        c.head.rotation.y = Math.sin(t * 2.5 + idx) * 0.28;
        c.rightArm.rotation.x = -0.45 + Math.sin(t * 4 + idx) * 0.2;
      } else {
        c.head.rotation.x = Math.sin(t * 1.3 + idx) * 0.08;
      }
    });

    // Hoạt ảnh 8 học sinh quét sân trường 3D!
    yardWorkers.forEach((w) => {
      w.stu.rightArm.rotation.z = Math.sin(t * 5.2 + w.phase) * 0.45;
      w.stu.rightArm.rotation.x = -0.55 + Math.cos(t * 5.2 + w.phase) * 0.2;
      w.stu.group.position.x = w.baseX + Math.sin(t * 1.1 + w.phase) * 0.35;
    });

    if (punishedActor) {
      punishedActor.head.rotation.x = 0.25; // Cúi đầu nghiêm túc khi bị phạt đứng cuối lớp
    }

    if (animatedActor && activeCutscene) {
      const elapsed = now - activeCutscene.startedAt;
      const p = Math.min(1, elapsed / animatedActor.duration);
      const ease = 1 - Math.pow(1 - p, 2.2);
      animatedActor.group.position.x = animatedActor.startX + (animatedActor.endX - animatedActor.startX) * ease;
      animatedActor.group.position.z = animatedActor.startZ + (animatedActor.endZ - animatedActor.startZ) * ease;
      if (p < 1) {
        const wp = elapsed * 0.015;
        animatedActor.leftLeg.rotation.x = Math.sin(wp) * 0.65;
        animatedActor.rightLeg.rotation.x = -Math.sin(wp) * 0.65;
        animatedActor.leftArm.rotation.x = -Math.sin(wp) * 0.5;
        animatedActor.rightArm.rotation.x = Math.sin(wp) * 0.5;
        animatedActor.group.position.y = 0.02 + Math.abs(Math.sin(wp)) * 0.09;
      } else {
        animatedActor.leftLeg.rotation.x *= 0.85;
        animatedActor.rightLeg.rotation.x *= 0.85;
        animatedActor.group.position.y = 0.02;
        animatedActor.rightArm.rotation.x = -1.65 + Math.sin(t * 6) * 0.25;
        animatedActor.head.rotation.x = -0.18 + Math.sin(t * 4) * 0.06;
      }
    }

    if (principalActor) {
      principalActor.rightArm.rotation.x = -0.65 + Math.sin(t * 3.5) * 0.28;
      principalActor.head.rotation.y = Math.sin(t * 1.4) * 0.3;
    }

    if (activePaperMesh) {
      const targetX = isGradingCam ? activePaperDragX * 0.72 : 0;
      const targetY = isGradingCam ? 1.72 : activePaperBaseY;
      const targetZ = isGradingCam ? 0.25 : 0.23;
      const targetRx = isGradingCam ? 0.56 : 0;
      const targetRy = isGradingCam ? -activePaperDragX * 0.14 : 0;
      const targetRz = isGradingCam ? -activePaperDragX * 0.08 : 0;
      activePaperMesh.position.x += (targetX - activePaperMesh.position.x) * 0.24;
      activePaperMesh.position.y += (targetY - activePaperMesh.position.y) * 0.2;
      activePaperMesh.position.z += (targetZ - activePaperMesh.position.z) * 0.2;
      activePaperMesh.rotation.x += (targetRx - activePaperMesh.rotation.x) * 0.2;
      activePaperMesh.rotation.y += (targetRy - activePaperMesh.rotation.y) * 0.24;
      activePaperMesh.rotation.z += (targetRz - activePaperMesh.rotation.z) * 0.24;
    }

    if (homeRedPenMesh) {
      const dipping = now < penDipUntil && penTargetPos;
      const tx = dipping ? penTargetPos.x : 1.06;
      const ty = dipping ? penTargetPos.y : 1.07;
      const tz = dipping ? penTargetPos.z : 1.36;
      homeRedPenMesh.position.x += (tx - homeRedPenMesh.position.x) * 0.28;
      homeRedPenMesh.position.y += (ty - homeRedPenMesh.position.y) * 0.28;
      homeRedPenMesh.position.z += (tz - homeRedPenMesh.position.z) * 0.28;
      homeRedPenMesh.rotation.y = 0.36 + (dipping ? Math.sin(t * 36) * 0.18 : 0);
      homeRedPenMesh.rotation.z = dipping ? -0.45 : 0;
    }

    if (flyingPaper) {
      const p = Math.min(1, (now - flyingPaper.startTime) / 320);
      const ease = 1 - Math.pow(1 - p, 3);
      flyingPaper.mesh.position.x = flyingPaper.startX * (1 - ease);
      const baseY = (flyingPaper.startY || 0.68) * (1 - ease) + flyingPaper.targetY * ease;
      flyingPaper.mesh.position.y = baseY + Math.sin(p * Math.PI) * 0.32;
      flyingPaper.mesh.rotation.x = (flyingPaper.startRotX || 0) * (1 - ease);
      flyingPaper.mesh.rotation.y = flyingPaper.targetRotY * ease;
      if (p >= 1) flyingPaper = null;
    }

    if (fxAnimFn) {
      const fxT = activeCutscene ? Math.max(0, (now - activeCutscene.startedAt) * 0.001) : t;
      fxAnimFn(fxT);
    }

    steamParticles.forEach((p) => {
      const cycle = (t * 0.45 + p.phase) % 1;
      p.mesh.position.y = p.baseY + cycle * 0.8;
      p.mesh.position.x = p.baseX + Math.sin(t * 2 + p.phase) * 0.06;
      p.mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.4;
      p.mesh.scale.setScalar(0.6 + cycle * 0.85);
    });

    if (vinylDisc) vinylDisc.rotation.y += 0.025;
    if (plantGroup) plantGroup.rotation.z = Math.sin(t * 1.5) * 0.04;
    clouds.forEach((c, i) => {
      c.position.x += 0.0025 * (i % 2 === 0 ? 1 : 0.7);
      if (c.position.x > 4.2) c.position.x = -4.2;
    });

    renderer.render(scene, camera);
  }

  function resizeToHost() {
    if (!renderer || !camera || !currentHost) return;
    const w = Math.max(160, currentHost.clientWidth);
    const h = Math.max(100, currentHost.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (currentSceneKey.startsWith('classroom')) {
      camera.fov = w / h < 1.15 ? 60 : w / h < 1.45 ? 54 : 48;
    } else if (currentSceneKey.startsWith('staffroom')) {
      camera.fov = w / h < 1.2 ? 58 : 52;
    } else if (currentSceneKey.startsWith('yard')) {
      camera.fov = 56;
    } else {
      camera.fov = isGradingCam ? 50 : 48;
    }
    camera.updateProjectionMatrix();
  }

  function mount(hostEl, sceneType, state, cutsceneCue, forceReplay) {
    if (!isAvailable() || !hostEl) return false;
    const papers = state.getTotalPapers ? state.getTotalPapers() : 0;
    const u = state.upgrades || {};
    const nextKey = `${sceneType}_${state.day}_${state.slot}_${state.lessonPlan}_${papers}_${state.classSize}_${!!u.smartBoard}_${!!u.redPen}_${!!u.ergoChair}_${!!u.deskLamp}_${!!u.ipadPro}`;

    currentHost = hostEl;
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.className = 'world3d-canvas';
    }

    if (!hostEl.contains(renderer.domElement)) {
      hostEl.innerHTML = '';
      hostEl.appendChild(renderer.domElement);
    }

    if (typeof ResizeObserver !== 'undefined') {
      if (resizeObs) resizeObs.disconnect();
      resizeObs = new ResizeObserver(() => resizeToHost());
      resizeObs.observe(hostEl);
    }

    if (nextKey !== currentSceneKey || !scene) {
      disposeCurrent();
      currentSceneKey = nextKey;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(52, 1.4, 0.1, 70);

      if (sceneType === 'classroom') buildClassroom3D(state);
      else if (sceneType === 'home') buildHomeDesk3D(state);
      else if (sceneType === 'staffroom') buildStaffroom3D(state);
      else if (sceneType === 'yard') buildYard3D();
      else if (sceneType === 'tutoring') buildTutoring3D();
      else buildChill3D();

      camera.position.set(baseCamPos.x, baseCamPos.y, baseCamPos.z);
      camera.lookAt(baseCamLook.x, baseCamLook.y, baseCamLook.z);
    }

    resizeToHost();
    if (cutsceneCue) {
      if (forceReplay || !activeCutscene || activeCutscene.type !== cutsceneCue) triggerCutscene(cutsceneCue);
    } else if (activeCutscene) {
      triggerCutscene('idle');
    }

    if (!rafId) rafId = requestAnimationFrame(animateLoop);
    return true;
  }

  function getActiveSceneBubblesPct() {
    if (!camera || !activeSceneBubbles.length) return [];
    const pts = activeSceneBubbles.map((b) => {
      const v = b.worldPos.clone().project(camera);
      return {
        text: b.text,
        xPct: Math.max(18, Math.min(82, (v.x * 0.5 + 0.5) * 100)),
        yPct: Math.max(16, Math.min(72, (-v.y * 0.5 + 0.5) * 100))
      };
    });
    // Tự động tách né nhau nếu 2 bong bóng thoại quá gần nhau (VD: GG3 hai bạn cãi nhau!)
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = Math.abs(pts[i].xPct - pts[j].xPct);
        const dy = Math.abs(pts[i].yPct - pts[j].yPct);
        if (dx < 36 && dy < 20) {
          if (pts[i].xPct <= pts[j].xPct) {
            pts[i].xPct = Math.max(20, pts[i].xPct - 16);
            pts[j].xPct = Math.min(80, pts[j].xPct + 16);
          } else {
            pts[j].xPct = Math.max(20, pts[j].xPct - 16);
            pts[i].xPct = Math.min(80, pts[i].xPct + 16);
          }
          pts[i].yPct = Math.max(18, pts[i].yPct - 10);
          pts[j].yPct = Math.min(74, pts[j].yPct + 12);
        }
      }
    }
    return pts;
  }

  function projectDeskPhonePct() {
    if (!camera) return { xPct: 50, yPct: 48 };
    const p = classroomProps.deskPhone
      ? classroomProps.deskPhone.position.clone().add(new THREE.Vector3(0, 0.25, 0))
      : new THREE.Vector3(0.06, 1.9, 6.86);
    const v = p.project(camera);
    return {
      xPct: Math.max(20, Math.min(80, (v.x * 0.5 + 0.5) * 100)),
      yPct: Math.max(22, Math.min(72, (-v.y * 0.5 + 0.5) * 100))
    };
  }

  function projectSuspectPct() {
    if (!camera) return { xPct: 45, yPct: 45 };
    const p = classroomProps.suspectAnchor
      ? classroomProps.suspectAnchor.clone().add(new THREE.Vector3(0, 0.35, 0))
      : new THREE.Vector3(-1.35, 1.85, -0.95);
    const v = p.project(camera);
    return {
      xPct: Math.max(15, Math.min(85, (v.x * 0.5 + 0.5) * 100)),
      yPct: Math.max(16, Math.min(76, (-v.y * 0.5 + 0.5) * 100))
    };
  }

  function projectPrimarySpeakerPct() {
    if (!camera) return { xPct: 50, yPct: 30, anchored: false };
    let pt = null;
    if (typeof primarySpeakerAnchor === 'function') pt = primarySpeakerAnchor();
    else if (primarySpeakerAnchor) pt = primarySpeakerAnchor.clone();
    else if (principalActor && principalActor.group) {
      pt = principalActor.group.position.clone().add(new THREE.Vector3(0, 1.55, 0));
    }
    if (!pt) return { xPct: 50, yPct: 26, anchored: false };
    const v = pt.clone().project(camera);
    if (v.z > 1) return { xPct: 50, yPct: 26, anchored: false };
    return {
      xPct: Math.max(24, Math.min(76, (v.x * 0.5 + 0.5) * 100)),
      yPct: Math.max(16, Math.min(68, (-v.y * 0.5 + 0.5) * 100)),
      anchored: true
    };
  }

  window.addEventListener('resize', resizeToHost);

  return {
    isAvailable,
    mount,
    resizeToHost,
    triggerCutscene,
    setStudentAction,
    projectStudentToScreenPct,
    projectClassroomGroupPct,
    punishStudentToBack,
    setGradingCamera,
    updateActivePaper3D,
    stampScoreOnPaper3D,
    setPaperDragOffset3D,
    animatePaperToGradedPile,
    getStaffColleagueCount,
    projectStaffColleaguePct,
    projectYardSpotPct,
    getActiveSceneBubblesPct,
    projectDeskPhonePct,
    projectSuspectPct,
    projectPrimarySpeakerPct
  };
})();
