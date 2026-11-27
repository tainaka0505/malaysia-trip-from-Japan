/* スポット（旅行雑誌ふうの紹介ページ）
   データは data/spots.js、写真は img/spots/<id>.jpg（クレジットは data/spot_photos.js に build で自動生成） */
App.register({
  id: "spots", title: "スポット", short: "スポット", icon: "star", order: 25, nav: "main", wide: true, desc: "体験・絶景・食べ歩きの特集",
  render(el, { h, sheet, icon, param, go }) {
    const D = App.data, spots = D.spots, areas = D.areas, tags = D.foodTags, cats = D.spotCats;
    const photos = D.spotPhotos || {};
    const catName = Object.fromEntries(cats.map((c) => [c.id, c.name]));
    const areaOf = (id) => areas.find((a) => a.id === id) || {};
    const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
    let area = ls("mt:spots-area") || "all";
    let cat = ls("mt:spots-cat") || "all";
    if (area !== "all" && !areas.some((a) => a.id === area)) area = "all";

    // アプリの地図に入っている範囲（ここに入るスポットは「アプリの地図で見る」が出る）
    const MAPBOX = [["kl", 101.655, 3.07, 101.745, 3.185], ["kl", 101.672, 3.222, 101.692, 3.247], ["pg", 100.245, 5.385, 100.372, 5.485], ["pg", 100.222, 5.335, 100.245, 5.362], ["ip", 101.06, 4.558, 101.125, 4.652]];
    const mapRegion = (s) => { if (!s.ll) return null; const [la, lo] = s.ll; const b = MAPBOX.find(([, x0, y0, x1, y1]) => lo >= x0 && lo <= x1 && la >= y0 && la <= y1); return b ? b[0] : null; };

    const tagChips = (t) => (t || "").split(" ").filter(Boolean).map((k) => h("span", { class: "tag t-" + k }, tags[k] || k));
    const catTags = (s, n) => (s.cat || []).slice(0, n || 9).map((c) => h("span", { class: "mz-cat c-" + c }, catName[c] || c));

    function photo(s, cls, eager) {
      const p = photos[s.id];
      if (!p) return h("div", { class: "mz-ph noimg " + (cls || "") }, h("span", null, areaOf(s.area).kicker || ""), h("b", null, s.en));
      return h("div", { class: "mz-ph " + (cls || "") }, h("img", { src: p.f, alt: s.name, loading: eager ? "eager" : "lazy", decoding: "async" }));
    }

    function detail(s) {
      const a = areaOf(s.area), p = photos[s.id], reg = mapRegion(s);
      const rows = [["滞在の目安", s.stay], ["営業時間", s.hours], ["料金", s.price], ["行き方", s.access]].filter((r) => r[1]);
      const usedOn = D.trip.days.filter((d) => d.items.some((i) => i.spot === s.id));
      let close;
      const body = h("div", { class: "detail mz-detail" },
        h("figure", { class: "mz-fig" }, photo(s, "wide", true), p ? h("figcaption", null, "写真：" + p.c) : null),
        h("div", { class: "mz-kicker" }, (a.kicker || "") + "　/　" + s.en),
        s.lead ? h("p", { class: "mz-lead" }, s.lead) : null,
        h("div", { class: "mz-cats" }, catTags(s)),
        s.jp ? h("aside", { class: "mz-jp" }, h("strong", null, "ここが日本と違う"), h("p", null, s.jp)) : null,
        h("p", { class: "mz-body" }, s.desc),
        rows.length ? h("dl", { class: "kv" }, rows.map(([k, v]) => [h("dt", null, k), h("dd", null, v)])) : null,
        s.tips && s.tips.length ? [h("h3", null, "コツ"), h("ul", { class: "tips" }, s.tips.map((t) => h("li", null, t)))] : null,
        s.foods && s.foods.length
          ? [h("h3", null, "食べたいもの"), h("ul", { class: "foods" }, s.foods.map(([n, d, t]) => h("li", null, h("div", { class: "row between" }, h("strong", null, n), h("span", { class: "tags" }, tagChips(t))), d ? h("small", null, d) : null)))]
          : null,
        usedOn.length ? h("div", { class: "chips" }, usedOn.map((d) => h("button", { class: "chip", onclick: () => { close(); go("plan", { date: d.date }); } }, icon("calendar"), App.fmt.date(d.date) + "の予定"))) : null,
        h("div", { class: "mz-actions" },
          reg ? h("button", { class: "btn primary", onclick: () => { close(); go("map", { region: reg, to: { la: s.ll[0], lo: s.ll[1], name: s.name } }); } }, icon("map"), "アプリの地図で行き方") : null,
          h("a", { class: "btn", href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.q || s.en), target: "_blank", rel: "noopener" }, icon("ext"), "Googleマップ")
        ),
        h("p", { class: "muted small" }, "営業時間・料金は調べた時点の目安です。行く前に公式サイトなどで確認してください。")
      );
      close = sheet(s.name, body);
    }

    // ---- 旅程での登場順（日付・時刻）。地図の番号とルートに使う ----
    const ORDER = {};
    D.trip.days.forEach((d, di) => d.items.forEach((it, ii) => { if (it.spot && !(it.spot in ORDER)) ORDER[it.spot] = { k: di * 100 + ii, date: d.date }; }));
    const FL = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor"><circle cx="50" cy="24" r="22"/><circle cx="76" cy="44" r="22"/><circle cx="66" cy="74" r="22"/><circle cx="34" cy="74" r="22"/><circle cx="24" cy="44" r="22"/><circle cx="50" cy="52" r="24"/></g></svg>';
    const AREA_COLOR = { penang: "#E8655A", perak: "#B5A642", melaka: "#E89A1E", kl: "#8E6BB0", selangor: "#5FA36A", shanghai: "#4A8FBF" };
    const short = (t) => (t || "").replace(/（.*?）|\(.*?\)/g, "").trim();
    const cut = (t, n) => { t = (t || "").split(/。|（/)[0]; return t.length > n ? t.slice(0, n) + "…" : t; };
    const md = (iso) => { const d = new Date(iso + "T00:00:00"); return d.getMonth() + 1 + "/" + d.getDate(); };

    // 情報の行（時間・料金・予定）
    const infoRow = (s, n) => h("div", { class: "zs-info" },
      s.stay ? h("span", null, h("i", { class: "k-t" }, "時間"), cut(s.stay, n || 14)) : null,
      s.price ? h("span", null, h("i", { class: "k-p" }, "料金"), cut(s.price, n || 14)) : null,
      ORDER[s.id] ? h("span", { class: "on" }, h("i", { class: "k-d" }, "予定"), md(ORDER[s.id].date) + "に行く") : null);

    // 写真の切り抜き方（順番に変えて、誌面っぽくばらけさせる）
    const SHAPES = ["blob", "tilt", "circle", "wave"];
    const ARROW = '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M4 34 C 14 10, 34 4, 52 10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M44 4 L53 10 L45 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    // 大きい記事（写真と文章を左右にずらして置く。枠なし）
    const feature = (s, no, col, k) =>
      h("article", { class: "zf zf-" + SHAPES[k % SHAPES.length] + (k % 2 ? " alt" : ""), tabindex: "0", role: "button", onclick: () => detail(s), onkeydown: (e) => { if (e.key === "Enter") detail(s); } },
        h("div", { class: "zf-ph" }, photo(s),
          h("span", { class: "z-flower", style: { color: col }, html: FL + "<span>" + String(no).padStart(2, "0") + "</span>" }),
          s.pick ? h("span", { class: "zs-must" }, "必見！") : null,
          k % SHAPES.length === 1 ? h("i", { class: "zf-tape" }) : null),
        h("div", { class: "zf-t" },
          h("div", { class: "zf-tags" }, (s.cat || []).slice(0, 3).map((c) => "#" + (catName[c] || c)).join(" ")),
          h("h3", null, s.name),
          s.lead ? h("p", { class: "zf-lead" }, s.lead) : null,
          h("p", { class: "zf-info" },
            s.stay ? [h("b", null, "時間"), cut(s.stay, 16), h("br")] : null,
            s.price ? [h("b", null, "料金"), cut(s.price, 16), h("br")] : null,
            ORDER[s.id] ? h("span", { class: "zf-day" }, md(ORDER[s.id].date) + " に行く！") : null)),
        s.jp ? h("div", { class: "zf-note" }, h("span", { class: "zf-arrow", html: ARROW }), h("b", null, "日本と違う！"), h("span", null, s.jp)) : null);
    // 小さいの（丸い写真をちらす）
    const item = (s, no, col, k) =>
      h("button", { class: "zm", style: { "--r": ((k % 3) - 1) * 3 + "deg" }, onclick: () => detail(s) },
        h("div", { class: "zm-ph" }, photo(s, "sq"), h("span", { class: "zs-no", style: { background: col } }, no)),
        h("strong", null, short(s.name)),
        h("span", null, cut(s.lead || s.desc, 22)));

    // 番号つきのルート地図（実際の位置関係を保ちつつ、点が重ならないように間隔をならした絵地図）
    function routeMap(list, col) {
      const pts = list.filter((x) => x.s.ll);
      if (pts.length < 2) return null;
      const W = 340, H = 250, P = 34, n = pts.length;
      const norm = (vals) => { const lo = Math.min(...vals), hi = Math.max(...vals); return vals.map((v) => (hi > lo ? (v - lo) / (hi - lo) : 0.5)); };
      const rank = (vals) => { const idx = vals.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]); const r = new Array(vals.length); idx.forEach(([, i], k) => (r[i] = vals.length > 1 ? k / (vals.length - 1) : 0.5)); return r; };
      const lon = pts.map((x) => x.s.ll[1]), lat = pts.map((x) => -x.s.ll[0]);
      const gx = norm(lon), gy = norm(lat), rx = rank(lon), ry = rank(lat);
      pts.forEach((x, i) => { x.p = [P + (0.65 * rx[i] + 0.35 * gx[i]) * (W - 2 * P), P + 6 + (0.65 * ry[i] + 0.35 * gy[i]) * (H - 2 * P - 12)]; });
      // 重なりをほどく
      for (let it = 0; it < 60; it++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = pts[i].p, b = pts[j].p, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.1;
        if (d < 34) { const m = (34 - d) / 2, ux = dx / d, uy = dy / d; a[0] -= ux * m; a[1] -= uy * m; b[0] += ux * m; b[1] += uy * m; }
      }
      pts.forEach((x) => { x.p[0] = Math.max(16, Math.min(W - 16, x.p[0])); x.p[1] = Math.max(22, Math.min(H - 16, x.p[1])); });
      const route = pts.filter((x) => ORDER[x.s.id]).sort((a, b) => ORDER[a.s.id].k - ORDER[b.s.id].k);
      const f = (v) => v.toFixed(1);
      let svg = '<svg viewBox="0 0 ' + W + " " + H + '" class="zs-map-svg" aria-hidden="true">';
      svg += '<defs><pattern id="zdots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="rgba(58,51,48,.13)"/></pattern></defs>';
      // エリアのかたまり（点を太い線でつないだ、ふんわりした陸っぽい形）
      const hull = (() => { const q = pts.map((x) => x.p).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (q.length < 3) return q; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const p of q) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of q.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); })();
      svg += '<polygon points="' + hull.map((p) => f(p[0]) + "," + f(p[1])).join(" ") + '" fill="#fff" fill-opacity=".85" stroke="#fff" stroke-opacity=".85" stroke-width="54" stroke-linejoin="round"/>';
      if (route.length > 1) {
        svg += '<polyline points="' + route.map((x) => f(x.p[0]) + "," + f(x.p[1])).join(" ") + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" stroke-linejoin="round"/>';
        const [sx, sy] = route[0].p;
        svg += '<text x="' + f(sx) + '" y="' + f(sy - 16) + '" text-anchor="middle" class="zs-sg">Start!</text>';
      }
      // 名前のラベル（ほかと重なるときは出さない）
      const boxes = pts.map((x) => [x.p[0] - 13, x.p[1] - 13, x.p[0] + 13, x.p[1] + 13]);
      const hit = (b) => boxes.some((c) => !(b[2] < c[0] || b[0] > c[2] || b[3] < c[1] || b[1] > c[3]));
      pts.forEach((x) => {
        const [px, py] = x.p, inR = !!ORDER[x.s.id];
        svg += '<g class="zs-pin" data-id="' + x.s.id + '"><circle cx="' + f(px) + '" cy="' + f(py) + '" r="12" fill="' + (inR ? col : "#fff") + '" stroke="' + col + '" stroke-width="2.5"/>';
        svg += '<text x="' + f(px) + '" y="' + f(py + 4.5) + '" text-anchor="middle" class="zs-pn" fill="' + (inR ? "#fff" : col) + '">' + x.no + "</text></g>";
      });
      pts.forEach((x) => {
        const [px, py] = x.p, label = short(x.s.name).slice(0, 8), wpx = label.length * 11.5 + 4;
        for (const [ax, anc] of [[px + 16, "start"], [px - 16, "end"]]) {
          const b = anc === "start" ? [ax, py - 8, ax + wpx, py + 6] : [ax - wpx, py - 8, ax, py + 6];
          if (b[0] < 4 || b[2] > W - 4 || hit(b)) continue;
          boxes.push(b);
          svg += '<text x="' + f(ax) + '" y="' + f(py + 4) + '" text-anchor="' + anc + '" class="zs-pl" data-id="' + x.s.id + '">' + label + "</text>";
          break;
        }
      });
      svg += "</svg>";
      const box = h("div", { class: "zs-map", html: svg });
      box.addEventListener("click", (e) => { const g = e.target.closest(".zs-pin,.zs-pl"); if (g) { const s = spots.find((y) => y.id === g.dataset.id); if (s) detail(s); } });
      box.append(h("p", { class: "zs-idx" }, list.map((x) => h("button", { class: ORDER[x.s.id] ? "in" : "", onclick: () => detail(x.s) }, h("b", null, x.no), short(x.s.name)))));
      box.append(h("div", { class: "zs-map-leg" }, h("span", null, h("i", { style: { background: col } }), "旅程で行く"), h("span", null, h("i", { class: "o", style: { borderColor: col } }), "行けたら"), h("span", { class: "muted" }, "位置はだいたい。番号を押すと詳しく")));
      return box;
    }

    const filt = h("div", { class: "mz-filters" });
    const list = h("div", { class: "mz-list" });
    function draw() {
      const chip = (on, label, fn) => h("button", { class: "chip" + (on ? " on" : ""), "aria-pressed": on ? "true" : "false", onclick: fn }, label);
      filt.replaceChildren(
        h("div", { class: "chips scroll" }, [{ id: "all", name: "全エリア" }].concat(areas).map((a) => chip(area === a.id, a.name, () => { area = a.id; ls("mt:spots-area", area); draw(); }))),
        h("div", { class: "chips scroll" }, [{ id: "all", name: "すべて" }].concat(cats).map((c) => chip(cat === c.id, c.name + (c.id === "all" ? "" : "（" + spots.filter((s) => (s.cat || []).includes(c.id)).length + "）"), () => { cat = c.id; ls("mt:spots-cat", cat); draw(); })))
      );
      const shown = spots.filter((s) => (area === "all" || s.area === area) && (cat === "all" || (s.cat || []).includes(cat)));
      if (!shown.length) { list.replaceChildren(h("p", { class: "empty" }, "この条件のスポットはありません")); return; }
      list.replaceChildren(
        ...areas.filter((a) => shown.some((s) => s.area === a.id)).map((a, i) => {
          const col = AREA_COLOR[a.id] || "#E8655A";
          // 番号の順番：旅程で行く順 → 必見 → そのほか
          const rank = (x) => (ORDER[x.id] ? ORDER[x.id].k : 1e6 + (x.pick ? 0 : 1e5));
          const ss = shown.filter((s) => s.area === a.id).sort((x, y) => rank(x) - rank(y));
          const list2 = ss.map((s, j) => ({ s, no: j + 1 }));
          const big = list2.filter((x) => x.s.pick || ORDER[x.s.id]);
          const small = list2.filter((x) => !big.includes(x));
          const cover = ss.find((s) => s.pick && photos[s.id]) || ss.find((s) => photos[s.id]);
          const nIn = ss.filter((s) => ORDER[s.id]).length;
          return h("section", { class: "zs-sec", style: "--ac:" + col },
            h("header", { class: "zs-open" },
              cover ? photo(cover, "", i === 0) : null,
              h("div", { class: "z-torn" }, h("small", null, "SPOT GUIDE " + String(areas.indexOf(a) + 1).padStart(2, "0")), h("b", null, a.kicker || "")),
              h("h2", { class: "zs-big-title" }, a.name.replace(/（.*?）/, "")),
              h("span", { class: "z-flower", style: { color: col }, html: FL + "<span>" + ss.length + "</span>" })),
            h("p", { class: "zs-hlead" }, a.lead || "", h("br"), h("small", null, "旅程で行くのは " + nIn + " か所、ほかは時間があれば")),
            routeMap(list2, col),
            big.length ? h("div", { class: "zfs" }, big.map((x, k) => feature(x.s, x.no, col, k))) : null,
            small.length ? [h("div", { class: "zs-sub" }, h("span", { class: "z-hand" }, "時間があれば、ここも！")), h("div", { class: "zms" }, small.map((x, k) => item(x.s, x.no, col, k)))] : null
          );
        })
      );
    }

    const nExp = spots.filter((s) => (s.cat || []).includes("exp")).length;
    const nRare = spots.filter((s) => (s.cat || []).includes("rare")).length;
    const coverSpot = spots.find((s) => s.id === "habitat" && photos[s.id]) || spots.find((s) => s.pick && photos[s.id]) || spots.find((s) => photos[s.id]);
    el.append(
      h("header", { class: "zs-head" },
        h("div", { class: "z-torn", style: { transform: "rotate(-3deg)" } }, h("small", null, "SPOT GUIDE"), h("b", null, "MALAYSIA 2027")),
        h("h2", null, "ここは外せない！", h("br"), h("span", { class: "z-dots" }, h("span", null, "全"), h("span", null, "部")), "まわる見どころ"),
        h("div", { class: "z-meter" },
          h("span", null, "スポット", h("b", null, String(spots.length))),
          h("span", null, "体験", h("b", null, String(nExp))),
          h("span", null, "日本では珍しい", h("b", null, String(nRare))))
      ),
      coverSpot ? h("figure", { class: "zs-ph", style: { cursor: "pointer" }, onclick: () => detail(coverSpot) },
        photo(coverSpot, "", true),
        h("span", { class: "z-flower", html: FL + "<span>01</span>" }),
        h("span", { class: "z-hand" }, "いち押し！"),
        h("figcaption", null, h("strong", null, coverSpot.name), coverSpot.lead ? h("div", { class: "small muted" }, coverSpot.lead) : null)) : null,
      D.spotNote ? h("div", { class: "note" }, icon("info"), h("span", null, D.spotNote)) : null,
      filt, list,
      h("p", { class: "muted small mz-credit" }, "写真：Wikimedia Commons（各写真の撮影者とライセンスは詳細ページに記載）")
    );
    draw();
    if (param && param.spot) {
      const s = spots.find((x) => x.id === param.spot);
      if (s) detail(s);
    }
  },
});
