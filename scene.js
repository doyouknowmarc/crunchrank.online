/* The hero. A heap of crisps in real 3D; the headline drops in, slams into
   the heap and blasts the crisps into the air, with sound. Clicking a crisp
   cracks it. Thirteen looks share one physics engine: ?v=1 … ?v=13; the
   switcher on the page offers the current shortlist.
   Looks 6–12 use thick crisp meshes and a 3D wordmark built with Forma
   (models.js). Needs WebGL and a connection for three.js; otherwise the
   plain HTML headline stays visible. */
(async function () {
  "use strict";

  var COMIC = { env: ["#ffffff", "#ffd890", "#ff9040"], key: [0xffffff, 3.0, -4, 7, 9], rim: [0xffffff, 0.6], exposure: 1.1, sss: 0.05, rimAmt: 0, rimCol: [1, 1, 1], glint: 0, toon: 1, bloom: null, ca: 0, vig: 0, grain: 0, haze: 0, dust: [1, 0.96, 0.86], dustAdd: false, fog: null };
  var LOOKS = {
    1: { name: "Paprika blast", fog: [0xb5200c, 13, 31], env: ["#fff3d6", "#ff9a4a", "#7a1206"], key: [0xfff1d0, 2.6, -4, 7, 9], rim: [0xff5a1e, 1.4],
         exposure: 1.15, sss: 0.10, rimAmt: 0.22, rimCol: [1, 0.55, 0.2], glint: 1.2, toon: 0, bloom: [0.22, 0.6, 0.92], ca: 0.0012, vig: 0.3, grain: 0.03, haze: 0,
         dust: [1, 0.62, 0.3], dustAdd: true, title: { top: "#fffaf0", bot: "#ffe7b0", ext: 0x5a1006, tag: "#fff4dc", glow: "rgba(58,14,8,.75)" } },
    2: { name: "Deep fryer", fog: [0x160802, 11, 28], env: ["#ffd27a", "#c85a0a", "#1a0700"], key: [0xffc070, 2.1, -3, 6, 9], rim: [0xff7a10, 2.8],
         exposure: 1.0, sss: 0.16, rimAmt: 0.5, rimCol: [1, 0.5, 0.08], glint: 2.2, toon: 0, bloom: [0.38, 0.7, 0.86], ca: 0.0016, vig: 0.55, grain: 0.04, haze: 0.003,
         dust: [1, 0.7, 0.2], dustAdd: true, title: { top: "#ffe9a8", bot: "#ffb52c", ext: 0x2a0e00, tag: "#ffe9b0", glow: "rgba(20,8,0,.9)" } },
    3: { name: "Spotlight", fog: [0x050101, 10, 25], env: ["#ffffff", "#3a0e08", "#000000"], key: [0xffffff, 4.4, 0, 11, 4], rim: [0xff2a0a, 2.2],
         exposure: 1.0, sss: 0.12, rimAmt: 0.5, rimCol: [1, 0.3, 0.1], glint: 2.5, toon: 0, bloom: [0.4, 0.8, 0.88], ca: 0.001, vig: 0.7, grain: 0.06, haze: 0,
         dust: [1, 0.82, 0.62], dustAdd: true, title: { top: "#ffffff", bot: "#ffd9a0", ext: 0x8a1408, tag: "#fff4dc", glow: "rgba(0,0,0,.9)" } },
    4: { name: "Holo foil", fog: null, env: ["#ffffff", "#ffe2b0", "#ffb08a"], key: [0xffffff, 2.4, -4, 7, 9], rim: [0x9a7bff, 1.6],
         exposure: 1.1, sss: 0.08, rimAmt: 0.18, rimCol: [0.7, 0.55, 1], glint: 2.0, toon: 0, bloom: [0.2, 0.5, 0.9], ca: 0.003, vig: 0.12, grain: 0.02, haze: 0,
         dust: [0.83, 0.16, 0.07], dustAdd: false, title: { top: "#ff4a22", bot: "#c81e0a", ext: 0x3a0e08, tag: "#3a0e08", glow: "rgba(255,255,255,.9)" } },
    5: Object.assign({}, COMIC, { name: "Comic crunch", title: { top: "#fffaf0", bot: "#fffaf0", ext: 0x1a0703, tag: "#1a0703", glow: null, stroke: "#1a0703", banner: { bg: "#d42a12", ink: "#fffaf0" } } }),

    // ----- Forma meshes from here on -----
    6: Object.assign({}, COMIC, { name: "Comic 3D", meshes: ["ridged", "classic", "blister", "kettle"], outline: { w: 0.035, color: 0x1a0703 }, dust: [1, 1, 1],
         title: { tag: "#1a0703", glow: null, banner: { bg: "#d42a12", ink: "#fffaf0" } }, t3: { top: "#fffaf0", bot: "#ffefc4", side: "#d42a12", sweep: 0, outline: 0.07 } }),
    7: { name: "Studio kettle", meshes: ["kettle", "blister", "classic", "ridged"], fog: [0xf0b78a, 17, 42], env: ["#ffffff", "#ffd9b0", "#c8501a"], key: [0xffffff, 2.8, -4, 7, 9], rim: [0xffa060, 1.0],
         exposure: 1.1, sss: 0.14, rimAmt: 0.2, rimCol: [1, 0.6, 0.3], glint: 1.5, toon: 0, bloom: [0.15, 0.5, 0.95], ca: 0.0008, vig: 0.2, grain: 0.02, haze: 0,
         dust: [0.85, 0.25, 0.1], dustAdd: false, title: { tag: "#3a0e08", glow: null, banner: { bg: "#3a0e08", ink: "#fff4dc" } }, t3: { top: "#ff5a2a", bot: "#c81e0a", side: "#6a1206", sweep: 0.35 } },
    8: { name: "Neon grid", meshes: ["stack", "ridged", "classic"], mat: "neon", fog: [0x05000f, 12, 30], env: ["#402060", "#100020", "#000000"], key: [0xffffff, 1, -4, 7, 9], rim: [0xff3df0, 1],
         exposure: 1.0, sss: 0, rimAmt: 0, rimCol: [1, 1, 1], glint: 0, toon: 3, bloom: [0.4, 0.5, 0.62], ca: 0.002, vig: 0.5, grain: 0.04, haze: 0, tints: [0x27e0ff, 0xff3df0, 0xffe14a],
         dust: [0.3, 0.9, 1], dustAdd: true, title: { tag: "#e8f8ff", glow: "rgba(5,0,20,.9)" }, t3: { top: "#ff3df0", bot: "#27e0ff", side: "#12003a", sweep: 0.4 } },
    9: { name: "Gold rush", meshes: ["stack", "kettle", "ridged"], mat: "gold", fog: [0x050301, 12, 30], env: ["#fff6d8", "#b06a10", "#1a0c00"], key: [0xfff0c8, 3.0, -4, 7, 9], rim: [0xffa020, 2.0],
         exposure: 1.1, sss: 0, rimAmt: 0.15, rimCol: [1, 0.75, 0.3], glint: 3, toon: 0, bloom: [0.5, 0.7, 0.82], ca: 0.001, vig: 0.6, grain: 0.04, haze: 0,
         dust: [1, 0.8, 0.3], dustAdd: true, title: { tag: "#ffe9b0", glow: "rgba(0,0,0,.9)" }, t3: { top: "#fff4b8", bot: "#d98e12", side: "#4a2800", sweep: 1 } },
    10: { name: "Clay", meshes: ["classic", "stack", "kettle"], mat: "clay", fog: null, env: ["#ffffff", "#ffe8d8", "#d8c0f0"], key: [0xffffff, 2.6, -4, 7, 9], rim: [0xffffff, 0.8],
         exposure: 1.0, sss: 0, rimAmt: 0, rimCol: [1, 1, 1], glint: 0, toon: 0, bloom: null, ca: 0, vig: 0.1, grain: 0.03, haze: 0, tints: [0xff8a66, 0xffd166, 0x7fd6c2, 0xb9a2f0, 0xff9db5],
         dust: [1, 0.55, 0.4], dustAdd: false, title: { tag: "#5a2a3a", glow: "rgba(255,250,245,.9)" }, t3: { top: "#ff6a4a", bot: "#ff6a4a", side: "#b8402a", sweep: 0 } },
    11: Object.assign({}, COMIC, { name: "Wasteland ink", meshes: ["blister", "kettle", "ridged", "classic"], toon: 2, inked: true, outline: { w: 0.042, color: 0x0d0906 }, ink: 0.85, grain: 0.05, vig: 0.3,
         key: [0xffffff, 3.2, -5, 6, 8], dust: [0.9, 0.75, 0.5], title: { tag: "#fff4dc", glow: "rgba(13,9,6,.95)" }, t3: { top: "#ffd21e", bot: "#f29a0c", side: "#5a2a05", sweep: 0, outline: 0.085 } }),
    12: Object.assign({}, COMIC, { name: "Top-down crash", meshes: ["ridged", "classic", "blister", "kettle", "stack"], top: true, outline: { w: 0.035, color: 0x1a0703 }, ink: 0, key: [0xffffff, 3.0, -5, 6, 9],
         title: { tag: "#1a0703", glow: "rgba(255,250,235,.95)" }, t3: { top: "#fffaf0", bot: "#fff3d6", side: "#d42a12", sweep: 0, outline: 0.07 } })
  };
  // realistic crisps from look 7 on the comic page of look 5, inked
  LOOKS[13] = Object.assign({}, LOOKS[7], { name: "Kettle comic", fog: null, outline: { w: 0.03, color: 0x1a0703 }, bloom: null, ca: 0, vig: 0, grain: 0,
    dust: [1, 0.96, 0.86], title: { tag: "#1a0703", glow: null, banner: { bg: "#d42a12", ink: "#fffaf0" } }, t3: { top: "#fffaf0", bot: "#ffefc4", side: "#d42a12", sweep: 0, outline: 0.07 } });
  var SHORTLIST = [13, 5, 6, 7];         // what the switcher offers; every look still opens with ?v=
  var params = new URLSearchParams(location.search);
  var lookId = parseInt(params.get("v"), 10);
  if (!LOOKS[lookId]) lookId = 13;
  // what the crisps do when you scroll down
  var SCROLLS = { rise: "Rise", fountain: "Fountain", swirl: "Swirl", part: "Part" };
  var scrollMode = params.get("s");
  if (!SCROLLS[scrollMode]) scrollMode = "part";
  var L = LOOKS[lookId];
  var TOP = !!L.top;
  var CAPTURE = params.has("capture");                              // recording aid: no UI, frames stepped from outside
  document.documentElement.dataset.look = lookId;
  if (CAPTURE) document.documentElement.classList.add("capture");

  var canvas = document.getElementById("scene");
  var hero = document.querySelector(".hero");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WARP = Math.max(1, parseInt(params.get("warp"), 10) || 1);   // testing aid: simulate faster than real time
  var THREE, PP = null;

  /* ---------- sound: everything is synthesised, no audio files ---------- */
  var Sound = (function () {
    var AC = window.AudioContext || window.webkitAudioContext, ctx = null, master = null, buf = null;
    var muted = false;
    try { muted = localStorage.getItem("crunchrank-mute") === "1"; } catch (e) { /* private mode */ }
    function ensure() {
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = 0.85;
        var comp = ctx.createDynamicsCompressor();
        master.connect(comp); comp.connect(ctx.destination);
        buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      return ctx;
    }
    function live() { return ctx && ctx.state === "running" && !muted && WARP === 1 && !CAPTURE; }
    function burst(t, dur, type, f0, f1, q, peak, attack) {
      var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      var f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
      f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.05);
    }
    function tone(t, type, f0, f1, dur, peak) {
      var o = ctx.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
      var g = ctx.createGain();
      g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    }
    return {
      unlock: function () { var c = ensure(); if (c && c.state !== "running") c.resume(); },
      running: function () { return !!ctx && ctx.state === "running"; },
      watch: function (cb) {                // tells the page when the browser lets audio play (often only after the first click)
        var c = ensure(); if (!c) return false;
        c.addEventListener("statechange", cb);
        if (c.state !== "running") { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); }
        return true;
      },
      muted: function () { return muted; },
      toggle: function () { muted = !muted; try { localStorage.setItem("crunchrank-mute", muted ? "1" : "0"); } catch (e) { /* ignore */ } },
      whoosh: function (dur) {              // the headline falling
        if (!live()) return;
        var t = ctx.currentTime;
        burst(t, dur + 0.04, "bandpass", 220, 3400, 1.4, 0.55, dur * 0.92);
      },
      slice: function () {                  // a blade through foil, then the crisps tumbling out
        var c0 = ensure(); if (!c0 || muted || CAPTURE) return;
        if (c0.state !== "running") c0.resume();
        var t = ctx.currentTime + 0.01, i;
        burst(t, 0.13, "highpass", 1800, 9000, 1.2, 0.75, 0.01);
        tone(t, "sine", 2600, 5200, 0.09, 0.12);
        burst(t + 0.1, 0.2, "bandpass", 3200, 1400, 1.5, 0.35, 0.01);
        for (i = 0; i < 8; i++) burst(t + 0.16 + Math.random() * 0.25, 0.02, "bandpass", 2500 + Math.random() * 3500, 1500, 2, 0.2, 0.002);
        tone(t + 0.3, "sine", 110, 50, 0.16, 0.4);
        for (i = 0; i < 26; i++) burst(t + 0.3 + Math.random() * 0.9, 0.01 + Math.random() * 0.02, "bandpass", 2200 + Math.random() * 4500, 1800, 3, 0.08 + Math.random() * 0.16, 0.002);
      },
      rip: function () {                    // the bag tearing open, then crisps tumbling out
        var c0 = ensure(); if (!c0 || muted || CAPTURE) return;
        if (c0.state !== "running") c0.resume();
        var t = ctx.currentTime + 0.01, i;
        burst(t, 0.34, "highpass", 700, 4200, 0.7, 0.5, 0.012);
        for (i = 0; i < 16; i++) burst(t + i * 0.02 + Math.random() * 0.008, 0.028, "bandpass", 1500 + Math.random() * 3000, 800, 1.3, 0.55 * (1 - i / 22), 0.002);
        tone(t + 0.3, "sine", 120, 50, 0.18, 0.5);
        for (i = 0; i < 26; i++) burst(t + 0.3 + Math.random() * 0.9, 0.01 + Math.random() * 0.02, "bandpass", 2200 + Math.random() * 4500, 1800, 3, 0.08 + Math.random() * 0.16, 0.002);
      },
      crack: function () {                  // one crisp snapping
        // a crack always follows a press, so wake the audio here; the sound is queued and plays as soon as it is awake
        var c0 = ensure(); if (!c0 || muted || CAPTURE) return;
        if (c0.state !== "running") c0.resume();
        var t = ctx.currentTime + 0.003;
        tone(t, "square", 2100 + Math.random() * 900, 500, 0.05, 0.16);
        burst(t, 0.04, "highpass", 2600, 5200, 0.8, 0.9, 0.002);
        for (var i = 0; i < 5; i++) burst(t + 0.02 + Math.random() * 0.13, 0.008 + Math.random() * 0.02, "bandpass", 2500 + Math.random() * 5000, 2000, 3, 0.2 + Math.random() * 0.35, 0.002);
      },
      impact: function () {                 // thud, then a long crunch that thins out into crumbs
        if (!live()) return;
        var t = ctx.currentTime + 0.005, i;
        tone(t, "sine", 165, 34, 0.6, 1.0);
        tone(t, "triangle", 82, 30, 0.4, 0.55);
        burst(t, 0.3, "lowpass", 1500, 160, 0.7, 0.9, 0.004);
        for (i = 0; i < 60; i++) {
          var at = Math.pow(Math.random(), 2.3) * 1.25;
          burst(t + 0.012 + at, 0.01 + Math.random() * 0.05, "bandpass", 1400 + Math.random() * 5600, 900 + Math.random() * 3000, 2.5,
                (0.14 + Math.random() * 0.5) * (1 - at / 1.4), 0.002);
        }
        for (i = 0; i < 14; i++) burst(t + 0.5 + Math.random() * 1.4, 0.012, "highpass", 3000 + Math.random() * 4000, 2500, 1, 0.05 + Math.random() * 0.08, 0.002);
      }
    };
  })();
  ["pointerdown", "pointerup", "mousedown", "click", "touchend", "keydown"].forEach(function (ev) { window.addEventListener(ev, Sound.unlock, { passive: true, capture: true }); });
  if (navigator.userActivation && navigator.userActivation.hasBeenActive) Sound.unlock();

  try { THREE = await import("three"); } catch (e) { return; }
  try {
    var mods = await Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/UnrealBloomPass.js"),
      import("three/addons/postprocessing/ShaderPass.js"),
      import("three/addons/postprocessing/OutputPass.js")
    ]);
    PP = { EffectComposer: mods[0].EffectComposer, RenderPass: mods[1].RenderPass, UnrealBloomPass: mods[2].UnrealBloomPass, ShaderPass: mods[3].ShaderPass, OutputPass: mods[4].OutputPass };
  } catch (e) { PP = null; }
  try {
    await Promise.all([document.fonts.load('400 100px "Bagel Fat One"'), document.fonts.load('600 40px "Bricolage Grotesque"')]);
  } catch (e) { /* fallback fonts */ }

  /* ---------- Forma meshes (only loaded for the looks that use them) ---------- */
  var MODELS = null;
  if (L.meshes) {
    try {
      await new Promise(function (res, rej) {
        var s = document.createElement("script"); s.src = "models.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s);
      });
      var GL = await import("three/addons/loaders/GLTFLoader.js");
      var BU = await import("three/addons/utils/BufferGeometryUtils.js");
      var loader = new GL.GLTFLoader(), src = window.CRUNCH_MODELS;
      MODELS = { meta: src.meta };
      var names = L.meshes.concat(["w_crunch", "w_rank"]).concat(src.bag ? ["bag"] : []);
      for (var ni = 0; ni < names.length; ni++) {
        var bin = atob(src[names[ni]]), bytes = new Uint8Array(bin.length);
        for (var bi = 0; bi < bin.length; bi++) bytes[bi] = bin.charCodeAt(bi);
        var gltf = await new Promise(function (res, rej) { loader.parse(bytes.buffer, "", res, rej); });
        var parts = [];
        gltf.scene.updateMatrixWorld(true);
        gltf.scene.traverse(function (o) {
          if (!o.isMesh) return;
          var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
          var bare = new THREE.BufferGeometry();
          bare.setAttribute("position", g.getAttribute("position").clone());
          bare.applyMatrix4(o.matrixWorld);
          parts.push(bare);
        });
        var geo = BU.mergeVertices(parts.length > 1 ? BU.mergeGeometries(parts) : parts[0], 1e-4);
        geo.rotateX(Math.PI / 2);            // glTF is Y-up, Forma models are Z-up
        geo.computeVertexNormals();
        MODELS[names[ni]] = geo;
      }
    } catch (e) { console.error("Forma models failed to load", e); MODELS = null; }
  }
  var FORMA = !!MODELS;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: false, antialias: !PP, powerPreference: "high-performance", preserveDrawingBuffer: CAPTURE });
  } catch (e) { return; }
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.NoToneMapping;   // crisps tone-map themselves, the rest is what-you-see

  var FOV = 40, CAM_Z = 12, TAN = Math.tan((FOV / 2) * Math.PI / 180);
  var scene = new THREE.Scene();
  if (L.fog) scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]);
  var camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  camera.position.set(0, 0, CAM_Z);

  var seed = 20261218;
  function rnd() {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function range(a, b) { return a + rnd() * (b - a); }

  /* ---------- light ---------- */
  (function () {
    var c = document.createElement("canvas"); c.width = 512; c.height = 256;
    var g = c.getContext("2d");
    var grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, L.env[0]); grad.addColorStop(0.45, L.env[1]); grad.addColorStop(1, L.env[2]);
    g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#ffffff"; g.fillRect(60, 20, 120, 50); g.fillRect(320, 40, 90, 36);
    var env = new THREE.CanvasTexture(c);
    env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.SRGBColorSpace;
    scene.environment = env;
  })();
  var key = new THREE.DirectionalLight(L.key[0], L.key[1]); key.position.set(L.key[2], L.key[3], L.key[4]); scene.add(key);
  var rim = new THREE.DirectionalLight(L.rim[0], L.rim[1]); rim.position.set(6, -5, 3); scene.add(rim);

  /* ---------- shared shader uniforms ---------- */
  var U = {
    uTime: { value: 0 }, uImpact: { value: 99 }, uAspect: { value: 1 }, uPx: { value: DPR },
    uPointer: { value: new THREE.Vector2() }, uCenter: { value: new THREE.Vector2(0.5, 0.3) }
  };
  var NOISE = [
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
    "float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);",
    "  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }",
    "float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*noise(p); p = p*2.03+7.1; a *= 0.5; } return s; }"
  ].join("\n");

  /* ---------- backdrop shaders, one per look ---------- */
  function comicPage(base, wedge, dot) {   // Ben-Day dots, burst wedges, impact lines
    return [
      "vec2 p = (vUv - uCenter) * vec2(uAspect, 1.0);",
      "float r = length(p), a = atan(p.y, p.x);",
      "vec3 col = " + base + ";",
      "float wedge = step(0.5, fract(a * 9.0 / 6.2831 + 0.03 * sin(a * 40.0)));",
      "col = mix(col, " + wedge + ", wedge * smoothstep(0.25, 0.6, r));",
      "vec2 g = mat2(0.707, -0.707, 0.707, 0.707) * gl_FragCoord.xy / (uPx * 15.0);",
      "float dr = 0.08 + smoothstep(0.1, 1.2, r) * 0.36;",
      "col = mix(col, " + dot + ", smoothstep(dr, dr - 0.06, length(fract(g) - 0.5)));",
      "float t = uImpact;",
      "float spikes = step(0.72, fract(a * 23.0 / 6.2831 + hash(vec2(floor(a * 23.0 / 6.2831), 1.0))));",
      "float lines = spikes * smoothstep(t * 2.6, t * 2.6 - 0.5, r) * smoothstep(t * 0.9 - 0.2, t * 0.9, r) * step(t, 0.9);",
      "col = mix(col, vec3(1.0), lines);",
      "float star = smoothstep(0.02, 0.0, r - (0.16 + 0.05 * sin(a * 12.0)) * smoothstep(0.0, 0.08, t) * step(t, 0.28) * 2.2);",
      "col = mix(col, vec3(1.0, 0.98, 0.9), star * step(t, 0.28));"
    ];
  }
  var BACKDROP = {
    1: [ // rotating sunburst with a halftone fringe
      "vec2 p = (vUv - uCenter) * vec2(uAspect, 1.0); p.y -= 0.2;",
      "float r = length(p), a = atan(p.y, p.x);",
      "float rays = smoothstep(-0.25, 0.25, sin(a * 16.0 + uTime * 0.12));",
      "vec3 col = mix(vec3(0.80, 0.14, 0.06), vec3(0.95, 0.30, 0.11), rays * (0.35 + 0.65 * smoothstep(1.3, 0.0, r)));",
      "col = mix(col, vec3(0.50, 0.06, 0.03), smoothstep(0.35, 1.3, r));",
      "col += vec3(1.0, 0.55, 0.2) * exp(-r * 2.6) * 0.38;",
      "vec2 g = mat2(0.707, -0.707, 0.707, 0.707) * gl_FragCoord.xy / (uPx * 13.0);",
      "float dotR = smoothstep(0.25, 1.1, r) * 0.42;",
      "col = mix(col, col * 0.78, smoothstep(dotR, dotR - 0.08, length(fract(g) - 0.5)));",
      "col += vec3(1.0, 0.8, 0.5) * exp(-uImpact * 3.5) * 0.55 * smoothstep(1.1, 0.0, r);"
    ],
    2: [ // hot oil: slow convection, caustic lines, rising bubbles
      "vec2 p = vUv * vec2(uAspect, 1.0) * 2.3;",
      "vec2 q = p + vec2(fbm(p + uTime * 0.05), fbm(p + 3.1 - uTime * 0.07)) * 1.3;",
      "float n = fbm(q * 1.3 + vec2(0.0, -uTime * 0.09));",
      "float ca = pow(1.0 - abs(2.0 * n - 1.0), 7.0);",
      "vec3 col = mix(vec3(0.07, 0.022, 0.0), vec3(0.52, 0.2, 0.015), smoothstep(0.2, 0.85, n));",
      "col += vec3(1.0, 0.6, 0.1) * ca * 0.5;",
      "for (int i = 0; i < 3; i++) {",
      "  float fi = float(i); float sc = 3.0 + fi * 2.5;",
      "  vec2 bp = vUv * vec2(uAspect, 1.0) * sc; bp.y -= uTime * (0.25 + fi * 0.12); bp.x += sin(bp.y * 1.7 + fi) * 0.15;",
      "  vec2 id = floor(bp); vec2 f = fract(bp) - 0.5;",
      "  float h = hash(id + fi * 17.0); f += (vec2(hash(id + 3.3), hash(id + 9.1)) - 0.5) * 0.5;",
      "  float rad = 0.06 + h * 0.16; float d = length(f);",
      "  float ring = smoothstep(rad, rad - 0.015, d) * smoothstep(rad - 0.07, rad - 0.01, d);",
      "  float spec = smoothstep(0.05, 0.0, length(f + vec2(rad, -rad) * 0.45));",
      "  col += (ring * vec3(1.0, 0.72, 0.3) * 0.45 + spec * 0.5) * step(0.55, h);",
      "}",
      "col += vec3(1.0, 0.42, 0.04) * smoothstep(0.9, 0.0, vUv.y) * 0.28;",
      "col += vec3(1.0, 0.7, 0.3) * exp(-uImpact * 3.0) * 0.35;"
    ],
    3: [ // one hard stage light through dusty air
      "vec2 p = (vUv - vec2(0.5, 1.2)) * vec2(uAspect, 1.0);",
      "float ang = atan(p.x, -p.y), d = length(p);",
      "float cone = smoothstep(0.5, 0.04, abs(ang));",
      "float streak = 0.55 + 0.45 * noise(vec2(ang * 22.0, uTime * 0.12)) * (0.6 + 0.4 * noise(vec2(ang * 61.0, -uTime * 0.2)));",
      "float beam = cone * streak / (1.0 + d * d * 0.8);",
      "vec3 col = vec3(0.022, 0.006, 0.004) + vec3(1.0, 0.4, 0.18) * beam * 0.95;",
      "vec2 fl = (vUv - vec2(0.5, 0.12)) * vec2(uAspect * 0.6, 2.4);",
      "col += vec3(0.9, 0.22, 0.08) * exp(-dot(fl, fl) * 2.2) * 0.5;",
      "vec2 mp = vUv * vec2(uAspect, 1.0) * 46.0 + vec2(uTime * 0.25, uTime * 0.4);",
      "float mote = step(0.975, hash(floor(mp))) * smoothstep(0.35, 0.0, length(fract(mp) - 0.5));",
      "col += mote * cone * vec3(1.0, 0.8, 0.6) * (0.5 + 0.5 * sin(uTime * 2.0 + hash(floor(mp)) * 40.0));",
      "col += vec3(1.0, 0.5, 0.3) * exp(-uImpact * 4.0) * 0.25 * cone;"
    ],
    4: [ // holographic foil that shifts with the pointer
      "vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);",
      "float n = fbm(p * 1.7 + uTime * 0.04);",
      "float ang = dot(p, vec2(0.8, 0.6)) * 2.6 + n * 2.4 + uPointer.x * 1.1 + uPointer.y * 0.7 + uTime * 0.05;",
      "vec3 irid = 0.5 + 0.5 * cos(6.2831 * (ang + vec3(0.0, 0.33, 0.67)));",
      "vec3 col = mix(vec3(0.84, 0.86, 0.92), irid, 0.42);",
      "vec2 g = gl_FragCoord.xy / (uPx * 15.0); vec2 f = fract(g) - 0.5;",
      "float prism = abs(f.x) + abs(f.y);",
      "col += (0.5 + 0.5 * cos(6.2831 * (prism * 1.6 + ang * 2.0 + hash(floor(g)) * 0.25 + vec3(0.0, 0.33, 0.67)))) * 0.2 - 0.08;",
      "col += pow(max(0.0, sin(ang * 1.7 + 1.0)), 14.0) * 0.2;",
      "col = mix(col, vec3(1.0), 0.12 + exp(-uImpact * 4.0) * 0.4);"
    ],
    5: comicPage("vec3(1.0, 0.78, 0.14)", "vec3(1.0, 0.86, 0.3)", "vec3(0.98, 0.5, 0.08)"),
    6: comicPage("vec3(1.0, 0.78, 0.14)", "vec3(1.0, 0.86, 0.3)", "vec3(0.98, 0.5, 0.08)"),
    7: [ // seamless studio paper with a soft key light
      "vec2 p = (vUv - vec2(0.5, 0.42)) * vec2(uAspect, 1.0);",
      "vec3 col = mix(vec3(0.97, 0.62, 0.36), vec3(0.99, 0.86, 0.66), smoothstep(-0.5, 0.6, p.y));",
      "col = mix(col, vec3(0.86, 0.3, 0.12), smoothstep(0.0, -0.55, p.y) * 0.75);",
      "col += vec3(1.0, 0.95, 0.85) * exp(-dot(p, p) * 1.6) * (0.28 + exp(-uImpact * 4.0) * 0.3);",
      "col *= 1.0 - 0.35 * smoothstep(0.5, 1.3, length(p));"
    ],
    8: [ // synthwave: striped sun over a moving grid
      "vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0); float hz = -0.06;",
      "vec3 col = mix(vec3(0.02, 0.0, 0.08), vec3(0.3, 0.02, 0.36), smoothstep(0.6, hz, p.y));",
      "vec2 sp = p - vec2(0.0, hz + 0.2); float sd = length(sp);",
      "float sun = smoothstep(0.37, 0.36, sd) * step(hz, p.y);",
      "sun *= 1.0 - step(0.5, fract(sp.y * 10.0 - uTime * 0.2)) * smoothstep(0.08, -0.3, sp.y);",
      "col = mix(col, mix(vec3(1.0, 0.15, 0.55), vec3(1.0, 0.85, 0.2), smoothstep(-0.3, 0.35, sp.y)), sun);",
      "col += vec3(1.0, 0.2, 0.6) * exp(-sd * 3.0) * 0.35 * step(hz, p.y);",
      "if (p.y < hz) {",
      "  float d = hz - p.y; vec2 g = vec2(p.x / d * 0.35, 0.35 / d + uTime * 0.6);",
      "  vec2 f = abs(fract(g) - 0.5); float line = smoothstep(0.5 - 0.02 - 0.05 * d, 0.5, max(f.x, f.y));",
      "  col = mix(vec3(0.03, 0.0, 0.1), vec3(0.1, 0.9, 1.0), line * smoothstep(0.0, 0.2, d));",
      "  col += vec3(1.0, 0.2, 0.6) * exp(-d * 9.0) * 0.5;",
      "}",
      "col += vec3(0.4, 0.9, 1.0) * exp(-uImpact * 4.0) * 0.25;"
    ],
    9: [ // black with drifting gold bokeh
      "vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);",
      "vec3 col = vec3(0.03, 0.018, 0.006) + vec3(0.35, 0.2, 0.04) * exp(-dot(p, p) * 1.3);",
      "for (int i = 0; i < 3; i++) {",
      "  float fi = float(i);",
      "  vec2 bp = p * (2.5 + fi * 1.7) + vec2(uTime * 0.03 * (fi + 1.0), fi * 3.0);",
      "  vec2 id = floor(bp); float h = hash(id + fi * 7.0);",
      "  vec2 f = fract(bp) - 0.5 + (vec2(hash(id + 1.7), hash(id + 5.3)) - 0.5) * 0.6;",
      "  float rad = 0.12 + 0.2 * h, d = length(f);",
      "  float disc = smoothstep(rad, rad - 0.03, d) * (0.35 + 0.65 * smoothstep(rad - 0.08, rad, d));",
      "  col += vec3(1.0, 0.72, 0.25) * disc * step(0.6, h) * (0.12 + 0.1 * sin(uTime + h * 30.0));",
      "}",
      "col += vec3(1.0, 0.8, 0.4) * exp(-uImpact * 3.5) * 0.3;"
    ],
    10: [ // soft pastel shapes
      "vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);",
      "vec3 col = mix(vec3(0.72, 0.9, 0.84), vec3(0.99, 0.83, 0.74), smoothstep(-0.6, 0.6, p.y + 0.15 * sin(p.x * 2.0 + uTime * 0.2)));",
      "for (int i = 0; i < 4; i++) {",
      "  float fi = float(i);",
      "  vec2 c = vec2(sin(uTime * 0.11 + fi * 2.1) * 0.7, cos(uTime * 0.09 + fi * 1.7) * 0.4);",
      "  float d = length(p - c) - (0.2 + 0.06 * fi);",
      "  col = mix(col, 0.78 + 0.22 * cos(6.2831 * (fi * 0.23 + vec3(0.0, 0.33, 0.67))), smoothstep(0.01, -0.01, d) * 0.5);",
      "}"
    ],
    11: [ // inked desert: banded sky, sun, mesas, hatching, paper grain
      "vec2 p = vUv; float ax = p.x * uAspect;",
      "float y = p.y + 0.035 * fbm(vec2(ax, p.y) * 3.0);",
      "float fb = fract(y * 6.0);",
      "vec3 col = mix(vec3(0.97, 0.63, 0.24), vec3(0.16, 0.52, 0.58), smoothstep(0.25, 0.95, floor(y * 6.0) / 6.0));",
      "col *= 1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.035, min(fb, 1.0 - fb)));",
      "vec2 sp = (p - vec2(0.74, 0.76)) * vec2(uAspect, 1.0); float sd = length(sp);",
      "col = mix(col, vec3(1.0, 0.92, 0.62), smoothstep(0.135, 0.13, sd));",
      "col *= 1.0 - 0.85 * smoothstep(0.012, 0.004, abs(sd - 0.135));",
      "float h1 = 0.3 + 0.17 * step(0.5, noise(vec2(ax * 2.2, 1.0))) + 0.05 * noise(vec2(ax * 9.0, 4.0));",
      "float m1 = step(p.y, h1);",
      "col = mix(col, vec3(0.62, 0.3, 0.14) * (1.0 - 0.3 * step(0.8, fract((ax + p.y) * 60.0))), m1);",
      "col *= 1.0 - 0.9 * smoothstep(0.009, 0.003, abs(p.y - h1));",
      "float h2 = 0.15 + 0.11 * noise(vec2(ax * 1.4 + 5.0, 2.0));",
      "col = mix(col, vec3(0.3, 0.13, 0.08) * (1.0 - 0.35 * step(0.7, fract((ax - p.y) * 80.0))), step(p.y, h2));",
      "col *= 1.0 - 0.9 * smoothstep(0.009, 0.003, abs(p.y - h2));",
      "col *= 0.9 + 0.2 * noise(gl_FragCoord.xy / uPx * 0.8);",
      "col += vec3(1.0, 0.9, 0.6) * exp(-uImpact * 4.0) * 0.3;"
    ],
    12: [ // seen from above: a gingham picnic cloth under the crisps
      "vec2 p = mat2(0.966, -0.259, 0.259, 0.966) * ((vUv - 0.5) * vec2(uAspect, 1.0) * 7.0);",
      "vec2 c = step(0.5, fract(p));",
      "vec3 col = mix(vec3(0.99, 0.96, 0.88), vec3(0.94, 0.46, 0.4), max(c.x, c.y));",
      "col = mix(col, vec3(0.83, 0.16, 0.1), c.x * c.y);",
      "col *= 0.94 + 0.06 * step(0.5, fract(p.x * 14.0)) * step(0.5, fract(p.y * 14.0));",
      "vec2 q = (vUv - uCenter) * vec2(uAspect, 1.0);",
      "col *= 1.0 - 0.3 * smoothstep(0.4, 1.2, length(q));",
      "col = mix(col, vec3(1.0), exp(-uImpact * 5.0) * 0.5);"
    ]
  };
  BACKDROP[13] = BACKDROP[5];
  var backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: U, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: "uniform float uTime, uImpact, uAspect, uPx; uniform vec2 uPointer, uCenter; varying vec2 vUv;\n" + NOISE +
        "\nvoid main(){\n" + BACKDROP[lookId].join("\n") + "\n gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)), 1.0);\n#include <colorspace_fragment>\n}"
    })
  );
  backdrop.frustumCulled = false; backdrop.renderOrder = -1000;
  scene.add(backdrop);

  /* ---------- crisp surface ---------- */
  function crispTextures() {
    var S = 512;
    var c = document.createElement("canvas"); c.width = c.height = S;
    var b = document.createElement("canvas"); b.width = b.height = S;
    var g = c.getContext("2d"), h = b.getContext("2d");
    var base = g.createRadialGradient(S / 2, S / 2, S * 0.08, S / 2, S / 2, S * 0.56);
    base.addColorStop(0, "#f9c653"); base.addColorStop(0.62, "#f1a936"); base.addColorStop(0.9, "#d98524"); base.addColorStop(1, "#b9651a");
    g.fillStyle = base; g.fillRect(0, 0, S, S);
    h.fillStyle = "#808080"; h.fillRect(0, 0, S, S);
    var i, x, y, r, t, blisters = [];
    for (i = 0; i < 60; i++) {
      x = rnd() * S; y = rnd() * S; r = range(25, 90);
      var blot = g.createRadialGradient(x, y, 0, x, y, r);
      blot.addColorStop(0, rnd() > 0.5 ? "rgba(214,120,30,.30)" : "rgba(255,226,130,.32)"); blot.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = blot; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (i = 0; i < 46; i++) {
      x = rnd() * S; y = rnd() * S; r = range(7, 30); blisters.push([x, y, r]);
      var bub = g.createRadialGradient(x - r * 0.25, y - r * 0.25, 0, x, y, r);
      bub.addColorStop(0, "rgba(255,236,160,.75)"); bub.addColorStop(0.7, "rgba(248,196,90,.35)"); bub.addColorStop(1, "rgba(160,82,20,.35)");
      g.fillStyle = bub; g.beginPath(); g.ellipse(x, y, r, r * range(0.6, 1), rnd() * 3, 0, 7); g.fill();
      var hb = h.createRadialGradient(x, y, 0, x, y, r);
      hb.addColorStop(0, "#f2f2f2"); hb.addColorStop(0.75, "#a8a8a8"); hb.addColorStop(1, "#808080");
      h.fillStyle = hb; h.beginPath(); h.arc(x, y, r, 0, 7); h.fill();
    }
    for (i = 0; i < 2600; i++) {
      x = rnd() * S; y = rnd() * S; r = range(0.6, 2.4); t = rnd();
      g.fillStyle = t > 0.6 ? "rgba(196,44,18,.85)" : t > 0.2 ? "rgba(226,84,26,.8)" : "rgba(122,22,8,.8)";
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      h.fillStyle = "rgba(190,190,190,.5)"; h.fillRect(x, y, r, r);
    }
    for (i = 0; i < 14; i++) {
      x = rnd() * S; y = rnd() * S; r = range(30, 80);
      var cloud = g.createRadialGradient(x, y, 0, x, y, r);
      cloud.addColorStop(0, "rgba(214,58,18,.34)"); cloud.addColorStop(1, "rgba(214,58,18,0)");
      g.fillStyle = cloud; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (i = 0; i < 260; i++) {
      x = rnd() * S; y = rnd() * S;
      g.fillStyle = rnd() > 0.3 ? "rgba(255,250,235,.9)" : "rgba(60,96,40,.8)";
      g.fillRect(x, y, range(1, 2.4), range(1, 2.4));
    }
    if (L.inked) {                       // hand-inked detail: blister arcs, scratches, stipple
      g.strokeStyle = "rgba(18,10,6,.9)"; g.lineCap = "round";
      blisters.forEach(function (bl) {
        g.lineWidth = range(2, 4.5); var a0 = rnd() * 6.28;
        g.beginPath(); g.arc(bl[0], bl[1], bl[2] * 0.95, a0, a0 + range(1.4, 3.4)); g.stroke();
      });
      for (i = 0; i < 34; i++) {
        x = rnd() * S; y = rnd() * S; var an = rnd() * 6.28, len = range(14, 60);
        g.lineWidth = range(1.5, 3.5);
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(an) * len * 0.5 + range(-10, 10), y + Math.sin(an) * len * 0.5 + range(-10, 10), x + Math.cos(an) * len, y + Math.sin(an) * len);
        g.stroke();
      }
      g.fillStyle = "rgba(18,10,6,.85)";
      for (i = 0; i < 500; i++) { g.beginPath(); g.arc(rnd() * S, rnd() * S, range(0.8, 2.2), 0, 7); g.fill(); }
    }
    var map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    return { map: map, bump: new THREE.CanvasTexture(b) };
  }

  function crispGeometry(v) {            // looks 1–5: a thin bent disc, generated here
    var RINGS = 12, SEG = 44, pos = [], uv = [], rimA = [], idx = [];
    var p1 = rnd() * 6.28, p2 = rnd() * 6.28, p3 = rnd() * 6.28;
    var sx = range(0.94, 1.04), sy = range(0.8, 0.94);
    var bendA = range(0.2, 0.34) * (v % 2 ? 1 : 0.75), bendB = range(0.2, 0.38);
    function put(t, a) {
      var out = 1 + 0.055 * Math.sin(3 * a + p1) + 0.04 * Math.sin(5 * a + p2) + 0.02 * Math.sin(9 * a + p3);
      var x = Math.cos(a) * t * out * sx, y = Math.sin(a) * t * out * sy;
      var z = bendA * x * x - bendB * y * y + 0.045 * Math.sin(4.2 * x + p2) * Math.cos(3.6 * y + p1) + 0.02 * Math.sin(11 * a + p3) * t * t;
      pos.push(x, y, z); uv.push(0.5 + x * 0.46, 0.5 + y * 0.54); rimA.push(t);
    }
    put(0, 0);
    var r, s;
    for (r = 1; r <= RINGS; r++) for (s = 0; s < SEG; s++) put(r / RINGS, (s / SEG) * Math.PI * 2);
    for (s = 0; s < SEG; s++) idx.push(0, 1 + s, 1 + ((s + 1) % SEG));
    for (r = 1; r < RINGS; r++) for (s = 0; s < SEG; s++) {
      var a = 1 + (r - 1) * SEG + s, b = 1 + (r - 1) * SEG + ((s + 1) % SEG);
      idx.push(a, a + SEG, b, b, a + SEG, b + SEG);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute("rim", new THREE.Float32BufferAttribute(rimA, 1));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }
  function formaCrisp(name) {            // looks 6–12: a Forma mesh with real thickness; add uv + rim
    var geo = MODELS[name], p = geo.getAttribute("position");
    geo.computeBoundingBox();
    var hx = Math.max(geo.boundingBox.max.x, -geo.boundingBox.min.x), hy = Math.max(geo.boundingBox.max.y, -geo.boundingBox.min.y);
    var uv = new Float32Array(p.count * 2), rimA = new Float32Array(p.count);
    for (var k = 0; k < p.count; k++) {
      var x = p.getX(k) / hx, y = p.getY(k) / hy;
      uv[k * 2] = 0.5 + x * 0.46; uv[k * 2 + 1] = 0.5 + y * 0.46; rimA[k] = Math.min(1, Math.sqrt(x * x + y * y));
    }
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setAttribute("rim", new THREE.BufferAttribute(rimA, 1));
    return geo;
  }

  var tex = crispTextures();
  var plain = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); plain.colorSpace = THREE.SRGBColorSpace; plain.needsUpdate = true;
  var material = new THREE.MeshStandardMaterial({
    map: tex.map, bumpMap: tex.bump, bumpScale: 2.2, roughness: L.toon ? 0.9 : 0.5, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.85
  });
  if (L.mat === "gold") { material.map = plain; material.color.set(0xffc35a); material.metalness = 1; material.roughness = 0.24; material.envMapIntensity = 1.7; }
  if (L.mat === "clay") { material.map = plain; material.bumpMap = null; material.roughness = 0.95; material.envMapIntensity = 0.5; }
  if (L.mat === "neon") { material.map = plain; material.bumpMap = null; }
  var CU = {
    uSSS: { value: L.sss }, uRim: { value: L.rimAmt }, uRimCol: { value: new THREE.Vector3().fromArray(L.rimCol) },
    uGlint: { value: L.glint }, uExposure: { value: L.exposure }, uToon: { value: L.toon }, uRimInk: { value: L.outline && FORMA ? 0 : 1 }, uPx: U.uPx
  };
  material.onBeforeCompile = function (sh) {
    Object.assign(sh.uniforms, CU);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float rim; varying float vRim;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRim = rim;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vRim; uniform float uSSS, uRim, uGlint, uExposure, uToon, uRimInk, uPx; uniform vec3 uRimCol;")
      .replace("#include <opaque_fragment>", [
        "{",
        "  vec3 Vd = normalize(vViewPosition);",
        "  float fres = pow(1.0 - abs(dot(normal, Vd)), 2.5);",
        "  outgoingLight += diffuseColor.rgb * vec3(1.0, 0.62, 0.25) * uSSS * (0.4 + 1.6 * fres);", // light bleeding through the thin crisp
        "  outgoingLight += uRimCol * fres * uRim;",                                               // oily edge
        "  outgoingLight *= mix(1.0, 0.7, smoothstep(0.8, 1.0, vRim) * step(uToon, 2.5));",        // browned rim
        "  vec2 gc = floor(vMapUv * 110.0);",
        "  float gh = fract(sin(dot(gc, vec2(127.1, 311.7))) * 43758.5453);",
        "  float spec = pow(max(dot(reflect(-Vd, normal), normalize(vec3(0.3, 0.8, 0.5))), 0.0), 18.0);",
        "  outgoingLight += vec3(1.0, 0.95, 0.8) * step(0.975, gh) * spec * uGlint;",              // salt glints
        "  vec3 xx = outgoingLight * uExposure;",
        "  outgoingLight = clamp((xx * (2.51 * xx + 0.03)) / (xx * (2.43 * xx + 0.59) + 0.14), 0.0, 1.0);",
        "  float lum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));",
        "  if (uToon > 2.5) {",                                                                    // neon: dark body, glowing edges and grid
        "    vec2 gg = abs(fract(vMapUv * 7.0) - 0.5);",
        "    float line = smoothstep(0.44, 0.49, max(gg.x, gg.y));",
        "    outgoingLight = min(diffuseColor.rgb * (fres * 0.9 + line * 0.75 + smoothstep(0.92, 1.0, vRim) * 0.9), vec3(1.0)) + diffuseColor.rgb * 0.03;",
        "  } else if (uToon > 1.5) {",                                                             // wasteland ink: three hard bands, hatched shadows
        "    vec3 bc = mix(vec3(dot(diffuseColor.rgb, vec3(0.333))), diffuseColor.rgb, 0.85) * vec3(1.12, 1.0, 0.8);",
        "    float band = lum < 0.1 ? 0.6 : (lum < 0.26 ? 0.95 : 1.25);",
        "    float hatch = step(0.5, fract((vMapUv.x + vMapUv.y) * 34.0)) * step(0.5, fract((vMapUv.x - vMapUv.y) * 34.0 + 0.3) + step(0.2, lum));",
        "    vec3 tc = bc * band * (1.0 - 0.7 * hatch * step(band, 0.7));",
        "    tc = mix(tc, vec3(1.0, 0.97, 0.88), step(0.55, spec) * 0.9);",
        "    outgoingLight = pow(tc, vec3(2.2));",
        "  } else if (uToon > 0.5) {",                                                             // comic: flat bands, halftone shadows
        "    float band = lum < 0.16 ? 0.62 : (lum < 0.36 ? 0.82 : 1.0);",
        "    vec3 flatc = mix(vec3(1.0, 0.56, 0.1), vec3(1.0, 0.8, 0.22), smoothstep(0.1, 0.45, lum));",
        "    flatc = mix(flatc, vec3(0.93, 0.3, 0.08), smoothstep(0.5, 0.3, diffuseColor.g) * 0.85);",
        "    vec2 hg = mat2(0.707, -0.707, 0.707, 0.707) * gl_FragCoord.xy / (uPx * 5.0);",
        "    float hd = smoothstep(0.34, 0.26, length(fract(hg) - 0.5));",
        "    outgoingLight = pow(flatc * band * (1.0 - 0.25 * hd * step(band, 0.7)), vec3(2.2));",
        "    outgoingLight = mix(outgoingLight, vec3(0.012, 0.003, 0.001), smoothstep(0.9, 0.93, vRim) * uRimInk);",
        "  }",
        "}",
        "#include <opaque_fragment>"
      ].join("\n"));
  };
  function hullMaterial(color, width) {  // ink outline: the mesh again, inflated, back faces only
    var m = new THREE.MeshBasicMaterial({ color: color, side: THREE.BackSide, fog: false });
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uW = { value: width };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uW;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize(normal) * uW;");
    };
    return m;
  }

  /* ---------- crisps ---------- */
  var small = Math.min(window.innerWidth, window.innerHeight) < 620;
  var portrait = window.innerWidth / window.innerHeight < 0.95;
  var COUNT = TOP ? (small ? 330 : 560) : (small ? 300 : 640);
  var geos = [];
  if (FORMA) L.meshes.forEach(function (n) { geos.push(formaCrisp(n)); });
  else for (var gv = 0; gv < 5; gv++) geos.push(crispGeometry(gv));
  var VARIANTS = geos.length;
  var crisps = [], i, c;
  for (i = 0; i < COUNT; i++) {
    c = { v: i % VARIANTS, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, r: rnd(), kick: 0, held: false, hit: false, delay: 0, prox: 0, dx: 0, dy: 0 };
    var roll = i / COUNT;
    if (TOP) {                         // top-down: everything lies on the floor
      c.u = range(-1.4, 1.4); c.w = range(-1.4, 1.4); c.z = range(-1.15, -0.4); c.s = range(0.5, 0.85);
      c.rx = range(-0.45, 0.45); c.ry = range(-0.45, 0.45); c.rz = rnd() * 6.28;
      c.wx = range(-1, 1); c.wy = range(-1, 1); c.wz = range(-0.6, 0.6);
    } else if (roll < 0.4) {           // ends up floating far behind the headline
      c.u = range(-1.25, 1.25); c.w = range(-1.2, 1.2); c.z = range(-17, -1.4); c.s = range(0.7, 1.25); c.fly = true;
    } else if (roll < 0.54) {          // ends up floating in front, clear of the words
      do { c.u = range(-1.15, 1.15); c.w = range(-0.78, 1.15); }
      while (Math.abs(c.u) < (portrait ? 1.4 : 0.9) && c.w < (portrait ? 0.9 : 0.66) && c.w > (portrait ? -0.8 : -0.6));
      c.z = range(0.8, portrait ? 3.2 : 6.5); c.s = portrait ? range(0.34, 0.58) : range(0.42, 0.8); c.fly = true;   // on a narrow screen near crisps are huge, so they stay small and further off
    } else {                           // stays in the heap
      c.u = range(-1.25, 1.25);
      c.w = -1.2 + Math.pow(rnd(), 1.5) * (0.48 + 0.2 * Math.abs(c.u));
      c.z = range(-3.5, 5.5); c.s = range(0.55, 1);
    }
    c.su = range(-1.15, 1.15); c.sf = rnd(); c.sw = -1; c.sz = 0;    // where a flyer waits inside the heap before the hit
    if (!TOP) {
      c.rx = rnd() * 6.28; c.ry = rnd() * 6.28; c.rz = rnd() * 6.28;
      c.wx = range(-0.35, 0.35); c.wy = range(-0.45, 0.45); c.wz = range(-0.25, 0.25);
      if (!c.fly) { c.wx *= 0.3; c.wy *= 0.3; c.wz *= 0.3; }
    }
    c.pd = rnd() * 0.4; c.pt = range(0.5, 0.9); c.pa = range(0.4, 2.4);      // its turn, speed and arc when the bag is ripped open
    c.ph = rnd() * 6.28; c.bob = TOP ? 0 : range(0.05, 0.22) * (c.fly ? 1 : 0.3);
    crisps.push(c);
  }
  /* a crisp can be cracked: each shape is pre-cut into jagged wedges that take over when it breaks */
  var PIECES = 5, POOL = small ? 24 : 70, ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  function splitGeometry(geo) {
    var pos = geo.getAttribute("position"), nor = geo.getAttribute("normal"), uvA = geo.getAttribute("uv"), rimA = geo.getAttribute("rim"), idx = geo.index.array;
    var ph = rnd() * 6.28, buckets = [], t, k;
    for (k = 0; k < PIECES; k++) buckets.push([]);
    for (t = 0; t < idx.length; t += 3) {
      var a = idx[t], b = idx[t + 1], c2 = idx[t + 2];
      var cx = (pos.getX(a) + pos.getX(b) + pos.getX(c2)) / 3, cy = (pos.getY(a) + pos.getY(b) + pos.getY(c2)) / 3, r = Math.sqrt(cx * cx + cy * cy);
      var ang = Math.atan2(cy, cx) + ph + 0.35 * Math.sin(r * 8 + ph) + 0.18 * Math.sin(r * 21);
      k = ((Math.floor(ang / (6.2832 / PIECES)) % PIECES) + PIECES) % PIECES;
      buckets[k].push(a, b, c2);
    }
    return buckets.map(function (list) {
      var n = list.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = new Float32Array(n * 2), RM = new Float32Array(n), sx = 0, sy = 0, sz = 0, q, vi;
      for (q = 0; q < n; q++) {
        vi = list[q];
        P[q * 3] = pos.getX(vi); P[q * 3 + 1] = pos.getY(vi); P[q * 3 + 2] = pos.getZ(vi);
        N[q * 3] = nor.getX(vi); N[q * 3 + 1] = nor.getY(vi); N[q * 3 + 2] = nor.getZ(vi);
        UV[q * 2] = uvA.getX(vi); UV[q * 2 + 1] = uvA.getY(vi); RM[q] = rimA.getX(vi);
        sx += P[q * 3]; sy += P[q * 3 + 1]; sz += P[q * 3 + 2];
      }
      var cen = new THREE.Vector3(n ? sx / n : 0, n ? sy / n : 0, n ? sz / n : 0);
      for (q = 0; q < n; q++) { P[q * 3] -= cen.x; P[q * 3 + 1] -= cen.y; P[q * 3 + 2] -= cen.z; }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(UV, 2)); g.setAttribute("rim", new THREE.BufferAttribute(RM, 1));
      return { geo: g, c: cen, empty: n === 0 };
    });
  }
  var shardSets = [], shards = [], byV = [];

  var meshes = [], counts = [], toast = new THREE.Color();
  for (var v = 0; v < VARIANTS; v++) {
    byV.push(crisps.filter(function (k) { return k.v === v; }));
    var n = byV[v].length;
    var mesh = new THREE.InstancedMesh(geos[v], material, n);
    mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (var j = 0; j < n; j++) {
      if (L.tints) toast.set(L.tints[Math.floor(rnd() * L.tints.length)]);
      else { var sa = rnd(); toast.setRGB(1 - sa * 0.16, 1 - sa * 0.24, 1 - sa * 0.3); }
      mesh.setColorAt(j, toast); byV[v][j].col = toast.clone();
    }
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    scene.add(mesh); meshes.push(mesh); counts.push(0);
    var set = { parts: splitGeometry(geos[v]), meshes: [], next: 0 };
    set.parts.forEach(function (part) {
      var im = new THREE.InstancedMesh(part.geo, material, POOL);
      im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (var q = 0; q < POOL; q++) { im.setMatrixAt(q, ZERO); im.setColorAt(q, toast); }
      scene.add(im); set.meshes.push(im);
      if (L.outline && FORMA) {
        var sh = new THREE.InstancedMesh(part.geo, hullMaterial(L.outline.color, L.outline.w), POOL);
        sh.instanceMatrix = im.instanceMatrix; sh.frustumCulled = false; scene.add(sh);
      }
    });
    shardSets.push(set);
    if (L.outline && FORMA) {
      var hull = new THREE.InstancedMesh(geos[v], hullMaterial(L.outline.color, L.outline.w), n);
      hull.instanceMatrix = mesh.instanceMatrix; hull.frustumCulled = false;
      scene.add(hull);
    }
  }

  /* ---------- headline ---------- */
  var titleGroup = new THREE.Group(); scene.add(titleGroup);
  var LAYERS = 9, titlePlanes = [], titleAspect = 1, titleStacked = null, titleTex = null, backTex = null, lay = null;
  var planeGeo = new THREE.PlaneGeometry(1, 1);
  var backMat = new THREE.MeshBasicMaterial({ color: L.title.ext || 0x000000, alphaTest: 0.5, fog: false });
  var faceMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false });
  for (i = FORMA ? 0 : LAYERS; i >= 0; i--) {
    var pl = new THREE.Mesh(planeGeo, i === 0 ? faceMat : backMat);
    pl.userData.i = i; pl.renderOrder = i === 0 ? 10 : 0;
    titleGroup.add(pl); titlePlanes.push(pl);
  }
  // looks 6–12: the wordmark is a real extruded mesh; the plane only carries the tagline
  var words = [], WORD_DEPTH = 1.1, WORD_SQUASH = 0.6;
  if (FORMA) {
    var T3 = L.t3;
    var wordMat = new THREE.ShaderMaterial({
      uniforms: { uTop: { value: new THREE.Color(T3.top) }, uBot: { value: new THREE.Color(T3.bot) }, uSide: { value: new THREE.Color(T3.side) },
                  uSweep: { value: T3.sweep }, uTime: U.uTime },
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: [
        "uniform vec3 uTop, uBot, uSide; uniform float uSweep, uTime; varying vec3 vP;",
        "void main(){",
        "  float face = step(" + (WORD_DEPTH - 0.02).toFixed(2) + ", vP.z);",
        "  vec3 f = mix(uBot, uTop, clamp(vP.y / 1.44, 0.0, 1.0));",
        "  float sw = 1.0 - abs(fract(vP.x * 0.09 + vP.y * 0.07 - uTime * 0.22) * 2.0 - 1.0);",
        "  f += pow(sw, 9.0) * uSweep * 0.6;",
        "  vec3 s = uSide * (0.5 + 0.5 * clamp(vP.z / " + WORD_DEPTH.toFixed(1) + ", 0.0, 1.0));",
        "  gl_FragColor = vec4(mix(s, f, face), 1.0);",
        "  #include <colorspace_fragment>",
        "}"].join("\n")
    });
    ["w_crunch", "w_rank"].forEach(function (nm) {
      var wm = new THREE.Mesh(MODELS[nm], wordMat);
      wm.frustumCulled = false; titleGroup.add(wm); words.push(wm);
    });
  }

  function paintTitle(stacked) {
    var T = L.title, FONT = '"Bagel Fat One", "Arial Black", sans-serif';
    var W = stacked ? 1500 : 2400;
    var lines = stacked ? ["crunch", "rank"] : ["crunchrank"];
    var probe = document.createElement("canvas").getContext("2d");
    probe.font = "400 100px " + FONT;
    var widest = Math.max.apply(null, lines.map(function (l) { return probe.measureText(l).width; }));
    var size = Math.floor(100 * (W * 0.92) / widest);
    var lead = size * 0.86, y0 = size * 0.92;
    var tagSize = Math.round((stacked ? W * 0.07 : W * 0.037) * (T.banner ? 1.12 : 1));
    var ty = y0 + (lines.length - 1) * lead + size * (T.banner ? 0.36 : 0.3) + tagSize;
    var H = Math.ceil(ty + (stacked ? tagSize * 2.6 : tagSize * (T.banner ? 1.3 : 0.7)));
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
    g.font = "400 " + size + "px " + FONT;
    function word(fn) { lines.forEach(function (l, k) { fn(l, W / 2, y0 + k * lead); }); }
    if (!FORMA) {
      if (T.stroke) { g.strokeStyle = T.stroke; g.lineWidth = size * 0.09; word(function (l, x, y) { g.strokeText(l, x, y); }); }
      var face = g.createLinearGradient(0, y0 - size * 0.8, 0, y0 + (lines.length - 1) * lead + size * 0.1);
      face.addColorStop(0, T.top); face.addColorStop(1, T.bot);
      g.fillStyle = face; word(function (l, x, y) { g.fillText(l, x, y); });
      var cb = document.createElement("canvas"); cb.width = W; cb.height = H;   // extrusion: the wordmark only
      var gb = cb.getContext("2d");
      gb.textAlign = "center"; gb.lineJoin = "round"; gb.font = "400 " + size + "px " + FONT; gb.fillStyle = gb.strokeStyle = "#fff";
      gb.lineWidth = T.stroke ? size * 0.09 : 2;
      word(function (l, x, y) { gb.strokeText(l, x, y); gb.fillText(l, x, y); });
      if (backTex) backTex.dispose();
      backTex = new THREE.CanvasTexture(cb); backTex.anisotropy = 4; backMat.map = backTex; backMat.needsUpdate = true;
    } else {                               // where the 3D words sit, in canvas pixels
      if (L.t3.outline) {                  // ink outline: a fat stroke painted just behind the 3D letters
        g.strokeStyle = g.fillStyle = "#140805"; g.lineWidth = size * L.t3.outline * 1.5;
        word(function (l, x, y) { g.strokeText(l, x, y); g.fillText(l, x, y); });
      }
      var scaleW = widest * size / 100, split = MODELS.meta.split * 10;
      if (stacked) {
        var pxu = scaleW / split, rankPx = (10 - split) * pxu;
        lay = { W: W, H: H, pxu: pxu, words: [{ px: W / 2 - scaleW / 2, gx: 0, py: y0 }, { px: W / 2 - rankPx / 2, gx: split, py: y0 + lead }] };
      } else {
        lay = { W: W, H: H, pxu: scaleW / 10, words: [{ px: W / 2 - scaleW / 2, gx: 0, py: y0 }, { px: W / 2 - scaleW / 2, gx: 0, py: y0 }] };
      }
    }
    g.font = (T.banner ? "800 " : "600 ") + tagSize + 'px "Bricolage Grotesque", system-ui, sans-serif';
    var tagLines = stacked ? ["Find the best crisps", "in the world."] : ["Find the best crisps in the world."];
    if (T.banner) {                        // the subheadline as a solid, slightly tilted label
      var bw = Math.max.apply(null, tagLines.map(function (l) { return g.measureText(l).width; })) + tagSize * 1.7;
      var bh = tagSize * (stacked ? 3.1 : 1.9), bx0 = -bw / 2, by0 = -bh / 2, rad = tagSize * 0.5;
      g.save();
      g.translate(W / 2, ty - tagSize * 0.34 + (stacked ? tagSize * 0.6 : 0)); g.rotate(-0.022);
      function box(dx, dy) { g.beginPath(); if (g.roundRect) g.roundRect(bx0 + dx, by0 + dy, bw, bh, rad); else g.rect(bx0 + dx, by0 + dy, bw, bh); }
      g.fillStyle = "#1a0703"; box(tagSize * 0.16, tagSize * 0.2); g.fill();
      g.fillStyle = T.banner.bg; box(0, 0); g.fill();
      g.strokeStyle = "#1a0703"; g.lineWidth = tagSize * 0.13; g.stroke();
      g.fillStyle = T.banner.ink; g.textBaseline = "middle";
      tagLines.forEach(function (l, k) { g.fillText(l, 0, (k - (tagLines.length - 1) / 2) * tagSize * 1.2 + tagSize * 0.04); });
      g.restore();
    } else {
      if (T.glow) { g.shadowColor = T.glow; g.shadowBlur = tagSize * 0.55; g.shadowOffsetY = 2; }
      g.fillStyle = T.tag;
      for (var pass = 0; pass < (T.glow ? 3 : 1); pass++) tagLines.forEach(function (l, k) { g.fillText(l, W / 2, ty + k * tagSize * 1.2); });
    }
    if (titleTex) titleTex.dispose();
    titleTex = new THREE.CanvasTexture(cv);
    titleTex.colorSpace = THREE.SRGBColorSpace; titleTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    faceMat.map = titleTex; faceMat.needsUpdate = true;
    titleAspect = W / H; titleStacked = stacked;
  }

  /* ---------- paprika dust thrown up by the hit ---------- */
  var DUST = small ? 500 : 1100;
  var dustGeo = new THREE.BufferGeometry();
  var dPos = new Float32Array(DUST * 3), dVel = new Float32Array(DUST * 3), dSeed = new Float32Array(DUST);
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  dustGeo.setAttribute("aVel", new THREE.BufferAttribute(dVel, 3));
  dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(dSeed, 1));
  var dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    uniforms: { uT: U.uImpact, uPx: U.uPx, uCol: { value: new THREE.Vector3().fromArray(L.dust) }, uSize: { value: L.toon === 1 || L.toon === 2 ? (FORMA ? 0.14 : 0.2) : 0.13 },
                uHard: { value: L.dustAdd ? 0 : 1 }, uGrav: { value: TOP ? new THREE.Vector3(0, 0, -3) : new THREE.Vector3(0, -1.6, 0) } },
    transparent: true, depthWrite: false, blending: L.dustAdd ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: [
      "attribute vec3 aVel; attribute float aSeed; uniform float uT, uPx, uSize; uniform vec3 uGrav; varying float vA;",
      "void main(){",
      "  float t = uT - aSeed * 0.12; float life = 1.3 + aSeed * 2.2;",
      "  vec3 p = position + aVel * (1.0 - exp(-2.4 * max(t, 0.0))) / 2.4 + uGrav * t * t * 0.5;",
      "  vA = (t < 0.0 || t > life) ? 0.0 : smoothstep(0.0, 0.04, t) * (1.0 - t / life);",
      "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
      "  gl_Position = projectionMatrix * mv;",
      "  gl_PointSize = uSize * (0.4 + aSeed) * uPx * 900.0 / max(-mv.z, 0.5);",
      "}"].join("\n"),
    fragmentShader: [
      "uniform vec3 uCol; uniform float uHard; varying float vA;",
      "void main(){",
      "  float d = length(gl_PointCoord - 0.5);",
      "  float a = mix(smoothstep(0.5, 0.0, d), smoothstep(0.5, 0.42, d), uHard) * vA;",
      "  if (a < 0.01) discard;",
      "  gl_FragColor = vec4(pow(uCol, vec3(2.2)), a * mix(0.7, 1.0, uHard));",
      "  #include <colorspace_fragment>",
      "}"].join("\n")
  }));
  dust.frustumCulled = false; dust.renderOrder = 5; scene.add(dust);

  /* ---------- post: bloom, then shockwave / lens / ink / grain ---------- */
  var composer = null, finalPass = null;
  var uTexel = { value: new THREE.Vector2(1 / 1000, 1 / 1000) };
  if (PP) {
    try {
      var rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
      composer = new PP.EffectComposer(renderer, rt);
      composer.addPass(new PP.RenderPass(scene, camera));
      if (L.bloom) composer.addPass(new PP.UnrealBloomPass(new THREE.Vector2(256, 256), L.bloom[0], L.bloom[1], L.bloom[2]));
      composer.addPass(new PP.OutputPass());
      finalPass = new PP.ShaderPass({
        uniforms: { tDiffuse: { value: null }, uShock: U.uImpact, uCenter: U.uCenter, uAspect: U.uAspect, uTime: U.uTime, uTexel: uTexel,
                    uCA: { value: L.ca }, uVig: { value: L.vig }, uGrain: { value: L.grain }, uHaze: { value: L.haze }, uInk: { value: L.ink || 0 } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: [
          "uniform sampler2D tDiffuse; uniform float uShock, uAspect, uTime, uCA, uVig, uGrain, uHaze, uInk; uniform vec2 uCenter, uTexel; varying vec2 vUv;",
          "float lu(vec2 uv){ return dot(texture2D(tDiffuse, uv).rgb, vec3(0.299, 0.587, 0.114)); }",
          "void main(){",
          "  vec2 uv = vUv;",
          "  vec2 d = (uv - uCenter) * vec2(uAspect, 1.0); float r = length(d);",
          "  vec2 dir = d / max(r, 1e-4) / vec2(uAspect, 1.0);",
          "  float ring = 0.0;",
          "  if (uShock < 1.1) { float e = (r - uShock * 1.7) * 8.0; ring = exp(-e * e) * (1.0 - uShock / 1.1); }",
          "  uv -= dir * ring * 0.045;",
          "  uv.x += sin(uv.y * 34.0 + uTime * 2.6) * sin(uv.y * 13.0 - uTime * 1.7) * uHaze;",
          "  float ca = uCA * (0.4 + r * 1.6) + ring * 0.014;",
          "  vec3 col = vec3(texture2D(tDiffuse, uv + dir * ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - dir * ca).b);",
          "  if (uInk > 0.0) {",                       // extra hand-drawn lines wherever the picture has an edge
          "    vec2 t = uTexel * 1.6;",
          "    float gx = lu(uv + vec2(t.x, 0.0)) - lu(uv - vec2(t.x, 0.0)), gy = lu(uv + vec2(0.0, t.y)) - lu(uv - vec2(0.0, t.y));",
          "    col = mix(col, vec3(0.05, 0.035, 0.025), smoothstep(0.16, 0.42, length(vec2(gx, gy))) * uInk);",
          "  }",
          "  col += ring * 0.1;",
          "  vec2 vg = (vUv - 0.5) * vec2(1.15, 1.0);",
          "  col *= 1.0 - uVig * smoothstep(0.35, 0.95, length(vg));",
          "  col += (fract(sin(dot(vUv * 913.0 + uTime, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * uGrain;",
          "  gl_FragColor = vec4(col, 1.0);",
          "}"].join("\n")
      });
      composer.addPass(finalPass);
    } catch (e) { composer = null; }
  }

  /* ---------- sizing ---------- */
  var halfW0 = 1, halfH0 = 1, titleW = 1, titleH = 1, restY = 0, impactW = -0.4;
  var FLOOR_Z = TOP ? -0.25 : 0;         // top-down: the headline comes to rest on the crisps
  var lastW = 0, lastH = 0, VH = window.innerHeight;
  function resize() {
    var w = window.innerWidth, h = canvas.clientHeight || window.innerHeight;   // the canvas is as tall as the screen with the toolbars away, so it does not jump when they slide
    if (w === lastW && h === lastH) return;
    lastW = w; lastH = h; VH = h;
    renderer.setSize(w, h, false);
    if (composer) composer.setSize(w, h);
    uTexel.value.set(1 / w, 1 / h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    halfH0 = TAN * CAM_Z; halfW0 = halfH0 * camera.aspect;
    U.uAspect.value = camera.aspect;
    var stacked = camera.aspect < 0.95;
    if (stacked !== titleStacked) paintTitle(stacked);
    titleW = Math.min(halfW0 * 2 * (stacked ? 0.9 : 0.84), halfH0 * 2 * 0.6 * titleAspect);
    titleH = titleW / titleAspect;
    restY = halfH0 * (stacked ? 0.12 : 0.1) - titleH / 2;     // the bottom edge of the headline
    if (TOP) restY = -titleH / 2;
    impactW = restY / halfH0;
    U.uCenter.value.set(0.5, 0.5 + 0.5 * (TOP ? 0 : impactW));
    titlePlanes.forEach(function (p) {
      var k = p.userData.i;
      p.scale.set(titleW, titleH, 1);
      p.position.set(k * 0.011, titleH / 2 - k * 0.02, -k * 0.075 + (FORMA ? (TOP ? 0.5 : 0.04) : 0));
    });
    if (FORMA && lay) {
      var k3 = lay.pxu * titleW / lay.W, depth = WORD_DEPTH * k3 * WORD_SQUASH;
      words.forEach(function (m, wi) {
        var wl = lay.words[wi];
        m.scale.set(k3, k3, k3 * WORD_SQUASH);
        m.position.set((wl.px / lay.W - 0.5) * titleW - wl.gx * k3, (1 - wl.py / lay.H) * titleH, TOP ? 0.02 : 0.06 - depth);
      });
    }
  }
  resize();
  window.addEventListener("resize", resize);

  /* ---------- input ---------- */
  var pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  window.addEventListener("pointermove", function (e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / VH) * 2 - 1);
    pointer.active = e.pointerType !== "touch";
  }, { passive: true });
  document.addEventListener("pointerleave", function () { pointer.active = false; });

  var scrollP = 0, scrollSmooth = 0, lastScroll = window.scrollY, scrollVel = 0;
  var scrollOverride = null;
  var zones = [].slice.call(document.querySelectorAll("[data-crisps]")), finale = document.querySelector("[data-finale]");
  function readScroll() {
    if (scrollOverride !== null) { scrollP = scrollOverride; return; }
    var vh = VH, v = Math.min(window.scrollY / (vh * 0.9), 1.5);
    for (var zi = 0; zi < zones.length; zi++) {        // near a marked place the crisps come back in
      var r = zones[zi].getBoundingClientRect(), w = 1 - Math.abs((r.top + r.height / 2 - vh / 2) / vh) / 0.85;
      if (w <= 0) continue;
      w = Math.min(w * 1.25, 1); w = w * w * (3 - 2 * w);
      v += (parseFloat(zones[zi].getAttribute("data-crisps")) - v) * w;
    }
    scrollP = v;
  }
  function pageShift() {                 // the headline belongs to the hero, and again to the finale at the foot of the page
    var vh = VH, px = window.scrollY;
    if (finale) { var ft = finale.getBoundingClientRect().top; if (ft < vh * 1.6) px = -ft; }
    return (px / vh) * 2 * halfH0;
  }
  var finaleState = 0;                   // 0 waiting, 1 set up and holding, 2 dropped
  window.addEventListener("resize", readScroll);
  window.addEventListener("scroll", readScroll, { passive: true });
  readScroll(); scrollSmooth = scrollP;

  var visible = !document.hidden, running = false, last = performance.now();
  document.addEventListener("visibilitychange", function () {
    visible = !document.hidden;
    if (visible && !running && !CAPTURE) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  });

  /* ---------- the drop ---------- */
  var WAIT = 0.5, FALL = TOP ? 0.55 : 0.42, GRAV = 30;
  var tl = 0, fired = false, whooshed = false, time = 0;

  function reset() {
    tl = 0; fired = false; whooshed = false; U.uImpact.value = 99;
    crisps.forEach(function (c) {
      c.ox = c.oy = c.oz = c.vx = c.vy = c.vz = 0; c.kick = 0; c.hit = false; c.held = !!c.fly; c.broken = false; c.bornAt = undefined;
    });
    shards.length = 0;
    shardSets.forEach(function (set) {
      set.next = 0;
      set.meshes.forEach(function (im) { for (var q = 0; q < POOL; q++) im.setMatrixAt(q, ZERO); im.instanceMatrix.needsUpdate = true; });
    });
  }

  /* ---------- cracking a crisp ---------- */
  var breakEuler = new THREE.Euler(), SHARD_LIFE = 2.2, shardsDirty = false;
  function breakCrisp(c) {
    if (c.broken || c.held) return false;
    c.broken = true; c.brokenAt = time; cracked++;
    var set = shardSets[c.v], slot = set.next; set.next = (slot + 1) % POOL;
    shards.forEach(function (s) { if (s.v === c.v && s.slot === slot) s.dead = true; });   // oldest shards make room
    breakEuler.set(c.rx, c.ry, c.rz);
    set.parts.forEach(function (part, k) {
      if (part.empty) return;
      var off = part.c.clone().multiplyScalar(c.s).applyEuler(breakEuler);
      var dir = off.clone(); dir.z *= 0.4;
      if (dir.lengthSq() < 1e-6) dir.set(Math.random() - 0.5, Math.random() - 0.5, 0);
      dir.normalize();
      var sp = 3.6 + Math.random() * 4.6;
      shards.push({ v: c.v, k: k, slot: slot, s: c.s, x: c.px + off.x, y: c.py + off.y, z: c.pz + off.z,
        vx: dir.x * sp + c.vx * 0.3, vy: dir.y * sp + 2.6 + c.vy * 0.3, vz: dir.z * sp + (Math.random() - 0.5) * 1.6,
        rx: c.rx, ry: c.ry, rz: c.rz, wx: (Math.random() - 0.5) * 9, wy: (Math.random() - 0.5) * 9, wz: (Math.random() - 0.5) * 7,
        age: 0, fall: !c.fly, floor: (TOP ? c.pz : c.py) - 0.15 - Math.random() * 0.35, ph: Math.random() * 6.28, rest: false });
      set.meshes[k].setColorAt(slot, c.col); set.meshes[k].instanceColor.needsUpdate = true;
    });
    crumbs(c.px, c.py, c.pz);
    Sound.crack();
    return true;
  }
  // crumbs that spray out of a cracked crisp
  var CRUMBS = 700, crumbAt = 0, crumbGeo = new THREE.BufferGeometry();
  var kPos = new Float32Array(CRUMBS * 3), kVel = new Float32Array(CRUMBS * 3), kBorn = new Float32Array(CRUMBS).fill(-99), kSeed = new Float32Array(CRUMBS);
  crumbGeo.setAttribute("position", new THREE.BufferAttribute(kPos, 3)); crumbGeo.setAttribute("aVel", new THREE.BufferAttribute(kVel, 3));
  crumbGeo.setAttribute("aBorn", new THREE.BufferAttribute(kBorn, 1)); crumbGeo.setAttribute("aSeed", new THREE.BufferAttribute(kSeed, 1));
  var crumbMesh = new THREE.Points(crumbGeo, new THREE.ShaderMaterial({
    uniforms: { uNow: U.uTime, uPx: U.uPx, uGrav: { value: TOP ? new THREE.Vector3(0, 0, -9) : new THREE.Vector3(0, -9, 0) }, uInk: { value: L.toon === 1 || L.outline ? 1 : 0 } },
    transparent: true, depthWrite: false,
    vertexShader: [
      "attribute vec3 aVel; attribute float aBorn, aSeed; uniform float uNow, uPx; uniform vec3 uGrav; varying float vA; varying float vS;",
      "void main(){",
      "  float t = uNow - aBorn, life = 0.7 + aSeed * 0.9;",
      "  vec3 p = position + aVel * (1.0 - exp(-1.8 * t)) / 1.8 + uGrav * t * t * 0.5;",
      "  vA = (t < 0.0 || t > life) ? 0.0 : 1.0 - smoothstep(life * 0.6, life, t); vS = aSeed;",
      "  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;",
      "  gl_PointSize = (0.05 + 0.11 * aSeed) * uPx * 900.0 / max(-mv.z, 0.5);",
      "}"].join("\n"),
    fragmentShader: [
      "uniform float uInk; varying float vA; varying float vS;",
      "void main(){",
      "  float d = length(gl_PointCoord - 0.5); if (d > 0.5 || vA < 0.01) discard;",
      "  vec3 col = mix(vec3(1.0, 0.62, 0.12), vec3(1.0, 0.86, 0.4), vS);",
      "  col = mix(col, vec3(0.1, 0.03, 0.01), step(0.36, d) * uInk);",
      "  gl_FragColor = vec4(pow(col, vec3(2.2)), vA);",
      "  #include <colorspace_fragment>",
      "}"].join("\n")
  }));
  crumbMesh.frustumCulled = false; crumbMesh.renderOrder = 6; scene.add(crumbMesh);
  function crumbs(x, y, z) {
    for (var q = 0; q < 34; q++) {
      var k = crumbAt; crumbAt = (crumbAt + 1) % CRUMBS;
      var a1 = Math.random() * 6.28, a2 = Math.random() * 2 - 1, sp = 2 + Math.random() * 7, rr = Math.sqrt(1 - a2 * a2);
      kPos[k * 3] = x; kPos[k * 3 + 1] = y; kPos[k * 3 + 2] = z;
      kVel[k * 3] = Math.cos(a1) * rr * sp; kVel[k * 3 + 1] = Math.sin(a1) * rr * sp + 2.5; kVel[k * 3 + 2] = a2 * sp;
      kBorn[k] = time; kSeed[k] = Math.random();
    }
    crumbGeo.attributes.position.needsUpdate = crumbGeo.attributes.aVel.needsUpdate = crumbGeo.attributes.aBorn.needsUpdate = crumbGeo.attributes.aSeed.needsUpdate = true;
  }
  var cracked = 0;
  var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  var probe = new THREE.Vector3(), lastDown = 0;
  function crackAt(cx, cy) {
    ndc.set((cx / window.innerWidth) * 2 - 1, -((cy / VH) * 2 - 1));
    camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(meshes, false), c, h;
    for (h = 0; h < hits.length; h++) {                 // exactly under the pointer
      c = byV[meshes.indexOf(hits[h].object)][hits[h].instanceId];
      if (c && breakCrisp(c)) return true;
    }
    // near miss: thin crisps seen edge-on are hard to hit, so take the closest one around the pointer
    var best = null, bestScore = 1e9, vh = VH;
    for (var i = 0; i < COUNT; i++) {
      c = crisps[i];
      if (c.broken || c.held || c.px === undefined) continue;
      probe.set(c.px, c.py, c.pz).project(camera);
      if (probe.z > 1) continue;
      var sx = (probe.x + 1) / 2 * window.innerWidth, sy = (1 - probe.y) / 2 * vh;
      var rpx = (1.17 * c.s) / (TAN * Math.max(camera.position.z - c.pz, 0.5)) * vh / 2;
      var d = Math.hypot(sx - cx, sy - cy), slack = d - rpx * 0.95;
      if (slack > 26) continue;
      var score = Math.max(slack, 0) * 4 - c.pz * 6 + d * 0.15;      // prefer the one in front and nearest
      if (score < bestScore) { bestScore = score; best = c; }
    }
    return best ? breakCrisp(best) : false;
  }
  function crackEvent(ev) {
    if (!visible || !fired) return;
    if (ev.target.closest && ev.target.closest("a, button, dialog, input, select, textarea, label, .panel, .nav")) return;
    crackAt(ev.clientX, ev.clientY);
  }
  // with a mouse the crack happens on press, so it lands on what you were aiming at
  window.addEventListener("pointerdown", function (ev) {
    if (ev.pointerType !== "mouse" || ev.button !== 0) return;
    lastDown = performance.now(); crackEvent(ev);
  });
  // on a touch screen a short tap that did not turn into a scroll cracks the crisp under the finger
  var tap = null;
  window.addEventListener("pointerdown", function (ev) { if (ev.pointerType !== "mouse") tap = { x: ev.clientX, y: ev.clientY, t: performance.now(), id: ev.pointerId }; }, { passive: true });
  window.addEventListener("pointerup", function (ev) {
    if (!tap || ev.pointerId !== tap.id) return;
    var ok = performance.now() - tap.t < 400 && Math.hypot(ev.clientX - tap.x, ev.clientY - tap.y) < 14;
    tap = null;
    if (ok) { lastDown = performance.now(); crackEvent(ev); }
  }, { passive: true });
  window.addEventListener("pointercancel", function () { tap = null; }, { passive: true });
  window.addEventListener("click", function (ev) { if (performance.now() - lastDown > 700) crackEvent(ev); });
  function settle() {           // reduced motion: skip straight to the end state
    tl = 99; fired = true; whooshed = true; U.uImpact.value = 99;
    crisps.forEach(function (c) { c.ox = c.oy = c.oz = c.vx = c.vy = c.vz = 0; c.held = false; c.hit = true; });
  }

  function fire() {
    fired = true;
    Sound.impact();
    var half = titleW * 0.55, k, a, sx;
    crisps.forEach(function (c) {
      var hh = TAN * (CAM_Z - c.z), hw = hh * camera.aspect;
      if (TOP) {                       // distance from the headline's footprint decides how hard a crisp is thrown
        var bx = c.u * hw, by = c.w * hh - (restY + titleH / 2);
        var ex = Math.max(Math.abs(bx) - titleW * 0.5, 0) * Math.sign(bx), ey = Math.max(Math.abs(by) - titleH * 0.5, 0) * Math.sign(by);
        var d = Math.sqrt(ex * ex + ey * ey);
        if (d > 0) { c.dx = ex / d; c.dy = ey / d; } else { a = Math.random() * 6.28; c.dx = Math.cos(a); c.dy = Math.sin(a); }
        c.prox = d > 0 ? Math.exp(-d / 1.7) : 0.1;
        c.delay = d / 26 + Math.random() * 0.03;
      } else {
        var x = (c.fly ? c.su : c.u) * hw;
        c.delay = Math.abs(x) / 30 + Math.random() * 0.05;
        c.prox = Math.exp(-Math.pow(x / (half * 1.2), 2));
      }
    });
    for (k = 0; k < DUST; k++) {
      a = Math.random(); sx = Math.random() * 2 - 1;
      if (TOP) {
        var an = Math.random() * 6.28, sp = 3 + Math.random() * 9;
        dPos[k * 3] = sx * titleW * 0.5; dPos[k * 3 + 1] = restY + Math.random() * titleH; dPos[k * 3 + 2] = FLOOR_Z + 0.3;
        dVel[k * 3] = Math.cos(an) * sp; dVel[k * 3 + 1] = Math.sin(an) * sp * 0.7; dVel[k * 3 + 2] = 2 + Math.pow(a, 1.6) * 16;
      } else {
        dPos[k * 3] = sx * half; dPos[k * 3 + 1] = restY + Math.random() * 0.5 - 0.2; dPos[k * 3 + 2] = Math.random() * 4 - 1.5;
        dVel[k * 3] = sx * 5 + (Math.random() - 0.5) * 9; dVel[k * 3 + 1] = 2 + Math.pow(a, 1.6) * 17; dVel[k * 3 + 2] = (Math.random() - 0.3) * 7;
      }
      dSeed[k] = Math.random();
    }
    dustGeo.attributes.position.needsUpdate = dustGeo.attributes.aVel.needsUpdate = dustGeo.attributes.aSeed.needsUpdate = true;
  }

  var dummy = new THREE.Object3D();
  var pourAt = null, BAG_Y = 0.2, bag3d = null;

  /* ---------- what scrolling does to a crisp ---------- */
  var SX = 0, SY = 0, SZ = 0;
  function scrollShift(x, y, z, hw, hh, r, e, raw) {
    if (TOP || scrollMode === "part") {              // pushed apart, away from the middle
      var qx = x / hw, qy = y / hh + (TOP ? 0 : 0.12), ql = Math.sqrt(qx * qx + qy * qy) || 1, push = e * (0.62 + r * 0.95);
      SX = x + (qx / ql) * push * hw * 1.25; SY = y + (qy / ql) * push * hh * 1.25; SZ = z + e * (1.5 + r * 5) * (z > -2 ? 1 : 0.4);
    } else if (scrollMode === "rise") {              // everything lifts straight up, near crisps faster
      SX = x; SY = y + e * hh * (2.3 + r * 1.5); SZ = z;
    } else if (scrollMode === "fountain") {          // launched upwards one after another, fanning out
      var t = Math.min(1, Math.max(0, raw * 1.45 - r * 0.45)), a = t * t;
      SX = x + (x / hw) * a * hw * 0.45; SY = y + a * hh * 3.6; SZ = z + a * (r - 0.3) * 3;
    } else {                                         // swirl: a rising spiral
      var an = e * (1.5 + r * 1.9), cs = Math.cos(an), sn = Math.sin(an), g = 1 + e * 0.5;
      SX = (x * cs - y * sn) * g; SY = (x * sn + y * cs) * g + e * hh * 2.8; SZ = z;
    }
  }

  /* ---------- crisps must not sit inside each other ---------- */
  // Each crisp is treated as a ball a bit smaller than itself. A grid finds the pairs that overlap.
  var CELL = 1.9, PX = new Float32Array(COUNT), PY = new Float32Array(COUNT), PZ = new Float32Array(COUNT), PR = new Float32Array(COUNT);
  var grid = new Map(), nxt = new Int32Array(COUNT), BALL = 0.84;
  function gkey(ix, iy, iz) { return ((ix + 512) * 1024 + (iy + 512)) * 1024 + (iz + 512); }
  function pairs(cb) {
    grid.clear();
    var i, j, h, ix, iy, iz, dx, dy, dz, ax, ay, az, m, d2, d;
    for (i = 0; i < COUNT; i++) {
      if (PR[i] <= 0) continue;
      h = gkey(Math.floor(PX[i] / CELL), Math.floor(PY[i] / CELL), Math.floor(PZ[i] / CELL));
      j = grid.get(h); nxt[i] = j === undefined ? -1 : j; grid.set(h, i);
    }
    for (i = 0; i < COUNT; i++) {
      if (PR[i] <= 0) continue;
      ix = Math.floor(PX[i] / CELL); iy = Math.floor(PY[i] / CELL); iz = Math.floor(PZ[i] / CELL);
      for (dx = -1; dx <= 1; dx++) for (dy = -1; dy <= 1; dy++) for (dz = -1; dz <= 1; dz++) {
        j = grid.get(gkey(ix + dx, iy + dy, iz + dz));
        while (j !== undefined && j !== -1) {
          if (j > i) {
            ax = PX[j] - PX[i]; ay = PY[j] - PY[i]; az = PZ[j] - PZ[i]; m = PR[i] + PR[j]; d2 = ax * ax + ay * ay + az * az;
            if (d2 < m * m) { d = Math.sqrt(d2) || 1e-4; cb(i, j, ax / d, ay / d, az / d, m - d); }
          }
          j = nxt[j];
        }
      }
    }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // Runs once: spreads the resting places out so nothing overlaps before or after the hit.
  function layout() {
    if (TOP) return;
    var asp = camera.aspect, i, c, it, hh, hw;
    function hOf(z) { return TAN * (CAM_Z - z); }
    function load(which) {
      for (i = 0; i < COUNT; i++) {
        c = crisps[i]; hh = hOf(c.z); hw = hh * asp; PR[i] = BALL * c.s; PZ[i] = c.z; PX[i] = c.u * hw; PY[i] = c.w * hh;
        if (which === "heap" && c.fly) PR[i] = 0;
        if (which === "wait" && c.fly) { PX[i] = c.su * hw; PY[i] = (-1.1 + c.sf * (impactW + 1.16)) * hh; }
      }
    }
    function move(i, j, nx, ny, nz, pen, wi, wj) {
      PX[i] -= nx * pen * wi; PY[i] -= ny * pen * wi; PZ[i] -= nz * pen * wi;
      PX[j] += nx * pen * wj; PY[j] += ny * pen * wj; PZ[j] += nz * pen * wj;
    }
    var frontOnly = false;                 // flyers in front of the headline keep their hand-placed spots
    function flyOnly(i, j, nx, ny, nz, pen) {
      var fi = crisps[i].fly, fj = crisps[j].fly;
      if (frontOnly) { fi = fi && crisps[i].z < -0.6; fj = fj && crisps[j].z < -0.6; }
      if (!fi && !fj) return;
      move(i, j, nx, ny, nz, pen, fi ? (fj ? 0.5 : 1) : 0, fj ? (fi ? 0.5 : 1) : 0);
    }
    // 1. the heap itself
    load("heap");
    for (it = 0; it < 160; it++) {
      pairs(function (i, j, nx, ny, nz, pen) { move(i, j, nx, ny, nz, pen, 0.5, 0.5); });
      for (i = 0; i < COUNT; i++) {
        if (PR[i] <= 0) continue;
        PZ[i] = clamp(PZ[i], -9, 6.4); hh = hOf(PZ[i]); hw = hh * asp;
        PY[i] = Math.max(PY[i] - 0.03, -1.3 * hh); PX[i] = clamp(PX[i], -1.32 * hw, 1.32 * hw);
        if (PZ[i] > -1.5) PY[i] = Math.min(PY[i], (portrait ? -0.74 : -0.5) * hh - PR[i] * 0.6);   // the pile stays below the words
      }
    }
    for (i = 0; i < COUNT; i++) { c = crisps[i]; if (c.fly) continue; c.z = PZ[i]; hh = hOf(c.z); c.u = PX[i] / (hh * asp); c.w = PY[i] / hh; }
    // 2. where the flyers end up floating
    load("float");
    frontOnly = true;
    for (it = 0; it < 120; it++) { pairs(flyOnly); for (i = 0; i < COUNT; i++) if (crisps[i].fly && crisps[i].z < -0.6) PZ[i] = clamp(PZ[i], -18, -1.2); }
    frontOnly = false;
    for (i = 0; i < COUNT; i++) { c = crisps[i]; if (!c.fly || c.z >= -0.6) continue; c.z = PZ[i]; hh = hOf(c.z); c.u = PX[i] / (hh * asp); c.w = PY[i] / hh; }
    // 3. where the flyers wait, piled on the heap, before the hit
    load("wait");
    for (it = 0; it < 160; it++) {
      pairs(flyOnly);
      for (i = 0; i < COUNT; i++) {
        c = crisps[i]; if (!c.fly) continue;
        PZ[i] = clamp(PZ[i], c.z - 3.5, Math.min(c.z + 3.5, 6.8)); hh = hOf(c.z); hw = hh * asp;
        PY[i] = Math.max(PY[i] - 0.03, -1.3 * hh); PX[i] = clamp(PX[i], -1.32 * hw, 1.32 * hw);
      }
    }
    for (i = 0; i < COUNT; i++) { c = crisps[i]; if (!c.fly) continue; hh = hOf(c.z); c.su = PX[i] / (hh * asp); c.sw = PY[i] / hh; c.sz = PZ[i] - c.z; }
  }
  // Runs every frame: crisps that fly into each other bump apart.
  var bumpGain = 1;
  function bump(i, j, nx, ny, nz, pen) {
    if (pen < 0.12) return;
    var a = crisps[i], b = crisps[j];
    if (a.held && b.held) return;
    var wa = a.held ? 0 : (b.held ? 1 : 0.5), wb = b.held ? 0 : (a.held ? 1 : 0.5), k = pen * 0.35 * bumpGain, v = pen * 2.2 * bumpGain;
    a.ox -= nx * k * wa; a.oy -= ny * k * wa; a.oz -= nz * k * wa; a.vx -= nx * v * wa; a.vy -= ny * v * wa; a.vz -= nz * v * wa;
    b.ox += nx * k * wb; b.oy += ny * k * wb; b.oz += nz * k * wb; b.vx += nx * v * wb; b.vy += ny * v * wb; b.vz += nz * v * wb;
    if (pen > 0.3 && bumpGain > 0.5) { a.kick = Math.min(a.kick + 0.25, 8); b.kick = Math.min(b.kick + 0.25, 8); }
  }

  function draw(dt) { if (composer) composer.render(dt); else renderer.render(scene, camera); }
  var slowSum = 0, slowN = 0;
  function frame(now) {
    if (!visible) { running = false; return; }
    running = true;
    var raw = (now - last) / 1000;
    var dt = Math.min(Math.max(raw, 0), 1 / 30); last = now;
    if (raw > 0 && raw < 0.25) {                       // if the device cannot keep up, render fewer pixels instead of stuttering
      slowSum += raw; slowN++;
      if (slowN >= 80) {
        if (slowSum / slowN > 1 / 43 && DPR > 1) {
          DPR = Math.max(1, DPR - 0.25); renderer.setPixelRatio(DPR); U.uPx.value = DPR;
          lastW = 0; resize();
        }
        slowSum = 0; slowN = 0;
      }
    }
    for (var w = 0; w < WARP; w++) simulate(dt);
    draw(dt);
    requestAnimationFrame(frame);
  }

  function simulate(dt) {
    if (!calm) { time += dt; if (started && finaleState !== 1) tl += dt; }
    U.uTime.value = time;
    if (bag3d) updateBag(dt);

    if (!whooshed && tl >= WAIT) { whooshed = true; Sound.whoosh(FALL); }
    if (!fired && tl >= WAIT + FALL) fire();
    var ti = fired ? tl - (WAIT + FALL) : -1;          // seconds since the hit
    U.uImpact.value = ti >= 0 && ti < 60 ? ti : 99;

    if (finale && !CAPTURE && !calm) {     // the headline drops once more when you reach the foot of the page
      var fTop = finale.getBoundingClientRect().top / VH;
      // Get ready while the finale is still out of sight, then hold everything until it fills the screen.
      if (finaleState === 0 && fTop < 1.05) { finaleState = 1; reset(); return; }
      if (finaleState === 1 && fTop < 0.1) finaleState = 2;
      if (fTop > 1.7 && finaleState) { if (finaleState === 1) settle(); finaleState = 0; }
    }
    readScroll();
    var sy = window.scrollY;
    scrollVel += ((sy - lastScroll) / Math.max(dt, 0.001) / VH - scrollVel) * Math.min(1, dt * 10);
    lastScroll = sy;
    scrollSmooth += (scrollP - scrollSmooth) * Math.min(1, dt * (calm ? 60 : 7));
    var p = Math.min(scrollSmooth, 1);
    var e = p * p * (3 - 2 * p) + Math.max(scrollSmooth - 1, 0) * 0.6;
    var spinBoost = 1 + Math.min(Math.abs(scrollVel) * 2.2, 7);

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5);
    U.uPointer.value.set(pointer.x, pointer.y);
    var shake = ti >= 0 && ti < 1 ? (TOP ? 0.42 : 0.3) * Math.exp(-6 * ti) : 0;
    if (!calm) {
      camera.position.x = pointer.x * (TOP ? 0.3 : 0.55) + Math.sin(ti * 71) * shake * 0.6;
      camera.position.y = pointer.y * (TOP ? 0.2 : 0.32) - e * 0.4 + Math.sin(ti * 93 + 1) * shake;
      camera.position.z = CAM_Z + (TOP ? -0.9 * shake : 0);
      camera.lookAt(0, 0, 0);
    }

    if (!TOP && fired && ti < 2.2) {      // crisps bump each other only while the blast is in the air; at rest they sit in their laid-out spots
      bumpGain = 1 - ti / 2.2;
      for (var ci = 0; ci < COUNT; ci++) { var cc = crisps[ci]; PX[ci] = cc.cx; PY[ci] = cc.cy; PZ[ci] = cc.cz; PR[ci] = cc.broken || cc.cx === undefined ? 0 : BALL * cc.s; }
      pairs(bump);
    }

    var damp = Math.exp(-3.2 * dt), kickDamp = Math.exp(-1.5 * dt), slide = Math.exp(-9 * dt), air = Math.exp(-0.7 * dt);
    counts.fill(0);
    for (var k = 0; k < crisps.length; k++) {
      var c = crisps[k];
      var hh = TAN * (CAM_Z - c.z), hw = hh * camera.aspect;
      var bx = c.u * hw, by = c.w * hh;

      if (TOP) {
        if (!c.hit && ti >= c.delay) {                   // thrown up towards the camera and outwards
          c.hit = true;
          c.vz = c.prox * (8 + 15 * Math.random()) + Math.random();
          var out = c.prox * (1.2 + 4 * Math.random());
          c.vx = c.dx * out + (Math.random() - 0.5) * 1.5; c.vy = c.dy * out + (Math.random() - 0.5) * 1.5;
          c.kick = 14 * c.prox;
        }
        c.vz -= 34 * dt; c.oz += c.vz * dt;
        var grounded = false;
        if (c.oz <= 0) { c.oz = 0; grounded = true; c.vz = c.vz < -2.5 ? -c.vz * 0.3 : 0; }
        var fr = grounded && c.vz === 0 ? slide : air;
        c.vx *= fr; c.vy *= fr; c.ox += c.vx * dt; c.oy += c.vy * dt;
        if (grounded && c.vz === 0) c.kick *= Math.exp(-12 * dt);
      } else if (c.fly) {
        if (c.held) {
          c.ox = (c.su - c.u) * hw; c.oy = (c.sw - c.w) * hh; c.oz = c.sz;
          if (ti >= c.delay) {                           // blasted out of the heap
            c.held = false;
            c.vy = 7 + 13 * c.prox * (0.5 + Math.random()) + 3 * Math.random();
            c.vx = (Math.random() - 0.5) * 6 + Math.sign(c.su) * c.prox * 4;
            c.kick = 6 + 10 * c.prox;
          }
        } else {                                         // springs to its floating spot, overshooting on the way
          c.vx += (-5.5 * c.ox - 2.0 * c.vx) * dt; c.vy += (-5.5 * c.oy - 2.0 * c.vy) * dt; c.vz += (-5.5 * c.oz - 2.6 * c.vz) * dt;
          c.ox += c.vx * dt; c.oy += c.vy * dt; c.oz += c.vz * dt;
        }
      } else {
        if (!c.hit && ti >= c.delay) {                   // heap crisps get thrown and fall back
          c.hit = true;
          var deep = 0.45 + 0.55 * Math.min(1, Math.max(0, (c.w + 1.2) / 0.6));
          c.vy = c.prox * deep * (9 + 11 * Math.random()) + 1.5 * Math.random();
          c.vx = Math.sign(bx || 1) * c.prox * (1 + 4 * Math.random()) + (Math.random() - 0.5) * 2;
          c.kick = 9 * c.prox;
        }
        c.vy -= GRAV * dt; c.oy += c.vy * dt;
        if (c.oy < 0) { c.oy = 0; c.vy = c.vy < -1.5 ? -c.vy * 0.32 : 0; }
        c.vx += -3 * c.ox * dt; c.vx *= damp; c.ox += c.vx * dt;
        c.vz += (-4 * c.oz - 3 * c.vz) * dt; c.oz += c.vz * dt;
      }

      if (pointer.active && !calm && !c.held) {          // the pointer shoves crisps around
        var px = pointer.tx * hw, py = pointer.ty * hh;
        var dx = bx + c.ox - px, dy = by + c.oy - py, reach = 0.75 + c.s * 0.6, d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          var d = Math.sqrt(d2) || 0.001, f = (1 - d / reach) * 7 * dt;
          if (TOP) { c.vx += (dx / d) * f * 0.8; c.vy += (dy / d) * f * 0.8; if (c.oz === 0) c.vz += f * 2.2; }
          else { c.vx += (dx / d) * f; c.vy += (dy / d) * f + (c.fly ? 0 : f * 0.9); }
          c.kick = Math.min(c.kick + f * 0.6, 2);
        }
      }
      if (!TOP) c.kick *= kickDamp;

      c.cx = bx + c.ox; c.cy = by + c.oy; c.cz = c.z + c.oz;       // where it really is; scrolling only shifts the picture
      scrollShift(c.cx, c.cy, c.cz, hw, hh, c.r, e, scrollSmooth);
      var x = SX, y = SY + (c.held ? 0 : Math.sin(time * 0.6 + c.ph) * c.bob), z = SZ;

      var spin = (calm ? 0 : dt) * (c.held ? 0 : (TOP ? c.kick + (spinBoost - 1) : spinBoost + c.kick));
      c.rx += c.wx * spin; c.ry += c.wy * spin; c.rz += c.wz * spin;
      c.px = x; c.py = y; c.pz = z;
      var grow = 1;
      if (pourAt !== null) {                           // spilling out of the bag: from the middle of the screen, up and out, then down to its place
        var pq = (time - pourAt - c.pd) / c.pt;
        if (!(pq > 0)) grow = 0;
        else if (pq < 1) {
          var pe = 1 - (1 - pq) * (1 - pq) * (1 - pq);
          x = x * pe; y = BAG_Y + (y - BAG_Y) * pe + Math.sin(pq * 3.1416) * c.pa; z = z * pe + (1 - pe) * 1.5;
          grow = Math.min(1, pq * 3.5);
        }
      }
      if (c.broken && time - c.brokenAt > SHARD_LIFE + 0.25) { c.broken = false; c.bornAt = time; }   // a fresh crisp takes its place
      if (c.bornAt !== undefined) {
        var g = (time - c.bornAt) / 0.5;
        if (g >= 1) c.bornAt = undefined; else { g -= 1; grow = 1 + 2.7 * g * g * g + 1.7 * g * g; }   // pops in with a little overshoot
      }
      dummy.position.set(x, y, z); dummy.rotation.set(c.rx, c.ry, c.rz); dummy.position.set(x, y, z); dummy.scale.setScalar(c.broken || grow <= 0 ? 0.00001 : c.s * grow); dummy.updateMatrix();
      meshes[c.v].setMatrixAt(counts[c.v]++, dummy.matrix);
    }
    if (pourAt !== null && time - pourAt > 2) pourAt = null;
    for (var m = 0; m < meshes.length; m++) meshes[m].instanceMatrix.needsUpdate = true;

    // shards of cracked crisps: flyers keep drifting and tumbling, heap pieces drop back down
    if (shards.length || shardsDirty) {
      shardsDirty = shards.length > 0;
      var sdrag = Math.exp(-1.0 * dt), wdec = Math.exp(-1.1 * dt);
      for (var si = shards.length - 1; si >= 0; si--) {
        var s = shards[si];
        s.age += dt;
        if (s.dead || s.age > SHARD_LIFE) { shardSets[s.v].meshes[s.k].setMatrixAt(s.slot, ZERO); shards.splice(si, 1); continue; }
        if (!s.rest) {
          if (TOP) { s.vz -= 30 * dt; s.vx *= sdrag; s.vy *= sdrag; }
          else if (s.fall) { s.vy -= 22 * dt; s.vx *= sdrag; s.vz *= sdrag; }
          else { s.vx *= sdrag; s.vy *= sdrag; s.vz *= sdrag; s.vy += Math.sin(time * 0.7 + s.ph) * 0.3 * dt; s.vx += Math.cos(time * 0.5 + s.ph) * 0.2 * dt; }
          s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
          if (TOP && s.z < s.floor) { s.z = s.floor; if (s.vz < -2) s.vz = -s.vz * 0.3; else { s.vz = 0; s.rest = true; } }
          else if (!TOP && s.fall && s.y < s.floor) { s.y = s.floor; if (s.vy < -2) s.vy = -s.vy * 0.3; else { s.vy = 0; s.rest = true; } }
          if (s.fall || TOP || Math.abs(s.wx) + Math.abs(s.wy) > 1.2) { s.wx *= wdec; s.wy *= wdec; s.wz *= wdec; }
          s.rx += s.wx * dt; s.ry += s.wy * dt; s.rz += s.wz * dt;
        }
        var shh = TAN * (CAM_Z - s.z), shw = shh * camera.aspect;
        scrollShift(s.x, s.y, s.z, shw, shh, s.ph / 6.28, e, scrollSmooth);
        dummy.position.set(SX, SY, SZ);
        dummy.rotation.set(s.rx, s.ry, s.rz); dummy.scale.setScalar(s.s * Math.min(1, (SHARD_LIFE - s.age) / 0.45)); dummy.updateMatrix();
        shardSets[s.v].meshes[s.k].setMatrixAt(s.slot, dummy.matrix);
      }
      for (var ss = 0; ss < shardSets.length; ss++) for (var sm = 0; sm < PIECES; sm++) shardSets[ss].meshes[sm].instanceMatrix.needsUpdate = true;
    }

    // the headline: falls, lands, squashes, rings out
    var ty = restY, tz = FLOOR_Z, sqx = 1, sqy = 1, tilt = 0, en;
    if (!fired) {
      var ft = Math.max(0, (tl - WAIT) / FALL);
      if (TOP) { tz = FLOOR_Z + 9.6 * (1 - ft * ft); tilt = 0.12 * (1 - ft); }
      else { ty = restY + halfH0 * 2.7 * (1 - ft * ft); sqy = 1 + 0.12 * ft; sqx = 1 - 0.05 * ft; }
    } else if (ti < 3) {
      en = Math.exp(-6 * ti);
      if (TOP) {
        tz = FLOOR_Z - 0.3 * Math.exp(-5 * ti) * Math.sin(15 * ti);
        sqx = sqy = 1 + 0.07 * en * Math.cos(17 * ti);
        tilt = 0.03 * Math.exp(-4 * ti) * Math.sin(13 * ti);
      } else {
        ty = restY - 0.5 * Math.exp(-5 * ti) * Math.sin(15 * ti);
        sqy = 1 - 0.26 * en * Math.cos(17 * ti); sqx = 1 + 0.11 * en * Math.cos(17 * ti);
        tilt = 0.035 * Math.exp(-4 * ti) * Math.sin(13 * ti);
      }
    }
    var ts = 1 - e * 0.1;
    if (!TOP && !CAPTURE) ty += pageShift();
    if (scrollMode !== "part" && !TOP) { ts = 1; ty += e * halfH0 * 2.5; tz += e * 2.5; }   // the headline leaves upwards with the crisps
    if (TOP) {                                         // squash around its middle, not its bottom edge
      titleGroup.position.set(0, ty + titleH / 2 * (1 - sqy * ts), tz - e * 2.5);
    } else titleGroup.position.set(0, ty, tz - e * 2.5);
    titleGroup.visible = finaleState !== 1;          // never glimpsed before its drop at the foot of the page
    titleGroup.scale.set(sqx * ts, sqy * ts, 1);
    titleGroup.rotation.set(calm ? 0 : -pointer.y * 0.05, calm ? 0 : pointer.x * 0.07, tilt);
  }

  /* ---------- handle for the page's own buttons ---------- */
  window.CRUNCH = {
    drop: function () { Sound.unlock(); if (!calm) setTimeout(reset, 60); },
    crack: function () { Sound.crack(); },
    soundOn: function () { return !Sound.muted(); },
    soundState: function () { return Sound.muted() ? "off" : Sound.running() ? "on" : "blocked"; },
    toggleSound: function () { Sound.unlock(); Sound.toggle(); return !Sound.muted(); }
  };
  document.dispatchEvent(new Event("crunch-ready"));

  layout();
  window.__crunchStats = function () {
    var n = 0, deep = 0;
    for (var ci = 0; ci < COUNT; ci++) { var cc = crisps[ci]; PX[ci] = cc.cx; PY[ci] = cc.cy; PZ[ci] = cc.cz; PR[ci] = cc.broken ? 0 : BALL * cc.s; }
    pairs(function (i, j, nx, ny, nz, pen) { if (pen > 0.05) n++; if (pen > 0.3) deep++; });
    geos[0].computeBoundingSphere();
    if (arguments[0]) return crisps.map(function (c) { return [c.px, c.py, c.pz]; });
    return { cracked: cracked, shards: shards.length, crisps: COUNT, touching: n, deep: deep, geoRadius: geos[0].boundingSphere.radius };
  };

  /* ---------- the 3D bag (a Forma mesh) and its designs ---------- */
  var BAGS = [
    { name: "Midnight kettle", v: 1 }, { name: "Retro stripe", v: 2 }, { name: "Comic pop", v: 3 }, { name: "Silver foil", v: 4 }
  ];
  window.__crunchBagArt = function (i) { return paintBag(BAGS[i].v).front.toDataURL("image/png"); };

  /* Counting which bag people open. Nothing is sent anywhere until an address is set in CRUNCH_CONFIG.trackUrl
     (index.html) or an analytics script is added to the page; until then the counts stay in this browser. */
  function track(name, data) {
    try {
      var st = JSON.parse(localStorage.getItem("crunchrank-stats") || "{}"), key = name + ":" + data.bag;
      st[key] = (st[key] || 0) + 1; localStorage.setItem("crunchrank-stats", JSON.stringify(st));
    } catch (e) { /* ignore */ }
    try {
      var cfg = window.CRUNCH_CONFIG || {};
      if (cfg.trackUrl && navigator.sendBeacon) navigator.sendBeacon(cfg.trackUrl, JSON.stringify({ event: name, bag: data.bag, how: data.how }));
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name + "/" + data.bag, title: name, event: true });
      if (window.plausible) window.plausible(name, { props: data });
      if (window.va) window.va("event", { name: name, data: data });
    } catch (e) { /* tracking must never break the page */ }
  }

  function paintBag(v) {
    var W = 1024, H = 1434, SEAL = 78, DISPLAY = '"Bagel Fat One", "Arial Black", sans-serif', BODY = '"Bricolage Grotesque", system-ui, sans-serif', INK = "#1A0703";
    function cv() { var c = document.createElement("canvas"); c.width = W; c.height = H; return c; }
    var front = cv(), back = cv(), g = front.getContext("2d"), b = back.getContext("2d");
    g.textAlign = b.textAlign = "center"; g.lineJoin = b.lineJoin = "round";
    function seals(ctx, col, line) {
      [0, H - SEAL].forEach(function (y) {
        ctx.fillStyle = col; ctx.fillRect(0, y, W, SEAL);
        ctx.strokeStyle = line; ctx.lineWidth = 3;
        for (var x = 10; x < W; x += 18) { ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + SEAL - 8); ctx.stroke(); }
      });
    }
    function word(ctx, text, x, y, size, fill, stroke, sw, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
      ctx.font = "400 " + size + "px " + DISPLAY;
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.strokeText(text, 0, 0); ctx.strokeText(text, sw * 0.28, sw * 0.4); }
      ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore();
    }
    function text(ctx, t, x, y, size, fill, weight, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
      ctx.font = (weight || 800) + " " + size + "px " + BODY; ctx.fillStyle = fill; ctx.fillText(t, 0, 0); ctx.restore();
    }
    function crisp(ctx, x, y, rx, ry, rot, fill, line, lw) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 6.2832); ctx.fillStyle = fill; ctx.fill();
      if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(-rx * 0.2, -ry * 0.25, rx * 0.5, ry * 0.35, 0, 0, 6.2832); ctx.fillStyle = "rgba(255,240,170,.55)"; ctx.fill();
      ctx.fillStyle = "#C8321A";
      [[0.3, 0.1], [-0.4, 0.3], [0.05, -0.45], [0.5, -0.3], [-0.1, 0.5], [-0.55, -0.1]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0] * rx, d[1] * ry, rx * 0.045, 0, 6.2832); ctx.fill(); });
      ctx.restore();
    }
    function pile(ctx, cx, cy, k, line) {
      var lw = line ? 9 * k : 0;
      crisp(ctx, cx - 150 * k, cy + 10 * k, 150 * k, 105 * k, -0.35, "#EFA62E", line, lw);
      crisp(ctx, cx + 150 * k, cy - 20 * k, 145 * k, 100 * k, 0.4, "#F7C24A", line, lw);
      crisp(ctx, cx - 10 * k, cy - 90 * k, 135 * k, 92 * k, 0.1, "#F2B23A", line, lw);
      crisp(ctx, cx + 10 * k, cy + 70 * k, 165 * k, 108 * k, 0.05, "#F4B436", line, lw);
    }
    function star(ctx, cx, cy, r1, r2, n, fill, line, lw, rot) {
      ctx.beginPath();
      for (var i = 0; i < n * 2; i++) { var a = (rot || 0) + i * Math.PI / n, r = i % 2 ? r2 : r1; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
      if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); }
    }
    function rays(ctx, cx, cy, n, col) {
      ctx.fillStyle = col;
      for (var i = 0; i < n; i++) { var a = i * 6.2832 / n; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 1600, cy + Math.sin(a) * 1600); ctx.lineTo(cx + Math.cos(a + 3.1416 / n) * 1600, cy + Math.sin(a + 3.1416 / n) * 1600); ctx.fill(); }
    }
    function backSide(base, inkCol, panel, sealCol, sealLine) {
      b.fillStyle = base; b.fillRect(0, 0, W, H); seals(b, sealCol, sealLine);
      word(b, "crunchrank", W / 2, 330, 120, inkCol, null, 0, -0.04);
      text(b, "Find the best crisps in the world.", W / 2, 410, 38, inkCol, 600);
      b.fillStyle = panel; b.fillRect(170, 520, 684, 470); b.fillStyle = base;
      for (var i = 0; i < 9; i++) b.fillRect(210, 570 + i * 46, 360 + (i * 97) % 230, 14);
      b.fillStyle = panel; b.fillRect(360, 1080, 304, 170); b.fillStyle = "#111";
      for (var x = 380; x < 644; x += 7 + (x % 3) * 3) b.fillRect(x, 1100, 3 + (x % 4), 130);
    }
    var gloss = 0.45, ink = 0x1a0703, rg;
    if (v === 1) {                                     // black and gold, the expensive one
      g.fillStyle = "#17110D"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "#E9B84A"; g.lineWidth = 5; g.strokeRect(96, 150, W - 192, H - 300); g.lineWidth = 2; g.strokeRect(112, 166, W - 224, H - 332);
      text(g, "small batch", W / 2, 268, 40, "#E9B84A", 600);
      word(g, "crunchrank", W / 2, 416, 126, "#E9B84A", null, 0, 0);
      g.fillStyle = "#E9B84A"; g.fillRect(292, 462, 440, 5);
      text(g, "kettle cooked", W / 2, 532, 50, "#FFF4DC", 600);
      g.beginPath(); g.arc(W / 2, 830, 232, 0, 6.2832); g.fillStyle = "#241A12"; g.fill(); g.strokeStyle = "#E9B84A"; g.lineWidth = 6; g.stroke();
      pile(g, W / 2, 840, 0.7, null);
      text(g, "Smoked paprika", W / 2, 1154, 64, "#E9B84A", 800); text(g, "& sea salt", W / 2, 1214, 44, "#FFF4DC", 600);
      gloss = 0.22; seals(g, "#E9B84A", "rgba(23,17,13,.45)"); backSide("#17110D", "#E9B84A", "#E9D9B0", "#E9B84A", "rgba(23,17,13,.45)");
    } else if (v === 2) {                              // cream with fat stripes, corner-shop retro
      g.fillStyle = "#FFF1D2"; g.fillRect(0, 0, W, H);
      g.save(); g.beginPath(); g.rect(0, 760, W, H); g.clip(); g.translate(W / 2, 1100); g.rotate(-0.35);
      ["#D42A12", "#F26A1B", "#FFC629", "#D42A12", "#F26A1B", "#FFC629", "#D42A12"].forEach(function (c2, i) { g.fillStyle = c2; g.fillRect(-1200, -420 + i * 120, 2400, 121); });
      g.restore();
      g.fillStyle = "#FFF1D2"; g.beginPath(); g.moveTo(0, 700); g.bezierCurveTo(300, 800, 724, 800, W, 700); g.lineTo(W, 0); g.lineTo(0, 0); g.fill();
      g.beginPath(); g.ellipse(W / 2, 430, 400, 250, -0.06, 0, 6.2832); g.fillStyle = "#D42A12"; g.fill(); g.strokeStyle = INK; g.lineWidth = 11; g.stroke();
      g.beginPath(); g.ellipse(W / 2, 430, 366, 218, -0.06, 0, 6.2832); g.strokeStyle = "#FFF1D2"; g.lineWidth = 5; g.stroke();
      word(g, "crunchrank", W / 2, 472, 124, "#FFF1D2", INK, 16, -0.06);
      text(g, "the original", W / 2, 330, 44, "#FFC629", 800, -0.06);
      text(g, "Paprika crisps", W / 2, 590, 44, "#FFF1D2", 600, -0.06);
      pile(g, W / 2, 1010, 0.9, INK);
      g.beginPath(); g.arc(840, 1240, 82, 0, 6.2832); g.fillStyle = "#FFF1D2"; g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); text(g, "150 g", 840, 1256, 44, INK, 800);
      seals(g, "#D42A12", "rgba(255,241,210,.5)"); backSide("#FFF1D2", "#D42A12", "#fff", "#D42A12", "rgba(255,241,210,.5)");
    } else if (v === 3) {                              // blue halftone with a comic explosion
      g.fillStyle = "#1F6FE5"; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.2)"; for (var hy = 0; hy < H; hy += 30) for (var hx = (hy / 30 % 2) * 15; hx < W; hx += 30) { g.beginPath(); g.arc(hx, hy, 3 + 6 * (hy / H), 0, 6.2832); g.fill(); }
      star(g, W / 2 + 14, 498, 500, 330, 14, INK, null, 0, 0.1);
      star(g, W / 2, 480, 500, 330, 14, "#FFC629", INK, 12, 0.1);
      star(g, W / 2, 480, 400, 270, 14, "#FFFAF0", null, 0, 0.32);
      word(g, "crunch", W / 2 - 24, 462, 180, "#D42A12", INK, 24, -0.1); word(g, "rank", W / 2 + 26, 612, 180, "#D42A12", INK, 24, -0.1);
      pile(g, W / 2 - 40, 1030, 0.95, INK);
      g.fillStyle = "#FFFAF0"; g.strokeStyle = INK; g.lineWidth = 9;
      g.beginPath(); g.ellipse(790, 880, 170, 92, -0.12, 0, 6.2832); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(690, 950); g.lineTo(640, 1010); g.lineTo(750, 962); g.closePath(); g.fill(); g.stroke(); g.fillRect(696, 930, 50, 26);
      text(g, "Paprika!", 790, 900, 62, INK, 800, -0.12);
      text(g, "150 g", 160, 1300, 42, "#FFFAF0", 800);
      seals(g, "#D42A12", "rgba(26,7,3,.4)"); backSide("#1F6FE5", "#FFFAF0", "#FFFAF0", "#D42A12", "rgba(26,7,3,.4)");
    } else {                                           // bare foil with one red band
      var lg = g.createLinearGradient(0, 0, W, 0);
      [[0, "#8E949C"], [0.12, "#E9ECEF"], [0.27, "#A9AFB7"], [0.45, "#F6F7F8"], [0.62, "#B4BAC1"], [0.8, "#EDEFF1"], [1, "#878D95"]].forEach(function (q) { lg.addColorStop(q[0], q[1]); });
      g.fillStyle = lg; g.fillRect(0, 0, W, H);
      g.fillStyle = "#D42A12"; g.fillRect(0, 330, W, 400); g.fillStyle = INK; g.fillRect(0, 322, W, 9); g.fillRect(0, 729, W, 9);
      word(g, "crunchrank", W / 2, 552, 130, "#FFFAF0", INK, 18, 0);
      text(g, "paprika crisps", W / 2, 656, 48, "#FFE9C9", 600);
      pile(g, W / 2, 1010, 0.92, INK);
      text(g, "No. 1 on the board", W / 2, 240, 46, INK, 800);
      text(g, "150 g", W / 2, 1290, 44, INK, 800);
      gloss = 0.85; seals(g, "#C9CED4", "rgba(26,7,3,.3)"); backSide("#B9BEC5", INK, "#F4F5F6", "#C9CED4", "rgba(26,7,3,.3)");
    }
    return { front: front, back: back, gloss: gloss, ink: ink };
  }
  function makeBag3d(button) {
    var geo = MODELS.bag, texF = new THREE.CanvasTexture(document.createElement("canvas")), texB = new THREE.CanvasTexture(document.createElement("canvas"));
    [texF, texB].forEach(function (t) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
    var uGloss = { value: 0.45 }, uInk = { value: new THREE.Color(0x1a0703) }, uCutP = { value: new THREE.Vector2(0, 0.4) }, uCutN = { value: new THREE.Vector2(-0.29, 0.957) }, uOpen = { value: 0 };
    var VERT = [
      "uniform float uW, uFlip; varying vec3 vP, vN; varying vec2 vUv;",
      "void main(){",
      "  vP = position; vN = normalize(normalMatrix * normal);",
      "  vUv = vec2(position.x * 0.5 + 0.5, position.y / 2.8 + 0.5); if (uFlip > 0.5) vUv.x = 1.0 - vUv.x;",
      "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uW, 1.0);",
      "}"].join("\n");
    var CUT = "  float side = dot(vP.xy - uCutP, uCutN);\n  if (side * uPart < 0.0) discard;\n";      // one straight cut; each half keeps its own side
    function mat(tex, part, flip, hull) {
      return new THREE.ShaderMaterial({
        uniforms: { uMap: { value: tex }, uPart: { value: part }, uFlip: { value: flip }, uW: { value: hull ? 0.028 : 0 }, uGloss: uGloss, uInk: uInk, uCutP: uCutP, uCutN: uCutN, uOpen: uOpen },
        side: hull ? THREE.BackSide : THREE.DoubleSide,
        vertexShader: VERT,
        fragmentShader: hull
          ? "uniform float uPart; uniform vec3 uInk; uniform vec2 uCutP, uCutN; varying vec3 vP;\nvoid main(){\n" + CUT + "  gl_FragColor = vec4(uInk, 1.0);\n  #include <colorspace_fragment>\n}"
          : ["uniform sampler2D uMap; uniform float uPart, uGloss, uOpen; uniform vec2 uCutP, uCutN; varying vec3 vP, vN; varying vec2 vUv;",
             "void main(){",
             CUT,
             "  vec3 n = normalize(vN); bool inside = !gl_FrontFacing; if (inside) n = -n;",
             "  vec3 col = texture2D(uMap, vUv).rgb;",
             "  if (inside) col = vec3(0.62, 0.64, 0.67) + 0.2 * sin(vP.x * 9.0 + vP.y * 3.0);",          // the bare foil inside the bag
             "  float diff = dot(n, normalize(vec3(-0.45, 0.6, 0.66)));",
             "  col *= mix(0.6, 1.0, smoothstep(-0.05, 0.55, diff));",
             "  float spec = pow(max(dot(n, normalize(vec3(-0.3, 0.55, 0.78))), 0.0), 26.0);",
             "  float streak = pow(max(1.0 - abs(n.x * 1.9 + 0.62), 0.0), 5.0) + 0.6 * pow(max(1.0 - abs(n.x * 1.9 - 0.95), 0.0), 7.0);",
             "  col += (smoothstep(0.3, 0.6, spec) * 0.5 + streak * 0.55) * uGloss;",
             "  col *= 1.0 - 0.35 * pow(1.0 - abs(n.z), 3.0);",
             "  col = mix(col, vec3(0.1, 0.03, 0.01), uOpen * (1.0 - smoothstep(0.012, 0.03, abs(side))));",   // inked edge along the cut
             "  gl_FragColor = vec4(col, 1.0);",
             "  #include <colorspace_fragment>",
             "}"].join("\n")
      });
    }
    var group = new THREE.Group(), halves = [];
    [1, -1].forEach(function (part) {
      var h = new THREE.Group();
      [[texF, 1, 0], [texB, -1, 1]].forEach(function (side) {
        [false, true].forEach(function (hull) {
          var m = new THREE.Mesh(geo, mat(side[0], part, side[2], hull));
          m.scale.z = side[1]; m.frustumCulled = false; h.add(m);
        });
      });
      group.add(h); halves.push(h);
    });
    // the blade: a bright streak that runs along the cut
    var slash = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false }));
    slash.renderOrder = 20; group.add(slash);
    scene.add(group);
    bag3d = { group: group, top: halves[0], bottom: halves[1], slash: slash, ripAt: null, born: null, hover: 0, over: false, button: button, design: 0,
              off: 0, drag: null, leaving: 0, cutP: uCutP.value, cutN: uCutN.value, open: uOpen, ang: 0.29 };
    bag3d.setDesign = function (i, quiet) {
      i = (i + BAGS.length) % BAGS.length;
      var d = paintBag(BAGS[i].v);
      texF.image = d.front; texB.image = d.back; texF.needsUpdate = texB.needsUpdate = true;
      uGloss.value = d.gloss; uInk.value.set(d.ink);
      bag3d.design = i;
      if (!quiet) { try { localStorage.setItem("crunchrank-bag", BAGS[i].name); } catch (e) { /* ignore */ } }
      [].forEach.call(document.querySelectorAll(".bag-dots button"), function (b, k) { b.setAttribute("aria-pressed", k === i); });
      var nm = document.querySelector(".bag-name"); if (nm) nm.textContent = BAGS[i].name;
    };
    bag3d.go = function (dir) { if (bag3d && !bag3d.leaving && bag3d.ripAt === null) { bag3d.leaving = dir; bag3d.drag = null; } };
    button.addEventListener("pointerenter", function () { if (bag3d) bag3d.over = true; });
    button.addEventListener("pointerleave", function () { if (bag3d) bag3d.over = false; });
    var want = -1, asked = params.get("bag"), saved = null;
    try { saved = localStorage.getItem("crunchrank-bag"); } catch (e) { /* ignore */ }
    BAGS.forEach(function (b, k) { if (asked && (String(k + 1) === asked || b.name.toLowerCase().indexOf(asked.toLowerCase()) === 0)) want = k; });
    if (want < 0) BAGS.forEach(function (b, k) { if (b.name === saved) want = k; });
    bag3d.start = want >= 0 ? want : Math.floor(Math.random() * BAGS.length);      // a first-time visitor gets a random bag, so the counts are fair
  }
  function updateBag(dt) {
    var B = bag3d, BZ = 2, hh = TAN * (CAM_Z - BZ), hw = hh * camera.aspect;
    var k = Math.min(2 * hh * 0.66 / 2.8, 2 * hw * 0.7 / 2.0), y = hh * 0.09;
    BAG_Y = y;
    if (B.born === null) B.born = time;
    var a = Math.min((time - B.born) / 0.55, 1), pop = a - 1; pop = 1 + 2.7 * pop * pop * pop + 1.7 * pop * pop;   // pops in
    B.hover += ((B.over && !B.drag ? 1 : 0) - B.hover) * Math.min(1, dt * 10);
    var pxPerUnit = VH / (2 * hh);
    if (B.button) {                                      // the invisible button sits exactly on the bag
      var pxH = 2.8 * k * pxPerUnit, pxW = pxH * 2 / 2.8;
      if (Math.abs(pxH - (B.pxH || 0)) > 1) {
        B.pxH = pxH; B.button.style.width = pxW.toFixed(0) + "px"; B.button.style.height = pxH.toFixed(0) + "px";
        B.button.style.marginBottom = (2 * y * pxPerUnit).toFixed(0) + "px";
        document.documentElement.style.setProperty("--bag-w", pxW.toFixed(0) + "px");
        document.documentElement.style.setProperty("--bag-h", pxH.toFixed(0) + "px");
      }
    }
    if (B.ripAt === null) {
      var far = hw + 2.0 * k;                            // just off the edge of the screen
      if (B.leaving) {                                   // sliding out, then the next design slides in from the other side
        B.off += B.leaving * dt * far * 7;
        if (Math.abs(B.off) > far) { B.setDesign(B.design - B.leaving); B.off = -B.leaving * far; B.leaving = 0; }
      } else {
        var target = B.drag && B.drag.on ? B.drag.dx / pxPerUnit : 0;
        B.off += (target - B.off) * Math.min(1, dt * (B.drag && B.drag.on ? 30 : 9));
      }
      B.group.position.set(B.off, y + Math.sin(time * 1.3) * 0.07, BZ);
      B.group.rotation.set(Math.sin(time * 0.6) * 0.07, Math.sin(time * 0.85) * 0.36 + B.off * 0.12, Math.sin(time * 0.7 + 1) * 0.05 - B.off * 0.035);
      B.group.scale.setScalar(k * pop * (1 + 0.05 * B.hover));
      return;
    }
    var t = time - B.ripAt, dx = Math.cos(B.ang), dy = Math.sin(B.ang);
    if (t > 1.7) {
      scene.remove(B.group);
      B.group.traverse(function (o) { if (o.material) o.material.dispose(); });
      bag3d = null; return;
    }
    // the blade goes through first
    var sw = Math.min(t / 0.09, 1);
    B.slash.position.set(B.cutP.x + dx * (sw - 0.5) * 0.9, B.cutP.y + dy * (sw - 0.5) * 0.9, 0.6);
    B.slash.rotation.z = B.ang; B.slash.scale.set(0.2 + 3.4 * sw, 0.07 * (1 - sw * 0.5), 1);
    B.slash.material.opacity = t < 0.09 ? 1 : Math.max(0, 1 - (t - 0.09) / 0.22);
    // then the top slides off along the cut and both halves drop
    var s1 = Math.min(Math.max((t - 0.07) / 0.3, 0), 1); s1 = s1 * s1 * (3 - 2 * s1);
    var t2 = Math.max(t - 0.3, 0), e2 = t2 * t2;
    B.top.position.set(dx * (0.34 * s1 + 2.2 * t2) - B.cutN.x * 0.05 * s1, dy * (0.34 * s1 + 2.2 * t2) + B.cutN.y * 0.05 * s1 + 1.2 * t2 - 11 * e2, 0.9 * t2);
    B.top.rotation.set(-1.4 * t2, 0.5 * t2, -0.25 * s1 * 0.4 - 2.1 * t2);
    B.bottom.position.set(-dx * 0.1 * s1 - 0.9 * t2, -dy * 0.1 * s1 - 0.5 * t2 - 12 * e2, 0.5 * t2);
    B.bottom.rotation.set(1.1 * t2, -0.5 * t2, 0.04 * s1 + 1.5 * t2);
  }

  /* The intro: a bag of crisps. Pick one with the arrows or by dragging, then slice it open with a click
     (which is also what lets the browser play sound): the crisps pour out and the headline comes down.
     Scrolling instead opens the bag without sound. */
  var started = CAPTURE || calm || WARP !== 1 || window.scrollY > 20 || !(MODELS && MODELS.bag);
  var startedAt = 0, TOUCH = window.matchMedia("(pointer: coarse)").matches;
  var cueText = document.querySelector(".hero-cue span"), cueOld = cueText ? cueText.textContent : "";
  var bag = null, bagUi = [];
  function begin(how, cutFrac) {
    if (started) return;
    started = true; startedAt = performance.now();
    tl = -0.75; pourAt = time + 0.16;                  // the cut, then the crisps spill, then the headline starts to fall
    if (bag3d) {
      var sign = Math.random() < 0.5 ? -1 : 1;         // which way the blade travels
      bag3d.ang = 0.3 * sign;
      bag3d.cutN.set(-Math.sin(bag3d.ang), Math.cos(bag3d.ang));
      bag3d.cutP.set(0, cutFrac === undefined ? 0.45 : Math.min(0.95, Math.max(-0.55, (0.5 - cutFrac) * 2.8)));
      bag3d.open.value = 1; bag3d.ripAt = time; bag3d.off = 0;
      track("bag_open", { bag: BAGS[bag3d.design].name, how: how });
    }
    if (how === "slice") Sound.slice();
    if (cueText) cueText.textContent = cueOld;
    document.documentElement.classList.remove("waiting");
    bagUi.forEach(function (el) { el.remove(); }); bagUi = []; bag = null;
  }
  function soundChanged() { document.dispatchEvent(new Event("crunch-sound")); }
  Sound.watch(soundChanged);
  if (!started) {
    pourAt = Infinity;                                // nothing is out of the bag yet
    document.documentElement.classList.add("waiting");
    if (cueText) cueText.textContent = TOUCH ? "Tap the bag to slice it open" : "Click the bag to slice it open";
    var stage = document.querySelector(".hero-stage");
    bag = document.createElement("button");
    bag.type = "button"; bag.className = "bag-intro"; bag.setAttribute("aria-label", "Slice the bag of crisps open");
    makeBag3d(bag);
    var chev = function (d) { return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };
    var prev = document.createElement("button"), next = document.createElement("button"), bar = document.createElement("div");
    prev.type = next.type = "button"; prev.className = "bag-nav bag-prev"; next.className = "bag-nav bag-next";
    prev.setAttribute("aria-label", "Previous bag"); next.setAttribute("aria-label", "Next bag");
    prev.innerHTML = chev("M15 5l-7 7 7 7"); next.innerHTML = chev("M9 5l7 7-7 7");
    bar.className = "bag-pick";
    bar.innerHTML = '<span class="bag-name" aria-live="polite"></span><span class="bag-dots">' + BAGS.map(function (d) { return '<button type="button" aria-label="' + d.name + '"></button>'; }).join("") + "</span>";
    [bag, prev, next, bar].forEach(function (el) { stage.appendChild(el); bagUi.push(el); });
    bag3d.setDesign(bag3d.start, true);
    prev.addEventListener("click", function () { bag3d.go(1); });      // the current bag leaves to the right, the previous one comes in from the left
    next.addEventListener("click", function () { bag3d.go(-1); });
    bar.addEventListener("click", function (ev) {
      var bt = ev.target.closest("button"); if (!bt || !bag3d) return;
      var to = [].indexOf.call(bar.querySelectorAll("button"), bt);
      if (to !== bag3d.design) { bag3d.leaving = to > bag3d.design ? -1 : 1; bag3d.design = to + bag3d.leaving; }
    });
    // dragging sideways flips through the bags
    var dragged = 0;
    stage.addEventListener("pointerdown", function (ev) {
      if (started || !bag3d || bag3d.leaving || (ev.target.closest && ev.target.closest(".bag-nav, .bag-pick, .hero-cue"))) return;
      bag3d.drag = { x: ev.clientX, y: ev.clientY, dx: 0, on: false, id: ev.pointerId };
    });
    window.addEventListener("pointermove", function (ev) {
      var d = bag3d && bag3d.drag; if (!d || ev.pointerId !== d.id) return;
      d.dx = ev.clientX - d.x;
      if (!d.on && Math.abs(d.dx) > 10 && Math.abs(d.dx) > Math.abs(ev.clientY - d.y)) { d.on = true; document.documentElement.classList.add("bag-dragging"); }
    }, { passive: true });
    var endDrag = function (ev) {
      var d = bag3d && bag3d.drag; if (!d || (ev.pointerId !== undefined && ev.pointerId !== d.id)) return;
      document.documentElement.classList.remove("bag-dragging");
      if (d.on) { dragged = performance.now(); if (Math.abs(d.dx) > 70) { bag3d.leaving = d.dx > 0 ? 1 : -1; } }
      bag3d.drag = null;
    };
    window.addEventListener("pointerup", endDrag); window.addEventListener("pointercancel", endDrag);
    bag.addEventListener("click", function (ev) {
      if (performance.now() - dragged < 350) return;  // that was the end of a drag, not a slice
      var r = bag.getBoundingClientRect();
      begin("slice", ev.clientY ? (ev.clientY - r.top) / r.height : undefined);
    });
    window.addEventListener("keydown", function (ev) {
      if (started || !bag3d) return;
      if (ev.key === "ArrowLeft") bag3d.go(1); else if (ev.key === "ArrowRight") bag3d.go(-1);
    });
    document.querySelector(".hero-cue").addEventListener("click", function (ev) {
      if (!started) { ev.preventDefault(); begin("slice"); } else if (performance.now() - startedAt < 500) ev.preventDefault();
    });
    ["wheel", "scroll"].forEach(function (ev) { window.addEventListener(ev, function () { begin("scroll"); }, { passive: true, once: true }); });
    window.addEventListener("touchmove", function () { if (!(bag3d && bag3d.drag && bag3d.drag.on) && window.scrollY > 4) begin("scroll"); }, { passive: true });
  }

  if (calm && !CAPTURE) settle(); else reset();
  if (CAPTURE) calm = false;
  document.documentElement.classList.add("has-scene");
  if (CAPTURE) {                         // frames are stepped from outside, so recordings are exact whatever the machine's speed
    window.__crunch = { name: L.name, step: function (dt) { simulate(dt); draw(dt); }, reset: reset,
      setScroll: function (v) { scrollOverride = v; readScroll(); },
      breakSome: function (n) {            // crack the n unbroken crisps nearest the middle of the view
        crisps.filter(function (c) { return !c.broken && !c.held && c.pz > -4 && c.pz < 7; })
          .sort(function (a, b) { return (a.px * a.px + a.py * a.py) - (b.px * b.px + b.py * b.py); })
          .slice(0, n).forEach(breakCrisp);
      } };
    simulate(0); draw(0);
  } else {
    running = true;
    requestAnimationFrame(frame);
  }
})();
