(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* The five things a bag is scored on. w = how much it counts towards the overall score. */
  var CRIT = [
    { key: "taste", label: "Taste", short: "T", w: 3, hint: "Seasoning, potato, aftertaste." },
    { key: "crunch", label: "Crunch", short: "C", w: 3, hint: "How loud is the bite, from the first crisp to the last?" },
    { key: "price", label: "Price", short: "P", w: 1.5, hint: "10 is a bargain, 1 is a rip-off." },
    { key: "amount", label: "Amount", short: "A", w: 1, hint: "10 is a full bag, 1 is mostly air." },
    { key: "avail", label: "Easy to get", short: "E", w: 1.5, hint: "10 is on every shelf on earth, 1 is one shop in one town." }
  ];
  var WSUM = CRIT.reduce(function (n, k) { return n + k.w; }, 0);
  var FLAVOURS = [
    { key: "all", label: "All" },
    { key: "salt", label: "Salt" },
    { key: "paprika", label: "Paprika" },
    { key: "mixed", label: "Mixed flavours" }
  ];
  var REACH = [
    { key: "all", label: "Anywhere" },
    { key: "world", label: "Worldwide" },
    { key: "europe", label: "Most of Europe" },
    { key: "few", label: "A few countries" },
    { key: "one", label: "One country" }
  ];
  var SORTS = [{ key: "overall", label: "Overall" }].concat(CRIT.map(function (k) { return { key: k.key, label: k.label }; }));
  var TIERS = ["S", "A", "B", "C", "D"];
  var FLAVOUR_NAME = { salt: "Salt", paprika: "Paprika", mixed: "Mixed flavours" };
  var REACH_NAME = { world: "Worldwide", europe: "Most of Europe", few: "A few countries", one: "One country" };
  var NEW_LOOK = { paprika: ["#D3211C", "#FFD23F"], salt: ["#1E3A6E", "#FFF4DC"], mixed: ["#5B2A6F", "#F7B52C"] };

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  };
  var fmt = function (n) { return n == null ? "–" : n.toFixed(1); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function overallOf(o) {
    var n = CRIT.reduce(function (sum, k) { return sum + o[k.key] * k.w; }, 0) / WSUM;
    return Math.round(n * 10) / 10;
  }
  function tierOf(n) { return n >= 8.5 ? "S" : n >= 8.1 ? "A" : n >= 7.8 ? "B" : n >= 7.4 ? "C" : "D"; }

  /* ---------- Your own ratings (kept in this browser) ---------- */

  var STORE = "crunchrank-ratings";
  var mine = [];
  try { mine = JSON.parse(localStorage.getItem(STORE) || "[]"); if (!Array.isArray(mine)) mine = []; } catch (e) { mine = []; }
  function saveMine() { try { localStorage.setItem(STORE, JSON.stringify(mine)); } catch (e) { /* private mode: lasts until the tab closes */ } }
  function mineFor(id) { for (var i = 0; i < mine.length; i++) if (mine[i].id === id) return mine[i]; return null; }

  /* Bags with panel: true get taste and crunch from our own tasting. Until those results are
     published they have no score: they are on the shelf, but not on the leaderboard. */
  var panel = {};
  var crisps = [], byId = {};
  function build() {
    crisps = window.CRISPS.map(function (c) {
      var got = c.panel && panel[c.id];
      return Object.assign({}, c, got ? { taste: got.taste, crunch: got.crunch, tasters: got.n } : null);
    });
    mine.forEach(function (m) {              // bags you added yourself join the board with your scores
      if (!m.bag) return;
      var look = NEW_LOOK[m.bag.flavour] || NEW_LOOK.mixed;
      crisps.push(Object.assign({ id: m.id, added: true, cut: "Added by you", country: m.bag.where || REACH_NAME[m.bag.reach], c1: look[0], c2: look[1],
        note: "You added this bag. The scores are yours; the tasting panel has not got to it yet." }, m.bag, m.scores));
    });
    byId = {};
    crisps.forEach(function (c) {
      c.pending = c.taste == null || c.crunch == null;
      c.overall = c.pending ? null : overallOf(c);
      c.tier = c.pending ? "?" : tierOf(c.overall);
      c.buy = c.shop ? c.shop.url : "https://www.amazon.de/s?k=" + encodeURIComponent(c.brand + " " + c.name + " chips");
      c.you = c.added ? null : mineFor(c.id);
      byId[c.id] = c;
    });
  }
  build();

  var state = { flavour: "all", reach: "all", sort: "overall" };

  /* ---------- Placeholder pack pictures (SVG) ---------- */

  var uid = 0;

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function crispDots(cx, cy, flavour) {
    var dust = flavour === "paprika" ? "#D9461C" : flavour === "mixed" ? "#4E8A3A" : "#FFF7E0";
    var out = "";
    var spots = [[-13, -6, 15, 11, -18], [12, -9, 14, 10, 22], [0, 8, 17, 12, 4]];
    spots.forEach(function (s, i) {
      var x = cx + s[0], y = cy + s[1];
      out += '<g transform="rotate(' + s[4] + " " + x + " " + y + ')">' +
        '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + s[2] + '" ry="' + s[3] + '" fill="#9C5A12" opacity=".45"/>' +
        '<ellipse cx="' + x + '" cy="' + y + '" rx="' + s[2] + '" ry="' + s[3] + '" fill="' + (i === 2 ? "#F9C54E" : "#F2AE35") + '"/>' +
        '<ellipse cx="' + (x - 3) + '" cy="' + (y - 3) + '" rx="' + (s[2] * 0.55) + '" ry="' + (s[3] * 0.4) + '" fill="#FFE08A" opacity=".7"/>' +
        '<circle cx="' + (x + 4) + '" cy="' + (y + 1) + '" r="1.3" fill="' + dust + '"/>' +
        '<circle cx="' + (x - 5) + '" cy="' + (y + 3) + '" r="1.1" fill="' + dust + '"/>' +
        '<circle cx="' + (x + 1) + '" cy="' + (y - 4) + '" r="1" fill="' + dust + '"/>' +
        "</g>";
    });
    return out;
  }

  function packSVG(c) {                      // a cut-out photo when we have one, a drawn placeholder when we do not
    if (c.photo) return '<img class="bag" src="' + c.photo + '" width="600" height="840" loading="lazy" draggable="false" alt="' + esc(c.brand + " " + c.name) + ' pack">';
    var id = "p" + (++uid);
    var ink = c.ink || "#FFF8E8";
    var dark = shade(c.c1, -0.38), light = shade(c.c1, 0.28);
    var brandSize = Math.min(30, 255 / Math.max(c.brand.length, 5));
    var words = c.name.split(" "), l1 = c.name, l2 = "";
    if (c.name.length > 15 && words.length > 1) {
      var half = Math.ceil(words.length / 2);
      l1 = words.slice(0, half).join(" "); l2 = words.slice(half).join(" ");
    }
    var nameSize = Math.min(13.5, 190 / Math.max(l1.length, l2.length, 8));
    var tube = c.shape === "tube";

    var defs =
      "<defs>" +
      '<linearGradient id="' + id + 'b" x1="0" x2="1" y1="0" y2="0">' +
      '<stop offset="0" stop-color="' + dark + '"/><stop offset=".16" stop-color="' + c.c1 + '"/>' +
      '<stop offset=".34" stop-color="' + light + '"/><stop offset=".55" stop-color="' + c.c1 + '"/>' +
      '<stop offset="1" stop-color="' + dark + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'f" x1="0" x2="1"><stop offset="0" stop-color="#8E8E96"/><stop offset=".3" stop-color="#F4F4F6"/><stop offset=".6" stop-color="#B9B9C2"/><stop offset="1" stop-color="#77777F"/></linearGradient>' +
      '<linearGradient id="' + id + 's" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<pattern id="' + id + 'c" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="2.2" height="10" fill="#000" opacity=".16"/></pattern>' +
      "</defs>";

    var label =
      '<text x="100" y="' + (tube ? 104 : 98) + '" text-anchor="middle" font-family="\'Bagel Fat One\',\'Arial Black\',sans-serif" font-size="' + brandSize.toFixed(1) + '" fill="' + ink + '">' + esc(c.brand) + "</text>" +
      '<rect x="' + (tube ? 44 : 26) + '" y="' + (tube ? 114 : 110) + '" width="' + (tube ? 112 : 148) + '" height="' + (l2 ? 36 : 24) + '" rx="4" fill="' + c.c2 + '"/>' +
      '<text text-anchor="middle" font-family="\'Bricolage Grotesque\',system-ui,sans-serif" font-weight="800" font-size="' + (tube ? Math.min(nameSize, 11) : nameSize).toFixed(1) + '" fill="' + (isLight(c.c2) ? "#3A0E08" : "#FFF8E8") + '">' +
      '<tspan x="100" y="' + (tube ? 130 : 126.5) + '">' + esc(l1) + "</tspan>" +
      (l2 ? '<tspan x="100" dy="13">' + esc(l2) + "</tspan>" : "") + "</text>";

    var body;
    if (tube) {
      body =
        '<rect x="46" y="22" width="108" height="246" rx="10" fill="url(#' + id + 'b)"/>' +
        '<rect x="46" y="250" width="108" height="18" rx="6" fill="url(#' + id + 'f)"/>' +
        '<rect x="42" y="10" width="116" height="22" rx="8" fill="#F3EFE6"/>' +
        '<rect x="42" y="24" width="116" height="8" rx="3" fill="#000" opacity=".12"/>' +
        '<circle cx="100" cy="196" r="38" fill="' + shade(c.c1, -0.22) + '" opacity=".55"/>' +
        crispDots(100, 196, c.flavour) + label +
        '<rect x="60" y="34" width="13" height="214" rx="6" fill="url(#' + id + 's)" opacity=".8"/>';
    } else {
      var shape = "M26 24 C6 88 6 192 26 256 L174 256 C194 192 194 88 174 24 Z";
      body =
        '<rect x="24" y="6" width="152" height="20" rx="2" fill="url(#' + id + 'f)"/>' +
        '<rect x="24" y="6" width="152" height="20" fill="url(#' + id + 'c)"/>' +
        '<rect x="24" y="254" width="152" height="20" rx="2" fill="url(#' + id + 'f)"/>' +
        '<rect x="24" y="254" width="152" height="20" fill="url(#' + id + 'c)"/>' +
        '<path d="' + shape + '" fill="url(#' + id + 'b)"/>' +
        '<path d="M26 24 C6 88 6 192 26 256 L174 256 C194 192 194 88 174 24 Z" fill="url(#' + id + 's)" opacity=".35"/>' +
        '<path d="M18 150 C60 128 140 128 182 150 L185 205 C140 186 60 186 15 205 Z" fill="' + shade(c.c1, -0.22) + '" opacity=".5"/>' +
        '<circle cx="100" cy="196" r="42" fill="' + c.c2 + '" opacity=".22"/>' +
        crispDots(100, 196, c.flavour) + label +
        '<path d="M38 34 C24 92 24 190 38 246 C32 190 34 92 50 34 Z" fill="#fff" opacity=".4"/>' +
        '<path d="M150 40 C162 96 162 186 152 240" fill="none" stroke="#fff" stroke-width="2" opacity=".22" stroke-linecap="round"/>';
    }
    return '<svg class="bag" viewBox="0 0 200 280" role="img" aria-label="' + esc(c.brand + " " + c.name) + ' pack">' + defs + body + "</svg>";
  }

  function isLight(hex) {
    var n = parseInt(hex.slice(1), 16);
    return (((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) > 150;
  }

  /* ---------- Radar: the five scores as one shape ---------- */

  function radarPoints(o, r) {
    return CRIT.map(function (k, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / CRIT.length, d = r * Math.max(0.08, (o[k.key] - 0) / 10);
      return (60 + Math.cos(a) * d).toFixed(1) + "," + (60 + Math.sin(a) * d).toFixed(1);
    }).join(" ");
  }
  function radar(o, you) {
    var R = 40, web = "", labels = "";
    [1, 0.66, 0.33].forEach(function (f) { web += '<polygon class="radar-web" points="' + radarPoints({ taste: 10 * f, crunch: 10 * f, price: 10 * f, amount: 10 * f, avail: 10 * f }, R) + '"/>'; });
    CRIT.forEach(function (k, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / CRIT.length, x = 60 + Math.cos(a) * (R + 7), y = 60 + Math.sin(a) * (R + 7);
      labels += '<text x="' + x.toFixed(1) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="' + (Math.abs(Math.cos(a)) < 0.2 ? "middle" : Math.cos(a) > 0 ? "start" : "end") + '">' + k.label + "</text>";
    });
    return '<svg class="radar" viewBox="-28 2 176 112" aria-hidden="true">' + web +
      '<polygon class="radar-shape" points="' + radarPoints(o, R) + '"/>' +
      (you ? '<polygon class="radar-shape you" points="' + radarPoints(you, R) + '"/>' : "") + labels + "</svg>";
  }

  /* ---------- Rendering ---------- */

  function matches(c) {
    return !c.pending && (state.flavour === "all" || c.flavour === state.flavour) && (state.reach === "all" || c.reach === state.reach);
  }
  function current() {
    var k = state.sort;
    return crisps.filter(matches).sort(function (a, b) { return b[k] - a[k] || b.overall - a.overall || a.name.localeCompare(b.name); });
  }

  function flavourTag(c) { return '<span class="tag"><span class="dot ' + c.flavour + '"></span>' + esc(FLAVOUR_NAME[c.flavour]) + "</span>"; }
  function reachTag(c) { return '<span class="tag reach-' + c.reach + '" title="' + esc(c.where || "") + '">' + esc(REACH_NAME[c.reach]) + "</span>"; }
  function yoursTag(c) { return c.added ? '<span class="tag yours">Added by you</span>' : c.you ? '<span class="tag yours">You: ' + fmt(overallOf(c.you.scores)) + "</span>" : ""; }
  function panelTag(c) { return c.pending ? '<span class="tag tasting">Tasting in progress</span>' : c.tasters ? '<span class="tag tasting">Tasted by ' + c.tasters + (c.tasters === 1 ? " person" : " people") + "</span>" : ""; }
  function buyLink(c, quiet, long) {
    return '<a class="buy' + (quiet ? " quiet" : "") + '" href="' + c.buy + '" target="_blank" rel="noopener">' + (c.shop ? "See it at " + esc(c.shop.name) : long || "Buy") + "</a>";
  }

  function chipRow(el, items, attr, value, counter) {
    el.innerHTML = items.map(function (f) {
      return '<button class="chip" type="button" data-' + attr + '="' + f.key + '" aria-pressed="' + (value === f.key) + '">' +
        (attr === "flavour" && f.key !== "all" ? '<span class="dot ' + f.key + '"></span>' : "") + esc(f.label) +
        (counter ? ' <span class="count">' + counter(f.key) + "</span>" : "") + "</button>";
    }).join("");
  }
  function renderChips() {
    if (!$("flavour-filter")) return;
    chipRow($("flavour-filter"), FLAVOURS, "flavour", state.flavour, function (k) {
      return crisps.filter(function (c) { return (k === "all" || c.flavour === k) && (state.reach === "all" || c.reach === state.reach); }).length;
    });
    chipRow($("reach-filter"), REACH, "reach", state.reach, function (k) {
      return crisps.filter(function (c) { return (k === "all" || c.reach === k) && (state.flavour === "all" || c.flavour === state.flavour); }).length;
    });
    chipRow($("sort-filter"), SORTS, "sort", state.sort);
  }

  function minis(c) {
    return '<div class="minis">' + CRIT.map(function (k) {
      return '<div class="mini' + (state.sort === k.key ? " is-sort" : "") + '">' +
        '<span class="mini-top" data-short="' + k.short + '"><span>' + k.label + "</span><b>" + fmt(c[k.key]) + "</b></span>" +
        '<span class="mini-track"><span class="mini-fill" style="--v:' + c[k.key] + '"></span></span></div>';
    }).join("") + "</div>";
  }

  function renderBoard() {
    var list = current().slice(0, 10), top = list.slice(0, 3), rest = list.slice(3);   // the all-time top ten
    var shown = state.sort === "overall" ? "overall" : state.sort;

    $("podium").innerHTML = top.map(function (c, i) {
      return '<li class="pod" data-rank="' + (i + 1) + '" style="view-transition-name:c-' + c.id + '">' +
        '<button class="pod-bag" type="button" data-open="' + c.id + '" aria-label="Details for ' + esc(c.brand + " " + c.name) + '">' + packSVG(c) + "</button>" +
        '<span class="pod-rank">' + (i + 1) + "</span>" +
        '<h3 class="pod-name">' + esc(c.name) + "</h3>" +
        '<span class="pod-brand">' + esc(c.brand) + "</span>" +
        '<strong class="pod-score" aria-label="' + (shown === "overall" ? "Overall" : SORTS.filter(function (s) { return s.key === shown; })[0].label) + " " + fmt(c[shown]) + '">' + fmt(c[shown]) + "</strong>" +
        '<div class="pod-radar">' + radar(c) + "</div>" +
        '<div class="pod-tags">' + flavourTag(c) + reachTag(c) + panelTag(c) + yoursTag(c) + "</div>" +
        buyLink(c, false, "Buy this bag") +
        "</li>";
    }).join("");

    $("rows").innerHTML = rest.map(function (c, i) {
      return '<li class="row" style="view-transition-name:c-' + c.id + '">' +
        '<span class="row-rank">' + (i + 4) + "</span>" +
        '<button class="row-bag" type="button" data-open="' + c.id + '" aria-label="Details for ' + esc(c.brand + " " + c.name) + '">' + packSVG(c) + "</button>" +
        '<div class="row-id"><button class="row-name" type="button" data-open="' + c.id + '">' + esc(c.name) + "</button>" +
        '<span class="row-meta">' + esc(c.brand) + " " + flavourTag(c) + reachTag(c) + panelTag(c) + yoursTag(c) + "</span></div>" +
        minis(c) +
        '<strong class="row-score" aria-label="Overall ' + fmt(c.overall) + '">' + fmt(c.overall) + "</strong>" +
        buyLink(c, true) +
        "</li>";
    }).join("");
    $("board-more").textContent = "See all " + crisps.length + " bags";
  }

  /* ---------- Make your own tier list ---------- */

  var LIST_KEY = "crunchrank-tierlist", list = {}, picked = null, shape = "portrait";
  var SHAPES = [
    { key: "portrait", label: "Portrait", use: "Instagram feed", w: 1080, h: 1350 },
    { key: "story", label: "Tall", use: "Stories, TikTok, Shorts", w: 1080, h: 1920 },
    { key: "wide", label: "Wide", use: "YouTube, LinkedIn", w: 1920, h: 1080 }
  ];
  function emptyList() { var o = {}; TIERS.forEach(function (t) { o[t] = []; }); return o; }
  function cleanList(o) {                    // keep only bags that exist, each one once
    var out = emptyList(), seen = {};
    TIERS.forEach(function (t) { (o && o[t] || []).forEach(function (id) { if (byId[id] && !seen[id]) { seen[id] = 1; out[t].push(id); } }); });
    return out;
  }
  function listToCode(o) {                   // short text for a link: S0.5;A2 ... numbers are positions in the bag data
    return TIERS.map(function (t) {
      var n = o[t].map(function (id) { for (var i = 0; i < window.CRISPS.length; i++) if (window.CRISPS[i].id === id) return i.toString(36); return ""; }).filter(Boolean);
      return n.length ? t + n.join(".") : "";
    }).filter(Boolean).join(";");
  }
  function codeToList(code) {
    var o = emptyList();
    String(code).split(";").forEach(function (part) {
      var t = part.charAt(0); if (!o[t]) return;
      part.slice(1).split(".").forEach(function (n) { var c = window.CRISPS[parseInt(n, 36)]; if (c) o[t].push(c.id); });
    });
    return o;
  }
  (function () {
    var m = /[#&]list=([^&]+)/.exec(location.hash), saved = null;
    try { saved = JSON.parse(localStorage.getItem(LIST_KEY) || "null"); } catch (e) { saved = null; }
    list = cleanList(m ? codeToList(decodeURIComponent(m[1])) : saved);
  })();
  function saveList() { try { localStorage.setItem(LIST_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ } }
  function ranked() { var n = 0; TIERS.forEach(function (t) { n += list[t].length; }); return n; }
  function tierItem(c) {
    // a div, not a button: some browsers refuse to drag buttons
    return '<div class="tier-item' + (picked === c.id ? " is-picked" : "") + '" role="button" tabindex="0" draggable="true" data-bag="' + c.id + '" aria-pressed="' + (picked === c.id) + '">' +
      packSVG(c) + "<span>" + esc(c.brand) + "<br>" + esc(c.name) + "</span></div>";
  }
  function renderTiers() {
    list = cleanList(list);
    var used = {};
    $("tier-table").innerHTML = TIERS.map(function (t) {
      var items = list[t].map(function (id) { used[id] = 1; return byId[id]; });
      return '<div class="tier" data-tier="' + t + '" data-drop="' + t + '">' +
        '<button class="tier-letter" type="button" data-put="' + t + '" aria-label="Put the picked bag in tier ' + t + '">' + t + "</button>" +
        '<div class="tier-items">' + (items.length ? items.map(tierItem).join("") : '<span class="tier-empty">' + (picked ? "Put it here" : "Empty") + "</span>") + "</div></div>";
    }).join("");
    var rest = crisps.filter(function (c) { return !used[c.id]; }).sort(function (a, b) { return (a.brand + a.name).localeCompare(b.brand + b.name); });
    $("pool").innerHTML = rest.length ? rest.map(tierItem).join("") : '<span class="tier-empty">Every bag has a tier. Nice work.</span>';
    $("pool-title").textContent = rest.length ? "Not ranked yet (" + rest.length + ")" : "All ranked";
    $("maker-hint").textContent = picked ? "Now pick a tier for " + byId[picked].brand + " " + byId[picked].name + "." : ranked() ? ranked() + " of " + crisps.length + " bags ranked." : "Pick a bag to start.";
    document.documentElement.classList.toggle("has-pick", !!picked);
  }
  function place(id, where) {                // where: a tier letter or "pool"
    if (!byId[id]) return;
    TIERS.forEach(function (t) { list[t] = list[t].filter(function (x) { return x !== id; }); });
    if (list[where]) list[where].push(id);
    picked = null; saveList(); renderTiers();
    if (window.CRUNCH && list[where]) window.CRUNCH.crack();
  }
  $("tiers").addEventListener("click", function (e) {
    var bagBtn = e.target.closest("[data-bag]"), drop = e.target.closest("[data-drop]");
    if (bagBtn) {                            // picking a bag, or picking another one
      var id = bagBtn.dataset.bag;
      picked = picked === id ? null : id; renderTiers();
      var again = document.querySelector('[data-bag="' + id + '"]'); if (again) again.focus({ preventScroll: true });
    } else if (picked && drop) place(picked, drop.dataset.drop);
  });
  $("tiers").addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-bag]")) { e.preventDefault(); e.target.click(); }
  });
  $("tiers").addEventListener("dragstart", function (e) {
    var bagBtn = e.target.closest && e.target.closest("[data-bag]"); if (!bagBtn) return;
    e.dataTransfer.setData("text/plain", bagBtn.dataset.bag); e.dataTransfer.effectAllowed = "move";
  });
  $("tiers").addEventListener("dragover", function (e) {
    var drop = e.target.closest && e.target.closest("[data-drop]"); if (!drop) return;
    e.preventDefault();
    [].forEach.call(document.querySelectorAll(".is-over"), function (el) { if (el !== drop) el.classList.remove("is-over"); });
    drop.classList.add("is-over");
  });
  $("tiers").addEventListener("dragend", function () { [].forEach.call(document.querySelectorAll(".is-over"), function (el) { el.classList.remove("is-over"); }); });
  $("tiers").addEventListener("drop", function (e) {
    var drop = e.target.closest && e.target.closest("[data-drop]"); if (!drop) return;
    e.preventDefault(); place(e.dataTransfer.getData("text/plain"), drop.dataset.drop);
  });
  $("maker-ours").addEventListener("click", function () {
    list = emptyList(); picked = null;
    crisps.filter(function (c) { return !c.pending; }).sort(function (a, b) { return b.overall - a.overall; }).forEach(function (c) { list[c.tier].push(c.id); });
    saveList(); renderTiers();
  });
  $("maker-clear").addEventListener("click", function () { list = emptyList(); picked = null; saveList(); renderTiers(); });

  /* The picture of your list, drawn fresh at the size each feed wants. */
  function packImage(c) {
    return new Promise(function (res) {
      var img = new Image();
      img.onload = function () { res(img); }; img.onerror = function () { res(null); };
      if (c.photo) { img.src = c.photo; return; }
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(packSVG(c).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560" '));
    });
  }
  function drawList() {
    var S = SHAPES.filter(function (x) { return x.key === shape; })[0], W = S.w, H = S.h;
    var ids = []; TIERS.forEach(function (t) { ids = ids.concat(list[t]); });
    return Promise.all(ids.map(function (id) { return packImage(byId[id]); })).then(function (imgs) {
      var pic = {}; ids.forEach(function (id, i) { pic[id] = imgs[i]; });
      var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      var g = cv.getContext("2d"), u = Math.min(W, H) / 1080, INK = "#1A0703", COL = { S: "#D42A12", A: "#F26A1B", B: "#FFC629", C: "#E8D9A8", D: "#B9A48F" };
      g.fillStyle = "#FFC629"; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(242,106,27,.5)";
      for (var y = 0; y < H; y += 26 * u) for (var x = ((y / (26 * u)) % 2) * 13 * u; x < W; x += 26 * u) { g.beginPath(); g.arc(x, y, 5 * u, 0, 6.2832); g.fill(); }
      var pad = 56 * u, wide = W > H, headH = (wide ? 150 : 250) * u, footH = 84 * u;
      g.textBaseline = "alphabetic"; g.lineJoin = "round";
      // heading
      g.font = "400 " + (wide ? 96 : 122) * u + 'px "Bagel Fat One", "Arial Black", sans-serif';
      g.textAlign = "left"; g.strokeStyle = INK; g.lineWidth = 20 * u; g.fillStyle = "#FFFAF0";
      var hy = pad + (wide ? 92 : 112) * u;
      g.strokeText("crunchrank", pad, hy); g.strokeText("crunchrank", pad + 6 * u, hy + 8 * u); g.fillText("crunchrank", pad, hy);
      g.font = "800 " + 44 * u + 'px "Bricolage Grotesque", system-ui, sans-serif';
      var label = "My crisp tier list", lw = g.measureText(label).width + 56 * u, lx = wide ? W - pad - lw : pad, ly = wide ? pad + 28 * u : hy + 36 * u, lh = 78 * u;
      g.save(); g.translate(lx + lw / 2, ly + lh / 2); g.rotate(-0.025);
      g.fillStyle = INK; g.beginPath(); g.roundRect(-lw / 2 + 7 * u, -lh / 2 + 8 * u, lw, lh, 18 * u); g.fill();
      g.fillStyle = "#D42A12"; g.beginPath(); g.roundRect(-lw / 2, -lh / 2, lw, lh, 18 * u); g.fill(); g.lineWidth = 5 * u; g.stroke();
      g.fillStyle = "#FFFAF0"; g.textAlign = "center"; g.fillText(label, 0, 15 * u); g.restore();
      // rows
      var top = pad + headH, gap = 16 * u, rowH = (H - top - footH - pad * 0.4 - gap * 4) / 5, letterW = Math.min(rowH, 170 * u), rowW = W - pad * 2;
      TIERS.forEach(function (t, i) {
        var ry = top + i * (rowH + gap), items = list[t];
        g.fillStyle = INK; g.beginPath(); g.roundRect(pad + 8 * u, ry + 9 * u, rowW, rowH, 22 * u); g.fill();
        g.fillStyle = "#FFFAF0"; g.beginPath(); g.roundRect(pad, ry, rowW, rowH, 22 * u); g.fill();
        g.save(); g.beginPath(); g.roundRect(pad, ry, rowW, rowH, 22 * u); g.clip();
        g.fillStyle = COL[t]; g.fillRect(pad, ry, letterW, rowH); g.fillStyle = INK; g.fillRect(pad + letterW, ry, 5 * u, rowH); g.restore();
        g.lineWidth = 5 * u; g.strokeStyle = INK; g.beginPath(); g.roundRect(pad, ry, rowW, rowH, 22 * u); g.stroke();
        g.font = "400 " + Math.min(rowH * 0.62, 120 * u) + 'px "Bagel Fat One", "Arial Black", sans-serif';
        g.textAlign = "center"; g.fillStyle = t === "S" ? "#FFFAF0" : INK; g.fillText(t, pad + letterW / 2, ry + rowH / 2 + Math.min(rowH * 0.22, 42 * u));
        if (!items.length) return;
        var ax = pad + letterW + 22 * u, aw = rowW - letterW - 44 * u, ih = 0, iw, per = 1, L, n, h;
        for (L = 1; L <= 4; L++) {           // try one to four lines and keep whichever shows the bags biggest
          n = Math.ceil(items.length / L);
          h = Math.min((rowH - 22 * u) / L - 8 * u, (aw / n - 12 * u) * 280 / 200);
          if (h > ih) { ih = h; per = n; }
        }
        iw = ih * 200 / 280;
        items.forEach(function (id, k) {
          var cx = ax + (k % per) * (iw + 12 * u), cy = ry + 11 * u + Math.floor(k / per) * (ih + 8 * u);
          if (pic[id]) g.drawImage(pic[id], cx, cy, iw, ih);
        });
      });
      g.font = "800 " + 36 * u + 'px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = "center";
      var foot = "Make yours at crunchrank.online", fw = g.measureText(foot).width + 60 * u;
      g.fillStyle = INK; g.beginPath(); g.roundRect(W / 2 - fw / 2, H - pad * 0.7 - 62 * u, fw, 62 * u, 31 * u); g.fill();
      g.fillStyle = "#FFFAF0"; g.fillText(foot, W / 2, H - pad * 0.7 - 20 * u);
      return cv;
    });
  }
  function toBlob(cv) { return new Promise(function (res) { cv.toBlob(res, "image/png"); }); }
  function shareSay(msg) { $("share-status").textContent = msg; }
  function needList() { if (ranked()) return true; shareSay("Rank at least one bag first."); return false; }
  $("share-shape").innerHTML = SHAPES.map(function (x) { return '<button class="shape" type="button" role="radio" data-shape="' + x.key + '" aria-checked="' + (x.key === shape) + '">' +
      '<span class="shape-pic"><i style="aspect-ratio:' + x.w + "/" + x.h + '"></i></span><span class="shape-text"><strong>' + x.label + "</strong><span>" + x.use + "</span></span></button>"; }).join("");
  $("share-shape").addEventListener("click", function (e) {
    var bt = e.target.closest("[data-shape]"); if (!bt) return;
    shape = bt.dataset.shape;
    [].forEach.call(this.children, function (c) { c.setAttribute("aria-checked", c === bt); });
  });
  $("share-save").addEventListener("click", function () {
    if (!needList()) return;
    drawList().then(toBlob).then(function (blob) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-crisp-tier-list-" + shape + ".png";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      shareSay("Saved. Look in your downloads.");
    });
  });
  function listUrl() { return "https://crunchrank.online/#list=" + encodeURIComponent(listToCode(list)); }
  if (navigator.share && navigator.canShare) {
    $("share-send").hidden = false;
    $("share-send").addEventListener("click", function () {
      if (!needList()) return;
      drawList().then(toBlob).then(function (blob) {
        var file = new File([blob], "my-crisp-tier-list.png", { type: "image/png" }), data = { title: "My crisp tier list", text: "My crisp tier list. Make yours:", url: listUrl() };
        if (navigator.canShare({ files: [file] })) data.files = [file];
        return navigator.share(data);
      }).catch(function () { /* closed the share sheet */ });
    });
  }
  $("share-link").addEventListener("click", function () {
    if (!needList()) return;
    var url = listUrl();
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { shareSay("Link copied. Anyone who opens it sees your list."); },
      function () { shareSay(url); });
  });

  function renderAll() { renderChips(); renderBoard(); renderTiers(); if (typeof renderShelf === "function" && shelf) renderShelf(); }

  function update(change) {
    var apply = function () {
      var f = document.activeElement, d = f && f.dataset, sel = null;
      if (d) ["flavour", "reach", "sort"].forEach(function (k) { if (d[k]) sel = "#" + f.parentNode.id + ' [data-' + k + '="' + d[k] + '"]'; });
      change(); renderAll();
      if (sel) { var again = document.querySelector(sel); if (again) again.focus({ preventScroll: true }); }
    };
    if (document.startViewTransition && !calm) document.startViewTransition(apply);
    else apply();
  }

  /* ---------- Detail sheet ---------- */

  /* What the pack and the shop's listing say. Only facts we have are shown. */
  var NUTRI = [["kcal", "Energy", " kcal"], ["fat", "Fat", " g"], ["sat", "of which saturated", " g"], ["carbs", "Carbohydrates", " g"], ["sugar", "of which sugars", " g"], ["protein", "Protein", " g"], ["salt", "Salt", " g"]];
  function labelFacts(c) {
    var f = c.facts; if (!f) return "";
    var line = function (k, v) { return v ? "<div><dt>" + k + "</dt><dd>" + esc(v) + "</dd></div>" : ""; };
    return '<details class="facts"><summary>What the label says</summary><dl>' + line("Weight", f.weight) + line("Price", f.price) + line("Nutri-Score", f.nutriScore) + line("Good to know", f.label) + line("Ingredients", f.ingredients) + "</dl>" +
      (f.per100 ? "<h3>Per 100 g</h3><dl>" + NUTRI.map(function (n) { return f.per100[n[0]] == null ? "" : line(n[1], f.per100[n[0]] + n[2]); }).join("") + "</dl>" : "") +
      '<p class="facts-source">Source: ' + esc(f.source) + "</p></details>";
  }

  function openSheet(id) {
    var c = byId[id];
    if (!c) return;
    var scored = crisps.filter(function (x) { return !x.pending; }).sort(function (a, b) { return b.overall - a.overall; }), rank = scored.indexOf(c) + 1;
    var you = c.you && c.you.scores;
    $("sheet-body").innerHTML =
      '<div class="sheet-pic">' + packSVG(c) + (c.pending ? "" : radar(c, you)) + "</div>" +
      '<div class="sheet-info">' +
      '<p class="sheet-rank"><span class="tier-badge" data-tier="' + c.tier + '">' + c.tier + "</span> " + (c.pending ? "Not ranked yet: our panel is tasting it" : "Rank " + rank + " of " + scored.length) + "</p>" +
      '<h2 class="sheet-name" id="sheet-name">' + esc(c.name) + "</h2>" +
      '<p class="sheet-brand">' + esc(c.brand) + "</p>" +
      '<dl class="sheet-scores">' + CRIT.map(function (k) {
        return "<div><dt>" + k.label + '</dt><span class="mini-track"><span class="mini-fill" style="--v:' + (c[k.key] || 0) + '"></span></span><dd>' + fmt(c[k.key]) + "</dd></div>";
      }).join("") +
      '<div class="total"><dt>Overall</dt><dd>' + fmt(c.overall) + "</dd></div></dl>" +
      '<p class="sheet-note">' + esc(c.note) + "</p>" +
      '<div class="sheet-facts">' + flavourTag(c) + reachTag(c) + panelTag(c) + '<span class="tag">' + esc(c.cut) + "</span>" +
      (c.where ? '<span class="tag">Sold in: ' + esc(c.where) + "</span>" : "") + "</div>" +
      labelFacts(c) +
      (you ? '<p class="sheet-yours">Your rating: ' + fmt(overallOf(you)) + ". It is the dashed shape on the chart.</p>" : "") +
      '<div class="sheet-actions">' + buyLink(c, false, "Buy this bag on Amazon") +
      '<button class="btn btn-quiet" type="button" data-rate="' + c.id + '">' + (you || c.added ? "Change my rating" : "Rate this bag") + "</button></div>" +
      "</div>";
    $("sheet").showModal();
  }

  /* ---------- Rate a bag ---------- */

  var form = $("rate-form"), pick = { flavour: "paprika", reach: "one", had: "" }, lastTier = "";

  function fillBagSelect(keep) {
    var groups = ["paprika", "salt", "mixed"].map(function (f) {
      return '<optgroup label="' + FLAVOUR_NAME[f] + '">' + crisps.filter(function (c) { return c.flavour === f; })
        .sort(function (a, b) { return (a.brand + a.name).localeCompare(b.brand + b.name); })
        .map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.brand + " " + c.name) + "</option>"; }).join("") + "</optgroup>";
    }).join("");
    $("rate-bag").innerHTML = '<option value="">Pick a bag</option>' + groups + '<option value="__new">It is not on the board yet</option>';
    $("rate-bag").value = keep && (byId[keep] || keep === "__new") ? keep : "";
  }
  function radios(el, items, name) {
    el.innerHTML = items.map(function (f) {
      return '<button class="chip" type="button" role="radio" data-pick="' + name + '" data-value="' + f.key + '" aria-checked="' + (pick[name] === f.key) + '">' +
        (name === "flavour" ? '<span class="dot ' + f.key + '"></span>' : "") + esc(f.label) + "</button>";
    }).join("");
  }
  function renderRadios() {
    radios($("new-flavour"), FLAVOURS.slice(1), "flavour");
    radios($("new-reach"), REACH.slice(1), "reach");
    radios($("had"), [{ key: "own", label: "I have a bag right here" }, { key: "tasted", label: "I have eaten it before" }], "had");
  }
  $("sliders").innerHTML = CRIT.map(function (k) {
    return '<div class="slider"><label for="s-' + k.key + '">' + k.label + "</label><small>" + k.hint + "</small>" +
      '<output id="o-' + k.key + '" for="s-' + k.key + '">7.0</output>' +
      '<input id="s-' + k.key + '" name="' + k.key + '" type="range" min="1" max="10" step="0.5" value="7" style="--p:66.7"></div>';
  }).join("");

  function readScores() {
    var o = {};
    CRIT.forEach(function (k) { o[k.key] = parseFloat($("s-" + k.key).value); });
    return o;
  }
  function setScores(o) { CRIT.forEach(function (k) { $("s-" + k.key).value = o ? o[k.key] : 7; }); liveScores(); }
  function liveScores() {
    var o = readScores(), total = overallOf(o), t = tierOf(total);
    CRIT.forEach(function (k) {
      $("o-" + k.key).textContent = fmt(o[k.key]);
      $("s-" + k.key).style.setProperty("--p", ((o[k.key] - 1) / 9 * 100).toFixed(1));
    });
    $("rate-total").textContent = fmt(total);
    $("rate-radar").innerHTML = radar(o);
    var badge = $("rate-tier");
    badge.textContent = t; badge.dataset.tier = t;
    if (t !== lastTier && lastTier) { badge.classList.remove("pop"); void badge.offsetWidth; badge.classList.add("pop"); }
    lastTier = t;
  }
  function chooseBag(id) {
    $("new-bag").hidden = id !== "__new";
    var m = id && id !== "__new" ? mineFor(id) : null, c = byId[id];
    if (m) { setScores(m.scores); pick.had = m.had || ""; }
    else if (c && c.added) setScores(c);
    renderRadios();
    $("rate-error").hidden = true;
  }
  function fail(msg, el) {
    $("rate-error").textContent = msg; $("rate-error").hidden = false;
    if (el) el.focus();
  }

  form.addEventListener("input", function (e) { if (e.target.type === "range") liveScores(); });
  $("rate-bag").addEventListener("change", function () { chooseBag(this.value); });
  form.addEventListener("keydown", function (e) {      // arrow keys move between the options of one question
    var t = e.target;
    if (!t.dataset || !t.dataset.pick || ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].indexOf(e.key) < 0) return;
    var all = [].slice.call(t.parentNode.children), next = all[(all.indexOf(t) + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length];
    e.preventDefault(); next.click();
    t.parentNode.querySelector('[data-value="' + next.dataset.value + '"]').focus();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var id = $("rate-bag").value, bag = null, old = byId[id];
    if (!id) return fail("Pick the bag you want to rate.", $("rate-bag"));
    if (id === "__new") {
      var brand = $("new-brand").value.trim(), name = $("new-name").value.trim();
      if (!brand) return fail("Add the brand, for example Clever.", $("new-brand"));
      if (!name) return fail("Add the name printed on the bag.", $("new-name"));
      bag = { brand: brand, name: name, flavour: pick.flavour, reach: pick.reach, where: $("new-where").value.trim() };
      id = "u-" + Date.now().toString(36);
    } else if (old && old.added) bag = { brand: old.brand, name: old.name, flavour: old.flavour, reach: old.reach, where: old.where };
    if (!pick.had) return fail("Tell us how well you know this bag. Only rate crisps you have eaten.", $("had").querySelector("button"));

    var scores = readScores(), entry = { id: id, scores: scores, had: pick.had, at: Date.now() };
    if (bag) entry.bag = bag;
    mine = mine.filter(function (m) { return m.id !== id; });
    mine.push(entry);
    saveMine();

    var label = bag ? bag.brand + " " + bag.name : old.brand + " " + old.name;
    build(); update(function () {});
    fillBagSelect(id); chooseBag(id); renderMine();
    if (bag) { $("new-brand").value = $("new-name").value = $("new-where").value = ""; }
    var done = $("rate-done");
    $("rate-after").hidden = true; void done.offsetWidth;
    done.textContent = "Saved. " + label + " gets " + fmt(overallOf(scores)) + " from you.";
    var cInfo = byId[id], lines = ["Hi crunchrank,", "", "here is my rating" + (bag ? " for a bag that is not on the board yet" : "") + ":", "",
      "Bag: " + label, "Flavour: " + FLAVOUR_NAME[cInfo.flavour], "Sold: " + REACH_NAME[cInfo.reach] + (cInfo.where ? " (" + cInfo.where + ")" : ""),
      "How I know it: " + (pick.had === "own" ? "I have a bag right here" : "I have eaten it before"), ""]
      .concat(CRIT.map(function (k) { return k.label + ": " + fmt(scores[k.key]); })).concat(["Overall: " + fmt(overallOf(scores)), "", "Anything else you should know:", ""]);
    $("rate-mail").href = "mailto:" + ((window.CRUNCH_CONFIG || {}).submitEmail || "") + "?subject=" + encodeURIComponent("Crisp rating: " + label) + "&body=" + encodeURIComponent(lines.join("\n"));
    $("rate-after").hidden = false;
    $("rate-error").hidden = true;
    if (window.CRUNCH) window.CRUNCH.crack();
  });

  function renderMine() {
    $("mine").hidden = mine.length === 0;
    $("mine-list").innerHTML = mine.slice().reverse().map(function (m) {
      var c = byId[m.id];
      if (!c) return "";
      return '<li class="mine-item">' + packSVG(c) + "<div><b>" + esc(c.brand + " " + c.name) + "</b><span>" +
        (m.had === "own" ? "Bag in hand" : "Eaten before") + (m.bag ? ", added by you" : "") + '</span></div><span class="mine-score">' + fmt(overallOf(m.scores)) + "</span>" +
        '<button class="mine-remove" type="button" data-remove="' + esc(m.id) + '">Remove' + (m.bag ? " this bag" : " my rating") + "</button></li>";
    }).join("");
  }

  /* ---------- All bags: a searchable shelf of everything in the data ---------- */

  var shelf = { q: "", flavour: "all", reach: "all", tier: "all", sort: "overall" };
  var SHELF_SORTS = [["overall", "Best overall"], ["taste", "Best taste"], ["crunch", "Loudest crunch"], ["price", "Best price"], ["amount", "Fullest bag"], ["avail", "Easiest to get"], ["name", "Name, A to Z"], ["brand", "Brand, A to Z"]];
  function options(el, list, value) {
    el.innerHTML = list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === value ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("");
  }
  options($("shelf-flavour"), [["all", "Any flavour"]].concat(FLAVOURS.slice(1).map(function (f) { return [f.key, f.label]; })), "all");
  options($("shelf-reach"), [["all", "Anywhere"]].concat(REACH.slice(1).map(function (f) { return [f.key, f.label]; })), "all");
  options($("shelf-tier"), [["all", "Any tier"]].concat(TIERS.map(function (t) { return [t, "Tier " + t]; })), "all");
  options($("shelf-sort"), SHELF_SORTS, "overall");

  function renderShelf() {
    var words = shelf.q.toLowerCase().split(/\s+/).filter(Boolean);
    var list = crisps.filter(function (c) {
      var hay = (c.brand + " " + c.name + " " + c.country + " " + (c.where || "") + " " + FLAVOUR_NAME[c.flavour] + " " + c.cut).toLowerCase();
      return (shelf.flavour === "all" || c.flavour === shelf.flavour) && (shelf.reach === "all" || c.reach === shelf.reach) &&
        (shelf.tier === "all" || c.tier === shelf.tier) && words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    var k = shelf.sort;
    list.sort(k === "name" || k === "brand"
      ? function (a, b) { return a[k].localeCompare(b[k]) || a.name.localeCompare(b.name); }
      : function (a, b) { return a.pending - b.pending || b[k] - a[k] || b.overall - a.overall; });
    $("shelf").innerHTML = list.map(function (c) {
      var extra = k !== "overall" && k !== "name" && k !== "brand" ? CRIT.filter(function (x) { return x.key === k; })[0] : null;
      return '<li class="card">' +
        '<button class="card-pic" type="button" data-open="' + c.id + '" aria-label="Details for ' + esc(c.brand + " " + c.name) + '">' + packSVG(c) +
        '<span class="tier-badge" data-tier="' + c.tier + '">' + c.tier + "</span></button>" +
        '<div class="card-body"><span class="card-brand">' + esc(c.brand) + "</span>" +
        '<button class="card-name" type="button" data-open="' + c.id + '">' + esc(c.name) + "</button>" +
        (c.pending ? "" : '<div class="card-score"><strong>' + fmt(c.overall) + "</strong><span>overall" + (extra ? ", " + extra.label.toLowerCase() + " " + fmt(c[extra.key]) : "") + "</span></div>") +
        '<div class="card-tags">' + flavourTag(c) + reachTag(c) + panelTag(c) + yoursTag(c) + "</div>" +
        buyLink(c, true) + "</div></li>";
    }).join("");
    $("shelf-count").textContent = list.length === crisps.length ? "All " + crisps.length + " bags" : list.length + " of " + crisps.length + " bags";
    $("shelf-empty").hidden = list.length > 0;
  }
  $("shelf-tools").addEventListener("input", function () {
    shelf.q = $("shelf-q").value.trim(); shelf.flavour = $("shelf-flavour").value; shelf.reach = $("shelf-reach").value;
    shelf.tier = $("shelf-tier").value; shelf.sort = $("shelf-sort").value;
    renderShelf();
  });
  $("shelf-reset").addEventListener("click", function () {
    $("shelf-q").value = ""; $("shelf-flavour").value = $("shelf-reach").value = $("shelf-tier").value = "all";
    shelf.q = ""; shelf.flavour = shelf.reach = shelf.tier = "all";
    renderShelf(); $("shelf-q").focus();
  });

  (function () {
    var to = (window.CRUNCH_CONFIG || {}).submitEmail; if (!to) return;
    var body = ["Hi crunchrank,", "", "this bag belongs on the board:", "", "Brand:", "Name:", "Flavour (salt, paprika or mixed):", "Where you can buy it:", "",
      "My scores from 1 to 10", "Taste:", "Crunch:", "Price:", "Amount:", "Easy to get:", "", "A photo of the bag is welcome."].join("\n");
    $("submit-bag").href = "mailto:" + to + "?subject=" + encodeURIComponent("A bag for crunchrank") + "&body=" + encodeURIComponent(body);
  })();

  /* ---------- Clicks ---------- */

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open],[data-pick],[data-rate],[data-remove]");
    if (!t) return;
    var d = t.dataset;
    if (d.pick) { pick[d.pick] = d.value; renderRadios(); var again = form.querySelector('[data-pick="' + d.pick + '"][data-value="' + d.value + '"]'); if (again) again.focus({ preventScroll: true }); }
    else if (d.flavour) update(function () { state.flavour = d.flavour; });
    else if (d.reach) update(function () { state.reach = d.reach; });
    else if (d.sort) update(function () { state.sort = d.sort; });
    else if (d.open) openSheet(d.open);
    else if (d.rate) {
      $("sheet").close();
      $("rate-bag").value = d.rate; chooseBag(d.rate);
      $("rate").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
      setTimeout(function () { $("s-taste").focus({ preventScroll: true }); }, calm ? 0 : 700);
    }
    else if (d.remove) {
      mine = mine.filter(function (m) { return m.id !== d.remove; });
      saveMine();
      build(); update(function () {});
      fillBagSelect(""); chooseBag(""); renderMine();
      $("rate-after").hidden = true;
    }
  });
  $("sheet-close").addEventListener("click", function () { $("sheet").close(); });
  $("sheet").addEventListener("click", function (e) { if (e.target === e.currentTarget) e.currentTarget.close(); });

  /* ---------- Things that arrive as you scroll ---------- */

  var seen = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); seen.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }) : null;
  function watch() {
    [].forEach.call(document.querySelectorAll(".reveal:not(.in), .rows:not(.in)"), function (el) {
      if (seen) seen.observe(el); else el.classList.add("in");
    });
  }

  // the nav shows where you are
  var links = [].slice.call(document.querySelectorAll('.nav-links a'));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links.filter(function (l) { return l.getAttribute("href") === "#" + en.target.id; })[0];
        if (!a) return;
        if (en.isIntersecting) { links.forEach(function (l) { l.removeAttribute("aria-current"); }); a.setAttribute("aria-current", "true"); }
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    [].forEach.call(document.querySelectorAll("main .section"), function (s) { spy.observe(s); });
  }

  var onScroll = function () { document.documentElement.classList.toggle("scrolled", window.scrollY > 60); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Sound and the drop (only once the 3D scene is running) ---------- */

  function soundLabel() {
    var b = $("sound-toggle"), st = window.CRUNCH.soundState();
    b.hidden = false; b.textContent = st === "on" ? "Sound on" : st === "off" ? "Sound off" : (window.matchMedia("(pointer: coarse)").matches ? "Tap for sound" : "Click for sound"); b.setAttribute("aria-pressed", st !== "off");
  }
  function wire() {
    soundLabel();
    document.addEventListener("crunch-sound", soundLabel);
    $("sound-toggle").addEventListener("click", function () {
      if (window.CRUNCH.soundState() !== "blocked") window.CRUNCH.toggleSound();     // when blocked, the click itself is what starts the sound
      soundLabel(); setTimeout(soundLabel, 150);
      if (window.CRUNCH.soundOn()) window.CRUNCH.crack();
    });
    if ($("drop-again")) $("drop-again").addEventListener("click", function () { window.CRUNCH.drop(); });
  }
  if (window.CRUNCH) wire(); else document.addEventListener("crunch-ready", wire, { once: true });

  if (window.matchMedia("(pointer: coarse)").matches) { var cue = document.querySelector(".hero-cue span"); if (cue) cue.textContent = "Tap a crisp to crack it, scroll to dig in"; }
  fillBagSelect(""); renderRadios(); liveScores(); renderAll(); renderMine(); watch();

  /* Published tasting results. If the request fails the bags simply stay "in progress". */
  (function () {
    var url = (window.CRUNCH_CONFIG || {}).panelUrl; if (!url || !window.fetch) return;
    fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.bags || !Object.keys(d.bags).length) return;
      panel = d.bags; build(); renderAll();
    }).catch(function () { /* offline or blocked */ });
  })();
})();
