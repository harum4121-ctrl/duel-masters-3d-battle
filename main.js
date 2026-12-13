
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js";
import { createDuelGame } from "./duel-engine.js?v=12";

// 2D版から引き継いだカードデータ（対戦処理にはまだ接続していません）
const CARD_DATABASE = [
  {
    id: "bolshack-dragon",
    name: "ボルシャック・ドラゴン",
    civilization: "火",
    color: "fire",
    cost: 6,
    type: "クリーチャー",
    race: "アーマード・ドラゴン",
    power: 6000,
    abilities: ["W・ブレイカー", "攻撃中、自分の墓地にある火のカード1枚につきパワー+1000"],
    keywords: { wBreaker: true, attackGraveFirePower: 1000 }
  },
  {
    id: "blaze-claw",
    name: "凶戦士ブレイズ・クロー",
    civilization: "火",
    color: "fire",
    cost: 1,
    type: "クリーチャー",
    race: "ドラゴノイド",
    power: 1000,
    abilities: ["可能なら毎ターン攻撃する"],
    keywords: { mustAttack: true }
  },
  {
    id: "kokko-lupia",
    name: "コッコ・ルピア",
    civilization: "火",
    color: "fire",
    cost: 3,
    type: "クリーチャー",
    race: "ファイアー・バード",
    power: 1000,
    abilities: ["自分のドラゴンの召喚コストを2少なくする（最低1）"],
    keywords: { dragonCostReduction: 2 }
  },
  {
    id: "yuai-no-tenbin",
    name: "友愛の天秤",
    civilization: "火",
    color: "fire",
    cost: 2,
    type: "呪文",
    abilities: ["S・トリガー", "自分の手札を1枚捨てて2枚引く、または相手のパワー2000以下のクリーチャー1体を破壊する"],
    keywords: { sTrigger: true, discardDraw2: true, destroyPowerLimit: 2000 }
  },
  {
    id: "bolshack-ballista-dragon",
    name: "ボルシャック・バリスタ・ドラゴン",
    civilization: "火",
    color: "fire",
    cost: 5,
    type: "クリーチャー",
    race: "アーマード・ドラゴン",
    power: 5000,
    abilities: ["S・トリガー", "スピードアタッカー", "登場時、相手のコスト4以下のクリーチャー1体を破壊する"],
    keywords: { sTrigger: true, speedAttacker: true, destroyCostLimit: 4 }
  },
  {
    id: "super-ryu-king-bolshack",
    name: "超竜キング・ボルシャック",
    civilization: "火",
    color: "fire",
    cost: 7,
    type: "進化クリーチャー",
    race: "アーマード・ドラゴン",
    power: 13000,
    abilities: ["進化：自分の火のドラゴン1体の上に置く", "T・ブレイカー", "攻撃中、自分の墓地にある火のカード1枚につきパワー+1000"],
    keywords: { evolution: true, evolutionColor: "fire", evolutionRace: "ドラゴン", tBreaker: true, powerAttackerPerFireGrave: 1000 }
  },
  {
    id: "bolshack-fire",
    name: "ボルシャック・ファイアー",
    civilization: "火",
    color: "fire",
    cost: 7,
    type: "呪文",
    abilities: ["S・トリガー", "アタック・チャンス：ボルシャックが攻撃する時に唱えてもよい。自分のクリーチャー1体のパワーを墓地の火のカード1枚につき+1000し、相手クリーチャー1体とバトルさせる"],
    keywords: { sTrigger: true, attackChanceBolshack: true, powerBoostPerFireGrave: 1000 }
  },
  {
    id: "bolshack-galawald",
    name: "ボルシャック・ガラワルド",
    civilization: "火",
    color: "fire",
    cost: 8,
    type: "クリーチャー",
    race: "アーマード・ドラゴン",
    power: 9000,
    abilities: ["スピードアタッカー", "W・ブレイカー", "両方のバトルゾーンにあるクリーチャー1体につき召喚コスト-1（最低1）", "登場時または攻撃時、相手クリーチャー1体とバトルしてもよい。勝った時、1枚引いてもよい"],
    keywords: { speedAttacker: true, wBreaker: true, galawald: true }
  },
  {
    id: "boryu-no-kakusei",
    name: "暴龍の覚醒",
    civilization: "火",
    color: "fire",
    cost: 3,
    type: "呪文",
    race: "オリジナル",
    abilities: ["自分のシールドを1枚手札に加える（S・トリガーは使えない）。その後、自分のクリーチャーを好きな数破壊してもよい。3体以上破壊した場合、手札からドラゴンを持つクリーチャー1体をコストを支払わずに出してもよい"],
    keywords: { boryuAwakening: true }
  },
  {
    id: "kirimomi-yama-arashi",
    name: "キリモミ・ヤマアラシ",
    civilization: "火",
    color: "fire",
    cost: 1,
    type: "呪文",
    abilities: ["このターン、次に召喚する自分のクリーチャーのコストを1少なくし（最低1）、スピードアタッカーを与える"],
    keywords: { kirimomiYamaArashi: true }
  },
  {
    id: "heavens-gate",
    name: "ヘブンズ・ゲート",
    civilization: "光",
    color: "light",
    cost: 6,
    type: "呪文",
    abilities: ["S・トリガー", "光のブロッカーを持つ進化ではないクリーチャーを、手札から最大2体バトルゾーンに出す"],
    keywords: { sTrigger: true, heavensGate: true }
  },
  {
    id: "yogensha-kuruto",
    name: "予言者クルト",
    civilization: "光",
    color: "light",
    cost: 1,
    type: "クリーチャー",
    race: "ライトブリンガー",
    power: 500,
    abilities: [],
    keywords: {}
  },
  {
    id: "white-knight-holy-spirit-white-kid",
    name: "白騎士の精霊ホワイト・キッド",
    civilization: "光",
    color: "light",
    cost: 5,
    type: "クリーチャー",
    race: "エンジェル・コマンド",
    power: 6500,
    abilities: ["ブロッカー", "W・ブレイカー", "このクリーチャーがタップされた時、コスト5以下のクリーチャーを手札から1体出してもよい"],
    keywords: { blocker: true, wBreaker: true, whiteKidTapTrigger: true }
  },
  {
    id: "archangel-arcadias",
    name: "精霊王アルカディアス",
    civilization: "光",
    color: "light",
    cost: 6,
    type: "進化クリーチャー",
    race: "エンジェル・コマンド",
    power: 12500,
    abilities: ["進化：自分のエンジェル・コマンド1体の上に置く", "W・ブレイカー", "光以外の呪文を唱えられない"],
    keywords: { evolution: true, evolutionColor: "light", evolutionRace: "エンジェル・コマンド", wBreaker: true, arcadiasSpellLock: true }
  },
  {
    id: "kaisar-rule",
    name: "連戦の精霊龍 カイザルルール",
    civilization: "光",
    color: "light",
    cost: 4,
    type: "クリーチャー",
    race: "エンジェル・コマンド・ドラゴン",
    power: 4000,
    abilities: ["S・トリガー", "ブロッカー", "自分のターンのはじめに山札の上を見て、エンジェル・コマンドならバトルゾーンに出してもよい。出さなければシールドに加える"],
    keywords: { sTrigger: true, blocker: true, kaisarRuleStartTurn: true }
  },
  {
    id: "seijo-no-seirei-uru",
    name: "清浄の精霊ウル",
    civilization: "光",
    color: "light",
    cost: 6,
    type: "クリーチャー",
    race: "エンジェル・コマンド",
    power: 4000,
    abilities: ["S・トリガー", "ブロッカー", "相手プレイヤーを攻撃できない", "登場時、クリーチャー1体をタップまたはアンタップする"],
    keywords: { sTrigger: true, blocker: true, cannotAttackPlayer: true, uruEnterChoice: true }
  },
  {
    id: "toumon-no-seirei-welkius",
    name: "闘門の精霊ウェルキウス",
    civilization: "光",
    color: "light",
    cost: 9,
    type: "クリーチャー",
    race: "エンジェル・コマンド",
    power: 7500,
    abilities: ["ブロッカー", "W・ブレイカー", "登場時または自分のクリーチャーがバトルに勝った時、1枚引き、手札からブロッカーを1体出してもよい"],
    keywords: { blocker: true, wBreaker: true, welkiusTrigger: true }
  },
  {
    id: "tenkai-no-seirei-sirius",
    name: "天海の精霊シリウス",
    civilization: "光",
    color: "light",
    cost: 11,
    type: "クリーチャー",
    race: "エンジェル・コマンド",
    power: 12000,
    abilities: ["ブロッカー", "T・ブレイカー"],
    keywords: { blocker: true, tBreaker: true }
  },
  {
    id: "korin-no-seirei-triggerabriel",
    name: "降臨の精霊 トリガブリエ",
    civilization: "光",
    color: "light",
    cost: 5,
    type: "クリーチャー",
    race: "エンジェル・コマンド",
    power: 3000,
    abilities: ["S・トリガー", "登場時、自分のクリーチャー1体のパワーを+3000し、ブロッカーを与える（次の自分のターン開始時まで）"],
    keywords: { sTrigger: true, triggerabrielEnter: true }
  },
  {
    id: "sei-eiyu-gold-de-rayle",
    name: "聖英雄 ゴール・ド・レイユ",
    civilization: "光",
    color: "light",
    cost: 7,
    type: "クリーチャー",
    race: "エンジェル・コマンド",
    power: 7500,
    abilities: ["ブロッカー", "W・ブレイカー", "自分の光のクリーチャーはセイバー：エンジェル・コマンドを得る", "マナ武装7：光のカードが7枚以上マナにあれば、光のクリーチャーのシールドカードはS・トリガーを得る"],
    keywords: { blocker: true, wBreaker: true, angelCommandSaber: true, manaWeapon7LightTrigger: true }
  }
];

const duel = createDuelGame(CARD_DATABASE);

const root = document.querySelector("#game");
const loading = document.querySelector("#loading");
const errorBox = document.querySelector("#error");

try {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xaaa19a);
  scene.fog = new THREE.Fog(0xaaa19a, 16, 34);

  // Camera
  const camera = new THREE.PerspectiveCamera(
    48,
    innerWidth / innerHeight,
    0.1,
    80
  );

  camera.position.set(0, 5.2, 14.0);

  const seatPosition = camera.position.clone();
  const initialDirection = new THREE.Vector3(0, 1.0, -0.4)
    .sub(seatPosition)
    .normalize();

  let cameraYaw = Math.atan2(initialDirection.x, -initialDirection.z);
  let cameraPitch = Math.asin(initialDirection.y);

  // 通常視点は固定。真上視点への切り替えだけを残す。

  let overheadView = false;

  function updateCamera() {
    if (overheadView) {
      camera.position.set(0, 18, 0.01);
      camera.up.set(0, 0, -1);
      camera.lookAt(0, 1.15, 0);
      return;
    }

    camera.up.set(0, 1, 0);
    cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.28, 0.48);
    camera.position.copy(seatPosition);

    const direction = new THREE.Vector3(
      Math.sin(cameraYaw) * Math.cos(cameraPitch),
      Math.sin(cameraPitch),
      -Math.cos(cameraYaw) * Math.cos(cameraPitch)
    );

    camera.lookAt(seatPosition.clone().add(direction));
  }

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  root.insertBefore(renderer.domElement, root.firstChild);

  // Lighting
  scene.add(
    new THREE.HemisphereLight(0xffe9d2, 0x514238, 2.0)
  );

  const key = new THREE.DirectionalLight(0xffe0b5, 3.0);
  key.position.set(-4, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -9;
  key.shadow.camera.right = 9;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -9;
  scene.add(key);

  const fill = new THREE.PointLight(0x9bb8ff, 35, 18);
  fill.position.set(5, 4, -4);
  scene.add(fill);

  // Materials
  const mat = (color, roughness = 0.8, metalness = 0) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness
    });

  const wood = mat(0x80512f);
  const woodDark = mat(0x4b2c1c);
  const wall = mat(0xaaa19a);
  const floorMat = mat(0x6c6259);

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    floorMat
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  scene.add(floor);

  // Walls
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 14),
    wall
  );

  backWall.position.set(0, 6, -8);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const sideWall = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 14),
    mat(0x887e75)
  );

  sideWall.rotation.y = Math.PI / 2;
  sideWall.position.set(-10, 6, 0);
  scene.add(sideWall);

  // Table
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.34, 15.5),
    wood
  );

  table.position.set(0, 1.12, 0);
  table.castShadow = true;
  table.receiveShadow = true;
  scene.add(table);

  const tabletop = new THREE.Mesh(
    new THREE.BoxGeometry(11.48, 0.09, 15.58),
    mat(0x9a6841)
  );

  tabletop.position.set(0, 1.32, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  scene.add(tabletop);

  for (const x of [-5.05, 5.05]) {
    for (const z of [-7.1, 7.1]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 1.12, 0.34),
        woodDark
      );

      leg.position.set(x, 0.53, z);
      leg.castShadow = true;
      scene.add(leg);
    }
  }

  // Duel Masters field layout
  // Battle zones sit in the center, with shields in front and side zones
  // mirrored for the opponent.
  // ゾーンの土台は表示しない。呼び出し箇所との互換性のため関数は残す。
  function zone() {
    // intentionally empty
  }

  // Main battle zones
  zone(0, -1.45, 8.45, 1.65);
  zone(0, 1.45, 8.45, 1.65);

  // Longitudinal field layout: opponent at the far end, player near the camera.
  // Side resource zones are arranged as horizontal rows across the table.
  zone(0, -4.85, 8.7, 1.05); // Opponent mana
  zone(0, -3.35, 8.7, 1.15); // Opponent graveyard / deck / shields
  zone(0, 3.35, 8.7, 1.15);  // Player shields / deck / graveyard
  zone(0, 4.85, 8.7, 1.05);  // Player mana

  // Card function
  function card(x, z, rotation, color, back = false) {
    const group = new THREE.Group();

    group.position.set(x, 1.43, z);
    group.rotation.y = rotation;

    const side = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.075, 1.08),
      mat(0x211b18)
    );

    side.castShadow = true;
    side.receiveShadow = true;
    group.add(side);

    const face = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.018, 1.04),
      mat(back ? 0x263b59 : color, 0.45)
    );

    face.position.y = 0.047;
    group.add(face);

    const inset = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.012, 0.88),
      mat(back ? 0x49658a : 0xe4c99b)
    );

    inset.position.y = 0.058;
    group.add(inset);

    const emblem = new THREE.Mesh(
      new THREE.CircleGeometry(0.17, 24),
      mat(back ? 0x9bb4d2 : 0x9b3b28, 0.55)
    );

    emblem.rotation.x = -Math.PI / 2;
    emblem.position.y = 0.067;
    group.add(emblem);

    scene.add(group);
    return group;
  }

  // 相手側の攻撃対象エリア（見た目とタップ判定を兼ねる）。
  const opponentTargetMeshes = [];
  const opponentShieldMeshes = [];
  const targetMaterial = new THREE.MeshStandardMaterial({ color: 0x9d3027, transparent: true, opacity: 0.16, side: THREE.DoubleSide });
  const opponentTargetArea = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.45), targetMaterial);
  opponentTargetArea.rotation.x = -Math.PI / 2;
  opponentTargetArea.position.set(0, 1.445, -1.45);
  opponentTargetArea.userData.targetType = "player";
  scene.add(opponentTargetArea);
  opponentTargetMeshes.push(opponentTargetArea);

  // Resource and battle cards are rendered from the duel engine state below.
  // No static placeholder cards are placed in these zones.

  // Opponent character
  const opponent = new THREE.Group();
  opponent.position.set(0, 0, -7.15);
  scene.add(opponent);

  const skin = mat(0xf0bd98);
  const shirt = mat(0x314a70);
  const hair = mat(0x29242b);

  function addMesh(parent, geometry, material, x, y, z, scale) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);

    if (scale) {
      mesh.scale.set(...scale);
    }

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);
    return mesh;
  }

  addMesh(
    opponent,
    new THREE.CapsuleGeometry(0.68, 1.0, 5, 12),
    shirt,
    0, 2.1, 0,
    [1.45, 1.0, 0.65]
  );

  addMesh(
    opponent,
    new THREE.CylinderGeometry(0.2, 0.23, 0.34, 16),
    skin,
    0, 2.95, 0
  );

  addMesh(
    opponent,
    new THREE.SphereGeometry(0.62, 24, 18),
    skin,
    0, 3.65, 0,
    [0.82, 1.0, 0.76]
  );

  addMesh(
    opponent,
    new THREE.SphereGeometry(0.65, 24, 16),
    hair,
    0, 3.94, -0.08,
    [0.88, 0.58, 0.82]
  );

  addMesh(
    opponent,
    new THREE.ConeGeometry(0.2, 0.62, 12),
    hair,
    -0.48, 3.56, 0.05
  );

  addMesh(
    opponent,
    new THREE.ConeGeometry(0.2, 0.62, 12),
    hair,
    0.48, 3.56, 0.05
  );

  const eyeMat = mat(0x25232a, 0.4);

  addMesh(
    opponent,
    new THREE.SphereGeometry(0.055, 12, 10),
    eyeMat,
    -0.2, 3.68, 0.55,
    [1, 1.2, 0.45]
  );

  addMesh(
    opponent,
    new THREE.SphereGeometry(0.055, 12, 10),
    eyeMat,
    0.2, 3.68, 0.55,
    [1, 1.2, 0.45]
  );

  addMesh(
    opponent,
    new THREE.SphereGeometry(0.035, 10, 8),
    mat(0xb45e58),
    0, 3.42, 0.59,
    [1, 0.55, 0.4]
  );

  const armL = addMesh(
    opponent,
    new THREE.CapsuleGeometry(0.16, 1.05, 4, 10),
    shirt,
    -0.95, 1.82, 0.62
  );

  armL.rotation.x = -1.0;
  armL.rotation.z = -0.22;

  const armR = addMesh(
    opponent,
    new THREE.CapsuleGeometry(0.16, 1.05, 4, 10),
    shirt,
    0.95, 1.82, 0.62
  );

  armR.rotation.x = -1.0;
  armR.rotation.z = 0.22;

  addMesh(
    opponent,
    new THREE.SphereGeometry(0.19, 16, 12),
    skin,
    -1.1, 1.42, 1.0,
    [1.15, 0.55, 1.2]
  );

  addMesh(
    opponent,
    new THREE.SphereGeometry(0.19, 16, 12),
    skin,
    1.1, 1.42, 1.0,
    [1.15, 0.55, 1.2]
  );

  // Player hand cards: original Duel Masters-inspired card faces
  const handCards = [];
  const handCardData = duel.state.players[0].hand.slice();
  const civilizationStyles = {
    fire: { main: "#9d3027", dark: "#451714", light: "#f3bd67", accent: "#ffdf9c" },
    water: { main: "#286b9d", dark: "#102d4b", light: "#9bd8f5", accent: "#d8f4ff" },
    nature: { main: "#477448", dark: "#1b3822", light: "#b6d58b", accent: "#e8f6c9" },
    light: { main: "#a58a3c", dark: "#4a3c17", light: "#f5e6a1", accent: "#fff8d7" },
    darkness: { main: "#633f80", dark: "#281738", light: "#c4a1df", accent: "#f0d9ff" }
  };

  function createCardFaceTexture(data) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext("2d");
    const style = civilizationStyles[data.color] || civilizationStyles.fire;

    // Original illustration panel, not copied card artwork.
    const gradient = ctx.createLinearGradient(0, 0, 512, 768);
    gradient.addColorStop(0, style.light);
    gradient.addColorStop(0.48, style.main);
    gradient.addColorStop(1, style.dark);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 768);

    ctx.fillStyle = "#f4e8cb";
    ctx.fillRect(18, 18, 476, 732);
    ctx.fillStyle = style.dark;
    ctx.fillRect(28, 28, 456, 712);

    // Card title band and cost crystal
    ctx.fillStyle = "#f4e8cb";
    ctx.fillRect(44, 42, 350, 76);
    ctx.fillStyle = "#211b18";
    ctx.font = "bold 30px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(data.name, 58, 80, 322);

    ctx.beginPath();
    ctx.arc(438, 80, 38, 0, Math.PI * 2);
    ctx.fillStyle = style.main;
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#f7e8c5";
    ctx.stroke();
    ctx.fillStyle = "#fff8e8";
    ctx.textAlign = "center";
    ctx.font = "bold 42px sans-serif";
    ctx.fillText(String(data.cost), 438, 82);

    // Each card gets its own original fantasy illustration.
    const art = ctx.createLinearGradient(0, 145, 0, 500);
    art.addColorStop(0, style.main);
    art.addColorStop(1, style.light);
    ctx.fillStyle = art;
    ctx.fillRect(48, 145, 416, 350);

    ctx.save();
    ctx.translate(256, 322);
    ctx.shadowColor = "#120d0a";
    ctx.shadowBlur = 24;
    ctx.lineJoin = "round";

    if (data.id === "bolshack-dragon") {
      // Great dragon with wings, horns and a fiery core.
      ctx.fillStyle = style.dark;
      ctx.beginPath();
      ctx.moveTo(-24, 90); ctx.lineTo(-170, -82); ctx.lineTo(-62, -48);
      ctx.lineTo(-108, -156); ctx.lineTo(0, -78); ctx.lineTo(108, -156);
      ctx.lineTo(62, -48); ctx.lineTo(170, -82); ctx.lineTo(24, 90);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = style.accent;
      ctx.beginPath(); ctx.ellipse(0, 18, 58, 108, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = style.main;
      ctx.beginPath(); ctx.moveTo(-48,-44); ctx.lineTo(-18,-122); ctx.lineTo(0,-68);
      ctx.lineTo(24,-122); ctx.lineTo(48,-44); ctx.lineTo(0,92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff1c2";
      ctx.beginPath(); ctx.arc(-20,-22,8,0,Math.PI*2); ctx.arc(20,-22,8,0,Math.PI*2); ctx.fill();
    } else if (data.id === "blaze-claw") {
      // Fast small dragon-like warrior charging forward.
      ctx.fillStyle = style.dark;
      ctx.beginPath(); ctx.moveTo(-125,105); ctx.lineTo(-58,-20); ctx.lineTo(-110,-118);
      ctx.lineTo(-8,-72); ctx.lineTo(92,-132); ctx.lineTo(58,-22); ctx.lineTo(142,76);
      ctx.lineTo(24,48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = style.accent;
      ctx.beginPath(); ctx.arc(8,-8,54,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = style.dark; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(-72,86); ctx.lineTo(112,-84); ctx.moveTo(-110,42); ctx.lineTo(80,-126); ctx.stroke();
    } else if (data.id === "kokko-lupia") {
      // A small fire bird with broad wings and a bright crest.
      ctx.fillStyle = style.dark;
      ctx.beginPath(); ctx.moveTo(0,90); ctx.bezierCurveTo(-150,35,-178,-90,-62,-72);
      ctx.bezierCurveTo(-34,-145,34,-145,62,-72); ctx.bezierCurveTo(178,-90,150,35,0,90); ctx.fill();
      ctx.fillStyle = style.accent;
      ctx.beginPath(); ctx.ellipse(0,12,52,72,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = "#f8e6a5";
      ctx.beginPath(); ctx.moveTo(-18,-52); ctx.lineTo(-42,-150); ctx.lineTo(0,-92);
      ctx.lineTo(42,-150); ctx.lineTo(18,-52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = style.dark;
      ctx.beginPath(); ctx.moveTo(36,4); ctx.lineTo(104,24); ctx.lineTo(36,38); ctx.fill();
    } else if (data.id === "yuai-no-tenbin") {
      // Spell illustration: two opposing magical scales and energy rings.
      ctx.strokeStyle = style.accent; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.arc(0,0,116,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle = style.dark;
      ctx.fillRect(-10,-112,20,210);
      ctx.fillRect(-100,-74,200,16);
      ctx.beginPath(); ctx.moveTo(0,-144); ctx.lineTo(-34,-88); ctx.lineTo(34,-88); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fff0b8"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-72,-58); ctx.lineTo(-112,36); ctx.lineTo(-30,36); ctx.closePath();
      ctx.moveTo(72,-58); ctx.lineTo(30,36); ctx.lineTo(112,36); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = style.light;
      ctx.beginPath(); ctx.arc(-72,50,34,0,Math.PI*2); ctx.arc(72,50,34,0,Math.PI*2); ctx.fill();
    } else {
      // Armored dragon warrior with shield and blazing spear.
      ctx.fillStyle = style.dark;
      ctx.beginPath(); ctx.moveTo(-96,110); ctx.lineTo(-70,-72); ctx.lineTo(-18,-116);
      ctx.lineTo(0,-162); ctx.lineTo(28,-104); ctx.lineTo(94,-62);
      ctx.lineTo(70,110); ctx.closePath(); ctx.fill();
      ctx.fillStyle = style.accent;
      ctx.beginPath(); ctx.moveTo(-42,-38); ctx.lineTo(0,-88); ctx.lineTo(46,-38);
      ctx.lineTo(30,62); ctx.lineTo(-30,62); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = style.light; ctx.lineWidth = 20;
      ctx.beginPath(); ctx.moveTo(90,112); ctx.lineTo(150,-150); ctx.stroke();
      ctx.fillStyle = "#fff0b8";
      ctx.beginPath(); ctx.moveTo(150,-176); ctx.lineTo(176,-112); ctx.lineTo(132,-124); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Type, race, ability and power panel
    ctx.fillStyle = "#f4e8cb";
    ctx.fillRect(44, 510, 424, 210);
    ctx.fillStyle = "#211b18";
    ctx.textAlign = "left";
    ctx.font = "bold 25px sans-serif";
    ctx.fillText(data.type + (data.race ? " / " + data.race : ""), 60, 548, 390);

    ctx.font = "22px sans-serif";
    const abilityText = data.abilities.join("  ");
    const words = abilityText.split("");
    let line = "";
    let y = 590;
    for (const character of words) {
      const test = line + character;
      if (ctx.measureText(test).width > 382 && line) {
        ctx.fillText(line, 60, y);
        line = character;
        y += 30;
        if (y > 674) break;
      } else {
        line = test;
      }
    }
    if (y <= 674 && line) ctx.fillText(line, 60, y);

    if (data.power !== undefined) {
      ctx.font = "bold 32px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(" power " + data.power, 450, 704);
    }

    ctx.strokeStyle = "#f8e8bd";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 484, 740);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  function createHandCard(data, i) {
    const handCard = new THREE.Group();
    const offset = i - 2;
    handCard.position.set(offset * 0.42, 3.35 - Math.abs(offset) * 0.025, 6.35 + Math.abs(offset) * 0.025);
    handCard.rotation.set(Math.PI / 2, offset * -0.025, offset * -0.105);
    handCard.userData.selected = false;
    handCard.userData.placed = false;
    handCard.userData.charged = false;
    handCard.userData.cardData = data;
    const selectionFrame = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.405, 0.052, -0.585),
        new THREE.Vector3(0.405, 0.052, -0.585),
        new THREE.Vector3(0.405, 0.052, 0.585),
        new THREE.Vector3(-0.405, 0.052, 0.585)
      ]),
      new THREE.LineBasicMaterial({ color: 0xffd21f, linewidth: 3 })
    );
    selectionFrame.visible = false;
    selectionFrame.userData.selectionFrame = true;
    handCard.add(selectionFrame);
    handCard.userData.selectionFrame = selectionFrame;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.075, 1.18), mat(0x171412, 0.48));
    edge.castShadow = true;
    edge.receiveShadow = true;
    handCard.add(edge);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.14), new THREE.MeshStandardMaterial({
      map: createCardFaceTexture(data), roughness: 0.52, metalness: 0.04
    }));
    face.rotation.x = -Math.PI / 2;
    face.position.y = 0.041;
    handCard.add(face);
    handCard.traverse(object => {
      if (object.isMesh) object.userData.handCard = handCard;
    });
    scene.add(handCard);
    handCards.push(handCard);
    return handCard;
  }

  handCardData.forEach((data, i) => createHandCard(data, i));
  // Engine-backed cards for shields, mana, graveyards, decks and both battle zones.
  const boardCardGroups = [];

  function createBoardCard(data, x, z, options = {}) {
    const group = new THREE.Group();
    group.position.set(x, 1.43, z);
    group.rotation.y = options.opponent ? Math.PI : 0;
    if (options.tapped) group.rotation.y += Math.PI / 2;

    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.075, 1.18),
      mat(0x171412, 0.48)
    );
    edge.castShadow = true;
    edge.receiveShadow = true;
    group.add(edge);

    if (options.faceDown) {
      const back = new THREE.Mesh(
        new THREE.PlaneGeometry(0.78, 1.14),
        mat(0x315078, 0.5)
      );
      back.rotation.x = -Math.PI / 2;
      back.position.y = 0.041;
      group.add(back);
      const emblem = new THREE.Mesh(
        new THREE.CircleGeometry(0.19, 24),
        mat(0xb7c8dc, 0.45)
      );
      emblem.rotation.x = -Math.PI / 2;
      emblem.position.y = 0.05;
      group.add(emblem);
    } else {
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(0.78, 1.14),
        new THREE.MeshStandardMaterial({
          map: createCardFaceTexture(data),
          roughness: 0.52,
          metalness: 0.04
        })
      );
      face.rotation.x = -Math.PI / 2;
      face.position.y = 0.041;
      group.add(face);
    }

    group.userData.cardData = data || null;
    group.userData.zone = options.zone || "";
    group.userData.placed = /field/.test(group.userData.zone);
    group.userData.charged = /mana/.test(group.userData.zone);
    if (data) {
      const selectionFrame = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-0.405, 0.052, -0.585),
          new THREE.Vector3(0.405, 0.052, -0.585),
          new THREE.Vector3(0.405, 0.052, 0.585),
          new THREE.Vector3(-0.405, 0.052, 0.585)
        ]),
        new THREE.LineBasicMaterial({ color: 0xffd21f, linewidth: 3 })
      );
      selectionFrame.visible = false;
      group.add(selectionFrame);
      group.userData.selectionFrame = selectionFrame;
    }
    group.userData.shieldIndex = options.shieldIndex;
    scene.add(group);
    boardCardGroups.push(group);
    return group;
  }

  function renderBoardCards() {
    for (const group of boardCardGroups) scene.remove(group);
    boardCardGroups.length = 0;
    opponentShieldMeshes.length = 0;

    const players = duel.state.players;
    const player = players[0];
    const cpu = players[1];

    // Resource rows: keep shields, deck and graveyard in separate lanes.
    // Shield spacing expands as needed; deck and graveyard stay outside the row.
    const shieldSpacing = 0.9;
    const resourceRowY = 3.35;
    const renderResourceRow = (side, shields, deck, graveyard, opponentSide) => {
      const shieldCount = shields.length;
      const shieldWidth = Math.max(0, (shieldCount - 1) * shieldSpacing);
      const sideOffset = Math.max(3.25, shieldWidth / 2 + 1.35);
      shields.forEach((data, i) => {
        const x = (i - (shieldCount - 1) / 2) * shieldSpacing;
        const mesh = createBoardCard(data, x, opponentSide ? -resourceRowY : resourceRowY, {
          opponent: opponentSide, faceDown: true,
          zone: opponentSide ? "opponent-shield" : "player-shield",
          shieldIndex: i
        });
        if (opponentSide) opponentShieldMeshes.push(mesh);
      });

      const deckX = side === "left" ? -sideOffset : sideOffset;
      const graveX = -deckX;
      const rowZ = opponentSide ? -resourceRowY : resourceRowY;
      for (let i = 0; i < Math.min(4, deck.length); i++) {
        createBoardCard(null, deckX + (side === "left" ? -1 : 1) * i * 0.035,
          rowZ + (opponentSide ? -1 : 1) * i * 0.035, {
            opponent: opponentSide, faceDown: true,
            zone: opponentSide ? "opponent-deck" : "player-deck"
          });
      }
      graveyard.slice(-4).forEach((data, i) =>
        createBoardCard(data,
          graveX + (side === "left" ? -1 : 1) * i * 0.08,
          rowZ + (opponentSide ? -1 : 1) * i * 0.08, {
            opponent: opponentSide,
            zone: opponentSide ? "opponent-graveyard" : "player-graveyard"
          })
      );
    };

    renderResourceRow("left", cpu.shields, cpu.deck, cpu.graveyard, true);
    renderResourceRow("right", player.shields, player.deck, player.graveyard, false);

    // Mana cards show their faces; tapped cards are turned sideways.
    cpu.mana.forEach((data, i) =>
      createBoardCard(data, (i - (cpu.mana.length - 1) / 2) * 0.9, -4.85, {
        opponent: true, tapped: !!data.tapped, zone: "opponent-mana"
      })
    );
    // Player mana cards remain the original hand-card objects in this scene.

    // Battle-zone creatures are also read directly from the engine.
    cpu.field.forEach((data, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = -2.4 + col * 1.2;
      const z = -1.85 - row * 0.85;
      (data.evolutionSources || []).forEach((source, stackIndex) => {
        createBoardCard(source, x + 0.12, z - 0.12 - stackIndex * 0.06, {
          opponent: true, zone: "opponent-evolution-source"
        });
      });
      createBoardCard(data, x, z, {
        opponent: true, tapped: !!data.tapped || !!data.attacked, zone: "opponent-field"
      });
    });
    // Player field cards remain the original hand-card objects in this scene.
    // Place every field creature from its current engine field index so cards never overlap.
    for (const [fieldIndex, data] of player.field.entries()) {
      const column = fieldIndex % 5;
      const row = Math.floor(fieldIndex / 5);
      const x = -2.4 + column * 1.2;
      const z = 1.85 - row * 0.85;
      (data.evolutionSources || []).forEach((source, stackIndex) => {
        createBoardCard(source, x + 0.12, z + 0.12 + stackIndex * 0.06, {
          zone: "player-evolution-source"
        });
      });
      const visual = handCards.find(item =>
        item.userData.cardData.instanceId === data.instanceId
      );
      if (visual) {
        visual.position.set(x, 1.47, z);
        visual.rotation.set(0, data.tapped || data.attacked ? Math.PI / 2 : 0, 0);
      }
    }
    for (const visual of handCards) {
      const data = visual.userData.cardData;
      const inMana = player.mana.find(card => card.instanceId === data.instanceId);
      if (inMana) visual.rotation.y = inMana.tapped ? Math.PI / 2 : 0;
    }
  }

  renderBoardCards();

  // Card zoom overlay: presentation only; it does not change duel state.
  const cardZoomOverlay = document.createElement("div");
  cardZoomOverlay.style.cssText = "position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:rgba(0,0,0,.78);pointer-events:auto;";
  const cardZoomPanel = document.createElement("div");
  cardZoomPanel.style.cssText = "width:min(88vw,360px);max-height:90%;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px;border:2px solid #d8bd83;border-radius:16px;background:linear-gradient(145deg,#30251d,#171310);box-shadow:0 12px 36px rgba(0,0,0,.6);color:#fff;text-align:center;";
  const cardZoomImage = document.createElement("img");
  cardZoomImage.alt = "拡大カード";
  cardZoomImage.style.cssText = "display:block;width:auto;height:min(58vh,480px);max-width:100%;object-fit:contain;border-radius:7px;box-shadow:0 5px 16px rgba(0,0,0,.55);";
  const cardZoomDetails = document.createElement("div");
  cardZoomDetails.style.cssText = "width:100%;font-size:14px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;";
  const cardZoomClose = document.createElement("button");
  cardZoomClose.textContent = "閉じる";
  cardZoomClose.style.cssText = "padding:10px 28px;border:1px solid #fff8;border-radius:10px;background:#79512f;color:white;font-size:15px;font-weight:bold;";
  cardZoomPanel.append(cardZoomImage, cardZoomDetails, cardZoomClose);
  cardZoomOverlay.appendChild(cardZoomPanel);
  root.appendChild(cardZoomOverlay);
  const closeCardZoom = () => { cardZoomOverlay.style.display = "none"; };
  cardZoomClose.addEventListener("click", closeCardZoom);
  cardZoomOverlay.addEventListener("click", event => {
    if (event.target === cardZoomOverlay) closeCardZoom();
  });
  function showCardZoom(data) {
    if (!data) return;
    const texture = createCardFaceTexture(data);
    cardZoomImage.src = texture.image.toDataURL("image/png");
    texture.dispose();
    const lines = [
      data.name || "カード",
      "文明：" + (data.civilization || "不明"),
      "コスト：" + (data.cost ?? "不明"),
      "種類：" + (data.type || "不明"),
      data.race ? "種族：" + data.race : "",
      data.power !== undefined ? "パワー：" + data.power : "",
      ...(data.abilities || [])
    ].filter(Boolean);
    cardZoomDetails.textContent = lines.join("\\n");
    cardZoomOverlay.style.display = "flex";
  }

  // Horizontally scrollable and reorderable hand
  let handScrollOffset = 0;
  let handCollapsed = false;
  const handCardSpacing = 0.55;
  const handViewportWidth = 3.45;
  let handOrder = handCards.map(card => card.userData.cardData.instanceId);

  function arrangeHand() {
    const remaining = handCards
      .filter(card => !card.userData.placed && !card.userData.charged)
      .sort((a, b) =>
        handOrder.indexOf(a.userData.cardData.instanceId) -
        handOrder.indexOf(b.userData.cardData.instanceId)
      );

    const center = (remaining.length - 1) / 2;
    // Allow either end card to be brought all the way to the center.
    const maxScroll = Math.max(0, center * handCardSpacing);
    handScrollOffset = THREE.MathUtils.clamp(handScrollOffset, -maxScroll, maxScroll);

    remaining.forEach((card, i) => {
      const offset = i - center;
      card.userData.baseX = offset * handCardSpacing - handScrollOffset;
      card.userData.baseY = 2.21;
      card.userData.baseZ = handCollapsed ? 8.15 : 6.35;
      card.rotation.z = offset * -0.018;
      card.userData.handIndex = i;
    });
  }

  function centerHandCard(card) {
    if (!card || card.userData.placed || card.userData.charged) return;
    const remaining = handCards
      .filter(item => !item.userData.placed && !item.userData.charged)
      .sort((a, b) =>
        handOrder.indexOf(a.userData.cardData.instanceId) -
        handOrder.indexOf(b.userData.cardData.instanceId)
      );
    const index = remaining.indexOf(card);
    if (index < 0) return;
    handScrollOffset = (index - (remaining.length - 1) / 2) * handCardSpacing;
    arrangeHand();
  }

  function reorderHandCard(card, clientX) {
    if (!card || card.userData.placed || card.userData.charged) return;
    const remaining = handCards
      .filter(item => !item.userData.placed && !item.userData.charged)
      .sort((a, b) =>
        handOrder.indexOf(a.userData.cardData.instanceId) -
        handOrder.indexOf(b.userData.cardData.instanceId)
      );
    const from = remaining.indexOf(card);
    if (from < 0 || remaining.length < 2) return;

    const rect = renderer.domElement.getBoundingClientRect();
    const normalizedX = (clientX - rect.left) / rect.width;
    const targetX = (normalizedX - 0.5) * handViewportWidth;
    const target = THREE.MathUtils.clamp(
      Math.round((targetX + handScrollOffset) / handCardSpacing +
        (remaining.length - 1) / 2),
      0,
      remaining.length - 1
    );
    if (target === from) return;

    remaining.splice(from, 1);
    remaining.splice(target, 0, card);
    handOrder = remaining.map(item => item.userData.cardData.instanceId)
      .concat(handOrder.filter(id =>
        !remaining.some(item => item.userData.cardData.instanceId === id)
      ));
    arrangeHand();
  }

  arrangeHand();

  function setHandCollapsed(collapsed) {
    handCollapsed = collapsed;
    arrangeHand();
    for (const card of handCards) {
      if (!card.userData.placed && !card.userData.charged) {
        card.userData.selected = false;
      }
    }
    if (handCollapsed && selectedCard && !selectedCard.userData.placed) {
      selectedCard.userData.selected = false;
      selectedCard = null;
    }
    updateActionButtons();
  }

  function syncHandFromEngine() {
    const player = duel.state.players[0];
    const activeIds = new Set([
      ...player.hand.map(c => c.instanceId),
      ...player.mana.map(c => c.instanceId),
      ...player.field.map(c => c.instanceId)
    ]);
    for (const visual of [...handCards]) {
      const id = visual.userData.cardData.instanceId;
      if (!activeIds.has(id)) {
        scene.remove(visual);
        const index = handCards.indexOf(visual);
        if (index >= 0) handCards.splice(index, 1);
        if (selectedCard === visual) selectedCard = null;
      }
    }
    const known = new Set(handCards.map(card => card.userData.cardData.instanceId));
    for (const data of player.hand) {
      if (!known.has(data.instanceId)) createHandCard(data, handCards.length);
    }
    for (const data of player.field) {
      if (!known.has(data.instanceId)) createHandCard(data, handCards.length);
    }
    for (const visual of handCards) {
      const data = visual.userData.cardData;
      visual.userData.placed = player.field.some(c => c.instanceId === data.instanceId);
      visual.userData.charged = player.mana.some(c => c.instanceId === data.instanceId);
    }
    arrangeHand();
    updateDuelStatus();
  }

  let phaseButton = null;
  function updateDuelStatus() {
    renderBoardCards();
    if (phaseButton) {
      phaseButton.disabled = duel.state.phase !== "main" || duel.state.activePlayer !== 0 || duel.state.winner !== null;
      phaseButton.textContent = duel.state.phase === "battle" ? "攻撃ステップ中" : "攻撃ステップへ";
    }
    const p = duel.state.players[0];
    const cpu = duel.state.players[1];
    deckCount.textContent = "あなた 山札:" + p.deck.length + " 手札:" + p.hand.length +
      " マナ:" + p.mana.length + " バトル:" + p.field.length + " シールド:" + p.shields.length +
      " ｜ CPU 山札:" + cpu.deck.length + " 手札:" + cpu.hand.length +
      " マナ:" + cpu.mana.length + " バトル:" + cpu.field.length + " シールド:" + cpu.shields.length +
      " ｜ " + (duel.state.winner !== null ? (duel.state.winner === 0 ? "あなたの勝利" : "CPUの勝利") :
      (duel.state.activePlayer === 0 ? "あなたのターン" : "CPUのターン"));
  }


  // Card selection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let selectedCard = null;
  let pendingEvolutionCard = null;
  let pendingEvolutionSource = null;
  let evolutionMode = "idle";

  function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
  }

  // 重なった手札では、最初に交差したカードではなく、
  // タップ位置に投影中心が最も近いカードを選ぶ。
  function getNearestHandCardHit(hits, event) {
    const candidates = new Map();
    for (const hit of hits) {
      let object = hit.object;
      while (object && !object.userData.handCard) object = object.parent;
      const card = object && object.userData.handCard;
      if (card && !candidates.has(card)) candidates.set(card, true);
    }
    if (!candidates.size) return null;

    const rect = renderer.domElement.getBoundingClientRect();
    let bestCard = null;
    let bestDistance = Infinity;
    for (const card of candidates.keys()) {
      card.updateWorldMatrix(true, false);
      const center = new THREE.Vector3(0, 0.04, 0);
      card.localToWorld(center);
      center.project(camera);
      const screenX = rect.left + (center.x + 1) * rect.width / 2;
      const screenY = rect.top + (1 - center.y) * rect.height / 2;
      const distance = Math.hypot(event.clientX - screenX, event.clientY - screenY);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestCard = card;
      }
    }
    return bestCard;
  }

  function selectCard(card) {
    if (selectedCard === card) {
      selectedCard.userData.selected = false;
      if (selectedCard.userData.selectionFrame) selectedCard.userData.selectionFrame.visible = false;
      selectedCard = null;
      updateActionButtons();
      return;
    }
    if (selectedCard) {
      selectedCard.userData.selected = false;
      if (selectedCard.userData.selectionFrame) selectedCard.userData.selectionFrame.visible = false;
    }
    selectedCard = card;
    selectedCard.userData.selected = true;
    if (selectedCard.userData.selectionFrame) selectedCard.userData.selectionFrame.visible = true;
    updateActionButtons();
  }

  function showEffectTargetChoice(title, candidates) {
    return new Promise(resolve => {
      const overlay = document.createElement("div");
      overlay.style.cssText = "position:fixed;inset:0;z-index:10020;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.76);padding:18px;box-sizing:border-box;";
      const panel = document.createElement("div");
      panel.style.cssText = "width:min(420px,100%);max-height:80vh;overflow:auto;background:#f4ead7;color:#2b2118;border:3px solid #80512f;border-radius:14px;padding:18px;box-shadow:0 8px 30px #0008;font-family:sans-serif;text-align:center;";
      const heading = document.createElement("div");
      heading.textContent = title;
      heading.style.cssText = "font-size:18px;font-weight:900;margin-bottom:12px;";
      panel.appendChild(heading);
      const finish = id => { overlay.remove(); resolve(id); };
      candidates.forEach(candidate => {
        const button = document.createElement("button");
        button.textContent = candidate.name + "（コスト" + candidate.cost + "）";
        button.style.cssText = "display:block;width:100%;margin:7px 0;padding:13px;border:0;border-radius:8px;background:#8a3d32;color:white;font-size:15px;font-weight:bold;";
        button.addEventListener("click", () => finish(candidate.instanceId));
        panel.appendChild(button);
      });
      overlay.appendChild(panel);
      root.appendChild(overlay);
    });
  }

  async function resolveBallistaPlayerChoice(effectResult) {
    // 1つの効果を最後まで解決してから、次の待機中効果へ進む。
    let pending = effectResult;
    while (pending) {
      if (pending.status === "needsTargetChoice" || pending.status === "needsHandChoice") {
        const chosenId = await showEffectTargetChoice(
          pending.event.cardName + (pending.status === "needsHandChoice" ? "：手札から出すカードを選択" : "：対象を選択"),
          pending.candidates
        );
        pending = duel.resolveNextEnterEffect(chosenId);
      } else if (pending.status === "needsDecision") {
        let decision = "yes";
        if (pending.decisionType === "tapMode") {
          decision = window.confirm("対象のクリーチャーをタップしますか？\nキャンセルを選ぶとアンタップします。") ? "tap" : "untap";
        } else if (pending.decisionType === "optionalBlocker") {
          decision = window.confirm("手札からブロッカーを1体出しますか？") ? "yes" : "no";
        } else if (pending.decisionType === "galawaldBattle") {
          decision = window.confirm("ガラワルドの効果で相手クリーチャーとバトルしますか？") ? "yes" : "no";
        } else if (pending.decisionType === "galawaldDraw") {
          decision = window.confirm("ガラワルドの効果でカードを1枚引きますか？") ? "yes" : "no";
        }
        pending = duel.resolveNextEnterEffect(null, decision);
      } else {
        pending = duel.resolveNextEnterEffect();
      }
      updateDuelStatus();
      syncHandFromEngine();
    }
  }

  // Use card: Battle Zone
  function completePlayerSummon(card, result) {
    if (!result.ok) { alert(result.message); return; }
    const fieldIndex = duel.state.players[0].field.findIndex(
      item => item.instanceId === card.userData.cardData.instanceId
    );
    card.userData.placed = true;
    card.userData.selected = false;
    const column = Math.max(0, fieldIndex) % 5;
    const row = Math.floor(Math.max(0, fieldIndex) / 5);
    card.position.set(-2.4 + column * 1.2, 1.47, 1.85 - row * 0.85);
    card.rotation.set(0, 0, 0);
    selectedCard = null;
    pendingEvolutionCard = null;
    pendingEvolutionSource = null;
    evolutionMode = "idle";
    arrangeHand();
    updateActionButtons();
    updateDuelStatus();
    syncHandFromEngine();
    if (result.enterEffect) resolveBallistaPlayerChoice(result.enterEffect);
  }

  function useSelectedCard() {
    if (!selectedCard) return;
    const card = selectedCard;
    const data = card.userData.cardData;
    if (data.keywords && data.keywords.evolution) {
      const candidates = duel.getEvolutionCandidates(data.instanceId);
      if (!candidates.length) {
        alert("進化元にできる火のドラゴンがバトルゾーンにいません。");
        return;
      }
      pendingEvolutionCard = card;
      pendingEvolutionSource = null;
      evolutionMode = "choose-source";
      card.userData.selected = false;
      selectedCard = null;
      updateActionButtons();
      alert("進化元にする火のドラゴンをバトルゾーンから選択してください。");
      return;
    }
    completePlayerSummon(card, duel.summon(data.instanceId));
  }

  function confirmEvolutionSummon() {
    if (!pendingEvolutionCard || !pendingEvolutionSource) return;
    const card = pendingEvolutionCard;
    const sourceId = pendingEvolutionSource.userData.cardData.instanceId;
    const validSource = duel.getEvolutionCandidates(
      card.userData.cardData.instanceId
    ).some(candidate => candidate.instanceId === sourceId);
    if (!validSource) {
      alert("選択したカードは進化元にできません。もう一度選択してください。");
      pendingEvolutionSource.userData.selected = false;
      pendingEvolutionSource = null;
      updateActionButtons();
      return;
    }
    completePlayerSummon(card, duel.summon(
      card.userData.cardData.instanceId,
      sourceId
    ));
  }

  function cancelEvolutionSummon() {
    if (pendingEvolutionCard) pendingEvolutionCard.userData.selected = false;
    if (pendingEvolutionSource) pendingEvolutionSource.userData.selected = false;
    pendingEvolutionCard = null;
    pendingEvolutionSource = null;
    evolutionMode = "idle";
    updateActionButtons();
  }

  // Charge card: Mana Zone
  function chargeSelectedCard() {
    if (!selectedCard) return;

    const card = selectedCard;
    const result = duel.charge(card.userData.cardData.instanceId);
    if (!result.ok) { alert(result.message); return; }

    const manaCount = handCards.filter(
      item => item.userData.charged
    ).length;

    card.userData.charged = true;
    card.userData.selected = false;

    // Mana zone: left side of player's view
    // Cards are arranged along the depth of the table.
    card.position.set(
      -2.25 + (manaCount % 6) * 0.9,
      1.47,
      4.85 + Math.floor(manaCount / 6) * 0.32
    );

    card.rotation.set(0, 0, 0);

    selectedCard = null;
    arrangeHand();
    updateActionButtons();
    updateDuelStatus();
  }

  // 攻撃対象は画面上のカード／相手エリアをタップして選ぶ。
  let attackMode = "idle";
  let attackSource = null;
  let attackTarget = null;
  let selectedShieldIndices = [];

  async function finishAttack(result) {
    if (!result.ok) {
      if (attackSource) {
        attackSource.rotation.set(0, attackSource.userData.cardData.tapped ? Math.PI / 2 : 0, 0);
        attackSource.userData.selected = false;
      }
      alert(result.message);
      attackMode = "idle";
      attackSource = null;
      attackTarget = null;
      selectedShieldIndices = [];
      updateActionButtons();
      return;
    }
    if (attackSource) {
      attackSource.userData.selected = false;
      const cardData = attackSource.userData.cardData;
      attackSource.rotation.set(0, cardData.tapped ? Math.PI / 2 : 0, 0);
    }
    attackMode = "idle";
    attackSource = null;
    attackTarget = null;
    selectedShieldIndices = [];
    selectedCard = null;
    updateActionButtons();
    updateDuelStatus();
    if (result.brokenCards && result.brokenCards.length) {
      await resolveShieldQueue(result.brokenCards, result.shieldOwnerIndex);
    }
    syncHandFromEngine();
    updateDuelStatus();
    alert(duel.state.log[0]);
  }

  function attackSelectedCard() {
    if (!selectedCard || !selectedCard.userData.placed) {
      alert("自分のバトルゾーンにいるクリーチャーをタップしてから「攻撃」を押してください。");
      return;
    }
    attackSource = selectedCard;
    attackSource.userData.selected = true;
    // 攻撃対象を選んでいる間も、攻撃クリーチャーをタップ状態で表示する。
    attackSource.rotation.set(0, Math.PI / 2, 0);
    attackMode = "choose-target";
    selectedShieldIndices = [];
    updateActionButtons();
    alert("相手のシールド、または相手のクリーチャーをタップしてください。");
  }

  function confirmShieldAttack() {
    if (!attackSource) return;
    const data = attackSource.userData.cardData;
    const needed = data.keywords && data.keywords.tBreaker ? 3 :
      data.keywords && data.keywords.wBreaker ? 2 : 1;
    if (selectedShieldIndices.length < Math.min(needed, duel.state.players[1].shields.length)) {
      alert("必要な枚数のシールドを選択してください。");
      return;
    }
    finishAttack(duel.attack(data.instanceId, "player", null, selectedShieldIndices));
  }

  // Action buttons: always-visible bottom taskbar + contextual card actions
  const bottomTaskbar = document.createElement("div");
  bottomTaskbar.style.cssText = `
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    min-height: calc(66px + env(safe-area-inset-bottom, 0px));
    padding: 8px 14px calc(8px + env(safe-area-inset-bottom, 0px));
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(25,20,17,.92);
    border-top: 1px solid rgba(255,255,255,.22);
    z-index: 10;
    pointer-events: auto;
  `;

  const buttonContainer = document.createElement("div");
  buttonContainer.style.cssText = `
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: calc(82px + env(safe-area-inset-bottom, 0px));
    display: none;
    flex-wrap: wrap;
    justify-content: center;
    gap: 9px;
    width: min(96%, 520px);
    z-index: 11;
    pointer-events: auto;
  `;

  function createButton(label, color, action, parent = buttonContainer) {
    const button = document.createElement("button");
    button.textContent = label;
    button.style.cssText = `
      padding: 11px 17px;
      border: 2px solid rgba(255,255,255,0.5);
      border-radius: 10px;
      background: ${color};
      color: white;
      font-size: 15px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 3px 8px rgba(0,0,0,0.35);
      touch-action: manipulation;
    `;
    button.addEventListener("pointerdown", event => event.stopPropagation());
    button.addEventListener("click", event => {
      event.stopPropagation();
      action();
    });
    parent.appendChild(button);
    return button;
  }

  const deckCount = document.createElement("div");
  deckCount.style.cssText = "position:absolute;top:calc(54px + env(safe-area-inset-top, 0px));left:50%;transform:translateX(-50%);z-index:10;padding:7px 10px;max-width:94%;border-radius:8px;background:rgba(25,20,17,.86);color:white;font-size:10px;font-weight:bold;text-align:center;pointer-events:none;";
  root.appendChild(deckCount);

  let cpuTurnRunning = false;
  const waitForCpuAction = ms => new Promise(resolve => setTimeout(resolve, ms));
  const showBlockChoice = (attacker, blockers) => new Promise(resolve => {
    const overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:20px;box-sizing:border-box;";
    const panel = document.createElement("div");
    panel.style.cssText = "width:min(420px,100%);background:#f4ead7;color:#2b2118;border:3px solid #80512f;border-radius:14px;padding:20px;box-shadow:0 8px 30px #0008;font-family:sans-serif;text-align:center;";
    const heading = document.createElement("div");
    heading.textContent = "CPUの「" + attacker.name + "」が攻撃！";
    heading.style.cssText = "font-size:18px;font-weight:bold;margin-bottom:8px;";
    const detail = document.createElement("div");
    detail.textContent = "ブロックしますか？ 使用するブロッカーを選んでください。";
    detail.style.cssText = "font-size:14px;margin-bottom:16px;";
    panel.append(heading, detail);
    const finish = value => { overlay.remove(); resolve(value); };
    blockers.forEach(card => {
      const button = document.createElement("button");
      button.textContent = "このクリーチャーでブロック：" + card.name + "（" + (card.power || 0) + "）";
      button.style.cssText = "display:block;width:100%;margin:8px 0;padding:13px 10px;border:0;border-radius:8px;background:#477448;color:white;font-size:15px;font-weight:bold;";
      button.addEventListener("click", () => finish(card.instanceId));
      panel.appendChild(button);
    });
    const decline = document.createElement("button");
    decline.textContent = "ブロックしない";
    decline.style.cssText = "display:block;width:100%;margin-top:12px;padding:13px 10px;border:0;border-radius:8px;background:#555;color:white;font-size:15px;font-weight:bold;";
    decline.addEventListener("click", () => finish("none"));
    panel.appendChild(decline);
    overlay.appendChild(panel);
    root.appendChild(overlay);
  });
  function showShieldReveal(cards, ownerIndex) {
    return new Promise(resolve => {
      const overlay = document.createElement("div");
      overlay.style.cssText = "position:fixed;inset:0;z-index:20000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.86);padding:12px;box-sizing:border-box;";
      const panel = document.createElement("div");
      panel.style.cssText = "width:min(760px,100%);max-height:94%;overflow:auto;background:linear-gradient(160deg,#f7edda,#d7c19b);color:#2b2118;border:3px solid #80512f;border-radius:18px;padding:16px 12px;box-shadow:0 10px 40px #000b;font-family:sans-serif;text-align:center;box-sizing:border-box;";
      const heading = document.createElement("div");
      heading.textContent = ownerIndex === 0 ? "ブレイクされたシールドを確認！" : "CPUのシールドを公開！";
      heading.style.cssText = "font-size:20px;font-weight:900;margin-bottom:6px;";
      const instruction = document.createElement("div");
      instruction.textContent = ownerIndex === 0
        ? "カードをタップして処理する順番を決めてください。"
        : "公開されたカードを確認してください。";
      instruction.style.cssText = "font-size:13px;line-height:1.5;margin-bottom:12px;";
      const cardRow = document.createElement("div");
      cardRow.style.cssText = "display:flex;justify-content:center;align-items:flex-start;gap:8px;flex-wrap:wrap;width:100%;margin:8px auto 14px;";
      panel.append(heading, instruction, cardRow);

      const order = [];
      const cardButtons = [];
      const hasAnyTrigger = cards.some(card => !!(card.keywords && card.keywords.sTrigger));
      const refreshOrder = () => {
        cardButtons.forEach((item, index) => {
          const orderIndex = order.indexOf(index);
          item.badge.textContent = orderIndex >= 0 ? String(orderIndex + 1) : "";
          item.badge.style.display = orderIndex >= 0 ? "flex" : "none";
          item.button.style.outline = orderIndex >= 0 ? "4px solid #e0a526" : "none";
          item.button.style.transform = orderIndex >= 0 ? "translateY(-5px)" : "none";
        });
        instruction.textContent = ownerIndex === 0
          ? (order.length === cards.length
            ? "順番が決まりました。S・トリガーを使用するか選んでください。"
            : "カードをタップして処理する順番を決めてください（" + order.length + "/" + cards.length + "枚）。")
          : "CPUが公開カードを順番に処理します。";
        confirmArea.replaceChildren();
        if (ownerIndex === 0 && order.length !== cards.length) return;
        if (ownerIndex === 0 && hasAnyTrigger) {
          addActionButton("S・トリガーを使用する", "#a43b2d", true);
          addActionButton("使用しない（すべて手札へ）", "#315d91", false);
        } else if (ownerIndex === 0) {
          addActionButton("手札に加える", "#315d91", false);
        } else {
          addActionButton(hasAnyTrigger ? "CPUがS・トリガーを使用" : "確認して続ける", "#a43b2d", hasAnyTrigger);
        }
      };
      const confirmArea = document.createElement("div");
      confirmArea.style.cssText = "display:flex;justify-content:center;gap:9px;flex-wrap:wrap;margin-top:12px;";
      panel.appendChild(confirmArea);
      const addActionButton = (label, color, useTrigger) => {
        const button = document.createElement("button");
        button.textContent = label;
        button.style.cssText = "padding:13px 15px;border:0;border-radius:10px;background:" + color + ";color:white;font-size:15px;font-weight:900;touch-action:manipulation;";
        button.addEventListener("click", () => {
          const chosenOrder = ownerIndex === 0 ? [...order] : cards.map((_, index) => index);
          overlay.remove();
          resolve({ order:chosenOrder, useTrigger });
        });
        confirmArea.appendChild(button);
      };

      cards.forEach((card, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.style.cssText = "position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;width:clamp(78px,20vw,145px);padding:5px;border:2px solid #80512f;border-radius:10px;background:#fff8e9;touch-action:manipulation;";
        const image = document.createElement("img");
        const texture = createCardFaceTexture(card);
        image.src = texture.image.toDataURL("image/png");
        texture.dispose();
        image.alt = card.name || "公開されたカード";
        image.style.cssText = "display:block;width:100%;aspect-ratio:0.69;object-fit:cover;border-radius:5px;";
        const name = document.createElement("span");
        name.textContent = card.name || "カード";
        name.style.cssText = "font-size:11px;font-weight:900;line-height:1.25;overflow-wrap:anywhere;";
        const badge = document.createElement("span");
        badge.style.cssText = "position:absolute;top:-9px;left:-9px;width:30px;height:30px;border-radius:50%;background:#d99a18;color:#fff;border:2px solid white;display:none;align-items:center;justify-content:center;font-size:17px;font-weight:900;box-shadow:0 2px 7px #0008;";
        button.append(image, name, badge);
        button.addEventListener("click", () => {
          if (ownerIndex !== 0) return;
          const existing = order.indexOf(index);
          if (existing >= 0) order.splice(existing, 1);
          else order.push(index);
          refreshOrder();
        });
        cardRow.appendChild(button);
        cardButtons.push({ button, badge });
      });
      refreshOrder();
      overlay.appendChild(panel);
      root.appendChild(overlay);
    });
  }

  async function resolveShieldQueue(cards, ownerIndex) {
    // CPUのシールドはCPU自身の非公開情報。画面には表示せず、CPU側で処理する。
    // プレイヤーのシールドだけ、持ち主であるプレイヤーに確認画面を表示する。
    const selection = ownerIndex === 0
      ? await showShieldReveal(cards, ownerIndex)
      : {
          order: cards.map((_, index) => index),
          useTrigger: cards.some(card => !!(card.keywords && card.keywords.sTrigger))
        };

    for (const index of selection.order) {
      const card = cards[index];
      if (!card) continue;
      const useThisTrigger = selection.useTrigger && !!(card.keywords && card.keywords.sTrigger);
      const shieldResult = duel.resolveShieldCard(ownerIndex, card, useThisTrigger);
      if (ownerIndex === 0 && shieldResult && shieldResult.enterEffect) {
        await resolveBallistaPlayerChoice(shieldResult.enterEffect);
      }
      syncHandFromEngine();
      updateDuelStatus();
    }
  }

  phaseButton = createButton("攻撃ステップへ", "#8a6334", () => {
    const result = duel.advanceToBattle();
    if (!result.ok) { alert(result.message); return; }
    phaseButton.disabled = true;
    phaseButton.textContent = "攻撃ステップ中";
    updateDuelStatus();
  }, bottomTaskbar);

  const endTurnButton = createButton("ターン終了", "#477448", async () => {
    if (cpuTurnRunning || duel.state.winner !== null || duel.state.activePlayer !== 0) return;
    cpuTurnRunning = true;
    endTurnButton.disabled = true;
    endTurnButton.textContent = "相手のターン中…";
    try {
      duel.beginCpuTurn();
      syncHandFromEngine();
      await waitForCpuAction(700);

      if (duel.state.winner === null) {
        if (duel.cpuCharge()) syncHandFromEngine();
        await waitForCpuAction(650);
      }

      while (duel.state.winner === null && duel.cpuSummonOne()) {
        syncHandFromEngine();
        await waitForCpuAction(750);
      }

      if (duel.state.winner === null) duel.beginCpuBattle();

      while (duel.state.winner === null) {
        const attackResult = duel.cpuAttackOne("ask");
        if (!attackResult) break;

        let resolvedAttack;
        if (attackResult.needsBlockChoice) {
          const decision = await showBlockChoice(attackResult.attacker, attackResult.blockers);
          resolvedAttack = duel.cpuAttackOne(decision);
        } else {
          // "ask"の時点でブロッカー選択が不要なら攻撃はすでに解決済み。
          // もう一度cpuAttackOneを呼ぶと、シールド破壊結果を取りこぼす。
          resolvedAttack = attackResult;
        }

        if (resolvedAttack && resolvedAttack.brokenCards && resolvedAttack.brokenCards.length) {
          await resolveShieldQueue(resolvedAttack.brokenCards, resolvedAttack.shieldOwnerIndex);
        }
        syncHandFromEngine();
        updateDuelStatus();
        await waitForCpuAction(950);
      }

      if (duel.state.winner === null) {
        await waitForCpuAction(500);
        duel.finishCpuTurn();
      }
      syncHandFromEngine();
    } finally {
      cpuTurnRunning = false;
      endTurnButton.disabled = duel.state.winner !== null;
      endTurnButton.textContent = "ターン終了";
      phaseButton.disabled = duel.state.phase !== "main" || duel.state.activePlayer !== 0 || duel.state.winner !== null;
      phaseButton.textContent = duel.state.phase === "battle" ? "攻撃ステップ中" : "攻撃ステップへ";
    }
  }, bottomTaskbar);

  const attackButton = createButton("攻撃", "#8a3d87", attackSelectedCard);
  const directAttackButton = createButton("ダイレクトアタック｜ここをタップ", "#b52f2f", () => {
    if (!attackSource || duel.state.players[1].shields.length !== 0) return;
    finishAttack(duel.attack(attackSource.userData.cardData.instanceId, "player"));
  });
  const cancelAttackButton = createButton("攻撃をキャンセル", "#666666", () => {
    if (attackSource) {
      attackSource.userData.selected = false;
      attackSource.rotation.set(0, attackSource.userData.cardData.tapped ? Math.PI / 2 : 0, 0);
    }
    attackMode = "idle";
    attackSource = null;
    attackTarget = null;
    selectedShieldIndices = [];
    selectedCard = null;
    updateActionButtons();
  });
  const confirmAttackButton = createButton("攻撃を確定", "#8a3d87", confirmShieldAttack);
  const confirmEvolutionButton = createButton("進化元を確定して召喚", "#a33c32", confirmEvolutionSummon);
  const cancelEvolutionButton = createButton("進化選択をキャンセル", "#666666", cancelEvolutionSummon);
  const summonButton = createButton("召喚", "#a33c32", useSelectedCard);
  const chargeButton = createButton("マナチャージ", "#315d91", chargeSelectedCard);
  const detailButton = createButton("詳細", "#5b5148", () => {
    if (selectedCard && selectedCard.userData.cardData) showCardZoom(selectedCard.userData.cardData);
  });

  function updateActionButtons() {
    buttonContainer.replaceChildren();
    if (evolutionMode !== "idle") {
      if (pendingEvolutionSource) buttonContainer.appendChild(confirmEvolutionButton);
      buttonContainer.appendChild(cancelEvolutionButton);
      buttonContainer.style.display = "flex";
      return;
    }
    if (attackMode !== "idle") {
      if (attackMode === "choose-target" && duel.state.players[1].shields.length === 0) {
        buttonContainer.appendChild(directAttackButton);
      }
      if (attackMode === "choose-shields" && selectedShieldIndices.length) {
        buttonContainer.appendChild(confirmAttackButton);
      }
      buttonContainer.appendChild(cancelAttackButton);
      buttonContainer.style.display = "flex";
      return;
    }
    if (!selectedCard) {
      buttonContainer.style.display = "none";
      return;
    }

    buttonContainer.appendChild(detailButton);
    if (selectedCard.userData.placed) {
      if (duel.state.phase === "battle" && duel.state.activePlayer === 0) {
        buttonContainer.appendChild(attackButton);
      }
      buttonContainer.style.display = "flex";
      return;
    }

    if (!selectedCard.userData.charged) {
      const data = selectedCard.userData.cardData;
      if (!String(data.type || "").includes("呪文")) {
        buttonContainer.appendChild(summonButton);
      }
      buttonContainer.appendChild(chargeButton);
    }

    buttonContainer.style.display = buttonContainer.childElementCount ? "flex" : "none";
  }

  updateDuelStatus();
  root.appendChild(bottomTaskbar);
  root.appendChild(buttonContainer);

  // View and leave controls
  const viewControls = document.createElement("div");
  viewControls.style.cssText = "position:absolute;top:calc(62px + env(safe-area-inset-top, 0px));right:12px;z-index:12;display:flex;flex-direction:column;gap:9px;pointer-events:auto;";

  function createUtilityButton(label, color, action) {
    const button = document.createElement("button");
    button.textContent = label;
    button.style.cssText = `
      min-width:104px;padding:11px 13px;border:1px solid rgba(255,255,255,.55);
      border-radius:10px;background:${color};color:#fff;font-size:13px;
      font-weight:800;box-shadow:0 3px 9px rgba(0,0,0,.4);
      touch-action:manipulation;
    `;
    button.addEventListener("pointerdown", event => event.stopPropagation());
    button.addEventListener("click", event => {
      event.stopPropagation();
      action();
    });
    viewControls.appendChild(button);
    return button;
  }

  const viewButton = createUtilityButton("真上から見る", "#315d91", () => {
    overheadView = !overheadView;
    viewButton.textContent = overheadView ? "通常視点に戻す" : "真上から見る";
    updateCamera();
  });

  createUtilityButton("離席する", "#8d3029", () => {
    if (window.confirm("対戦を終了してショップに戻りますか？")) {
      window.location.href = "./index.html";
    }
  });

  root.appendChild(viewControls);

  // Pointer interaction: swipe the lower hand area to browse cards
  const handPointers = new Map();

  renderer.domElement.addEventListener("pointerdown", event => {
    const rect = renderer.domElement.getBoundingClientRect();

    // Evolution source selection takes priority over the lower hand swipe area.
    // This prevents the lowered hand region from swallowing battle-zone taps.
    if (evolutionMode === "choose-source") {
      updatePointer(event);
      const fieldCards = handCards.filter(card => card.userData.placed);
      const fieldHits = raycaster.intersectObjects(fieldCards, true);
      const hit = getNearestHandCardHit(fieldHits, event);
      if (hit) {
          const hitData = hit.userData.cardData;
          const candidates = duel.getEvolutionCandidates(
            pendingEvolutionCard.userData.cardData.instanceId
          );
          const candidate = candidates.find(c => c.instanceId === hitData.instanceId);
          if (candidate) {
            if (pendingEvolutionSource) pendingEvolutionSource.userData.selected = false;
            pendingEvolutionSource = hit;
            pendingEvolutionSource.userData.selected = true;
            updateActionButtons();
            alert("進化元：" + candidate.name + "。このカードでよければ「進化元を確定して召喚」を押してください。");
          } else {
            alert("このクリーチャーは進化元にできません。火のドラゴンを選択してください。");
          }
      }
      renderer.domElement.setPointerCapture(event.pointerId);
      event.preventDefault();
      return;
    }

    if (event.clientY >= rect.top + rect.height * 0.48) {
      updatePointer(event);

      const availableCards = handCards.filter(
        card => card.userData.placed || card.userData.charged || (!card.userData.placed && !card.userData.charged)
      );
      const hits = raycaster.intersectObjects(availableCards, true);
      const hitCard = getNearestHandCardHit(hits, event);

      handPointers.set(event.pointerId, {
        startX: event.clientX,
        lastX: event.clientX,
        startY: event.clientY,
        card: hitCard,
        dragging: false,
        emptyTap: !hitCard
      });

      renderer.domElement.setPointerCapture(event.pointerId);
      event.preventDefault();
      return;
    }

    if (overheadView) return;

    // 通常視点は固定。攻撃中は相手側のカード／シールドを対象判定する。
    if (attackMode === "idle") setHandCollapsed(true);
    updatePointer(event);

    if (attackMode !== "idle") {
      const shieldHits = raycaster.intersectObjects(opponentShieldMeshes, true);
      if (shieldHits.length) {
        const shieldGroup = shieldHits[0].object;
        let shieldMesh = shieldGroup;
        while (shieldMesh && shieldMesh.userData.shieldIndex === undefined) shieldMesh = shieldMesh.parent;
        if (shieldMesh && shieldMesh.userData.shieldIndex !== undefined) {
          const index = shieldMesh.userData.shieldIndex;
          const data = attackSource && attackSource.userData.cardData;
          const needed = data && data.keywords && data.keywords.tBreaker ? 3 :
            data && data.keywords && data.keywords.wBreaker ? 2 : 1;
          const max = Math.min(needed, duel.state.players[1].shields.length);
          if (selectedShieldIndices.includes(index)) {
            selectedShieldIndices = selectedShieldIndices.filter(i => i !== index);
          } else if (selectedShieldIndices.length < max) {
            selectedShieldIndices.push(index);
          }
          attackMode = "choose-shields";
          updateActionButtons();
        }
      } else {
        const opponentCards = boardCardGroups.filter(group => group.userData.zone === "opponent-field");
        const creatureHits = raycaster.intersectObjects(opponentCards, true);
        if (creatureHits.length && attackSource) {
          const hitObject = creatureHits[0].object;
          let targetGroup = hitObject;
          while (targetGroup && targetGroup.userData.zone !== "opponent-field") targetGroup = targetGroup.parent;
          const targetData = targetGroup && targetGroup.userData.cardData;
          if (targetData) {
            const result = duel.attack(attackSource.userData.cardData.instanceId, "creature", targetData.instanceId);
            finishAttack(result);
          }
        } else {
          const playerAreaHits = raycaster.intersectObjects(opponentTargetMeshes, true);
          if (playerAreaHits.length && duel.state.players[1].shields.length === 0) {
            finishAttack(duel.attack(attackSource.userData.cardData.instanceId, "player"));
          }
        }
      }
      renderer.domElement.setPointerCapture(event.pointerId);
      event.preventDefault();
      return;
    }

    // Board cards are selected first; card details open only from the action button.
    const boardHits = raycaster.intersectObjects(boardCardGroups, true);
    if (boardHits.length) {
      let boardGroup = boardHits[0].object;
      while (boardGroup && !boardGroup.userData.zone) boardGroup = boardGroup.parent;
      if (boardGroup && boardGroup.userData.cardData &&
          /mana|graveyard|field/.test(boardGroup.userData.zone)) {
        selectCard(boardGroup);
        renderer.domElement.setPointerCapture(event.pointerId);
        event.preventDefault();
        return;
      }
    }

    const fieldCards = handCards.filter(card => card.userData.placed);
    const fieldHits = raycaster.intersectObjects(fieldCards, true);
    const hit = getNearestHandCardHit(fieldHits, event);
    if (hit && evolutionMode === "idle") selectCard(hit);
    renderer.domElement.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  renderer.domElement.addEventListener("pointermove", event => {
    const handPointer = handPointers.get(event.pointerId);
    if (!handPointer) return;

    const deltaX = event.clientX - handPointer.lastX;
    const totalX = event.clientX - handPointer.startX;
    const totalY = event.clientY - handPointer.startY;

    if (!handPointer.dragging && Math.hypot(totalX, totalY) > 8) {
      handPointer.dragging = true;
    }

    if (handPointer.dragging) {
      const available = handCards.filter(
        card => !card.userData.placed && !card.userData.charged
      );
      if (handPointer.card) {
        // Dragging a card changes its order; dragging empty space scrolls the hand.
        reorderHandCard(handPointer.card, event.clientX);
      } else {
        const maxScroll = Math.max(0, (available.length - 1) / 2 * handCardSpacing);
        const rect = renderer.domElement.getBoundingClientRect();
        handScrollOffset = THREE.MathUtils.clamp(
          handScrollOffset - deltaX * (7.0 / rect.width),
          -maxScroll,
          maxScroll
        );
        arrangeHand();
      }
    }

    handPointer.lastX = event.clientX;
    event.preventDefault();
  });

  function finishHandGesture(event) {
    const handPointer = handPointers.get(event.pointerId);
    if (!handPointer) return;

    if (!handPointer.dragging && handPointer.card) {
      centerHandCard(handPointer.card);
      selectCard(handPointer.card);
    } else if (!handPointer.dragging && handPointer.emptyTap && attackMode === "idle") {
      setHandCollapsed(!handCollapsed);
    }

    handPointers.delete(event.pointerId);

    if (renderer.domElement.hasPointerCapture(event.pointerId)) {
      renderer.domElement.releasePointerCapture(event.pointerId);
    }
  }

  renderer.domElement.addEventListener("pointerup", finishHandGesture);
  renderer.domElement.addEventListener("pointercancel", event => {
    handPointers.delete(event.pointerId);
  });

  // Ceiling light
  const ceiling = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 12),
    mat(0xffe1a6, 0.3)
  );

  ceiling.position.set(0, 8, -1);
  scene.add(ceiling);

  // Resize
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = innerWidth < 600 ? 54 : 48;
    camera.updateProjectionMatrix();

    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  }

  addEventListener("resize", resize);
  resize();

  loading.hidden = true;

  // Animation
  function animate() {
    requestAnimationFrame(animate);

    opponent.position.y =
      Math.sin(performance.now() * 0.0008) * 0.018;

    for (const handCard of handCards) {
      if (
        handCard.userData.placed ||
        handCard.userData.charged
      ) {
        continue;
      }

      const targetY = handCard.userData.baseY +
        (handCard.userData.selected ? 0.34 : 0);

      handCard.position.x +=
        (handCard.userData.baseX - handCard.position.x) * 0.22;

      handCard.position.y +=
        (targetY - handCard.position.y) * 0.22;

      handCard.position.z +=
        (handCard.userData.baseZ - handCard.position.z) * 0.22;
    }

    renderer.render(scene, camera);
  }

  animate();

} catch (err) {
  console.error(err);
  loading.hidden = true;
  errorBox.hidden = false;
}
