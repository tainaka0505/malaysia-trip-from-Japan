/* 日程（旅雑誌ふう：表紙 → 飛行機 → 1日のページ） */
App.register({
  id: "plan", title: "日程", icon: "calendar", order: 10, nav: "main",
  render(el, { h, go, fmt, icon, param }) {
    const trip = App.data.trip;
    const photos = App.data.spotPhotos || {};
    const today = App.todayISO();
    const dayIdx = trip.days.findIndex((d) => d.date === today);
    const startMs = new Date(trip.start + "T00:00:00").getTime();
    const todayMs = new Date(today + "T00:00:00").getTime();
    const until = Math.round((startMs - todayMs) / 86400000);
    const nDays = trip.days.length;
    const img = (id) => (photos[id] ? photos[id].f : null);
    const pic = (id, cls) => (img(id) ? h("img", { class: cls, src: img(id), alt: "", loading: "lazy" }) : null);

    // 地域ごとの色バッジ
    const AREAS = [["ペナン", "pg", "ペナン"], ["タイピン", "pr", "ペラ"], ["イポー", "pr", "ペラ"], ["KL", "kl", "KL"], ["クアラルンプール", "kl", "KL"], ["上海", "sh", "上海"]];
    const areaKey = (txt) => { for (const [k, c, l] of AREAS) if (txt.indexOf(k) >= 0) return { c, l }; return { c: "pg", l: txt.slice(0, 3) }; };
    const badge = (c, l) => h("span", { class: "z-badge " + c + (l.length >= 3 ? " v" : "") }, l);
    const FL = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor"><circle cx="50" cy="24" r="22"/><circle cx="76" cy="44" r="22"/><circle cx="66" cy="74" r="22"/><circle cx="34" cy="74" r="22"/><circle cx="24" cy="44" r="22"/><circle cx="50" cy="52" r="24"/></g></svg>';
    const flower = (n, color) => h("span", { class: "z-flower", style: color ? { color } : null, html: FL + "<span>" + n + "</span>" });

    /* ----- 表紙 ----- */
    const status = dayIdx >= 0 ? "旅行" + (dayIdx + 1) + "日目！" : until > 0 ? "出発まであと" + until + "日" : "旅行は終了しました";
    const nCity = trip.route.length;
    el.append(
      h("section", { class: "zc" },
        pic("chewjetty", "zc-ph1"),
        h("h1", { class: "zc-vt" },
          h("span", { class: "tcy" }, String(nDays)), "日で", h("em", null, h("span", { class: "tcy" }, String(nCity)), "都市"), h("br"),
          "ぜんぶ回る", h("br"), "マレーシア", h("span", { class: "big" }, "旅")),
        h("div", { class: "zc-bub" }, ["全", "部", "の", "せ"].map((c) => h("span", null, c))),
        h("div", { class: "zc-badges" }, badge("pg", "ペナン"), badge("pr", "ペラ"), badge("kl", "KL"), badge("sh", "上海")),
        pic("habitat", "zc-ph2"), pic("batucaves", "zc-ph3"), h("div", { class: "zc-tape" }),
        h("div", { class: "z-hand zc-hand" }, "ジップラインも", h("br"), "夜の森も！")
      ),
      h("div", { class: "zc-lead" },
        h("b", null, fmt.date(trip.start) + " → " + fmt.date(trip.end) + " ・ " + status),
        h("div", { class: "z-meter" },
          h("span", null, "都市", h("b", null, String(nCity))),
          h("span", null, "日数", h("b", null, String(nDays))),
          h("span", null, "フライト", h("b", null, String(trip.flights.reduce((n, f) => n + String(f.no || "").split("/").length, 0))), "本")),
        h("p", null, trip.route.join(" → ") + "。朝は世界遺産の街、昼は海、夜は山の上の森。マングローブの漁村、洞窟探検、川エビ、ホタル、ツインタワー、帰りに上海までねじ込む欲ばりプラン。")
      )
    );

    // 飛行機（チケットふう）
    el.append(
      h("section", { class: "block" },
        h("h2", { class: "sec" }, "飛行機"),
        h("div", { class: "zt" },
          trip.flights.map((f) =>
            h("article", { class: "zt-card" },
              h("div", { class: "zt-top" },
                h("span", { class: "zt-dir" }, f.dir + "　" + fmt.date(f.date) + (f.no ? "　" + f.no : "")),
                h("span", { class: "zt-ok" + (f.status === "booked" ? "" : " no") }, f.status === "booked" ? "予約済み" : "未予約")),
              h("div", { class: "zt-route" }, h("span", null, f.from), icon("plane"), h("span", null, f.to)),
              h("div", { class: "small muted" }, f.airline),
              h("details", null, h("summary", null, "料金とメモ ▾"), h("p", null, f.price), f.note ? h("p", null, f.note) : null)
            )
          )
        )
      )
    );

    /* ----- 1日のページ ----- */
    let sel = param && param.date ? trip.days.findIndex((d) => d.date === param.date) : dayIdx >= 0 ? dayIdx : 0;
    if (sel < 0) sel = 0;
    const strip = h("div", { class: "daystrip", role: "tablist" });
    const body = h("div", { class: "day-body" });
    const KIND = { move: "MOVE", see: "SEE", eat: "EAT", stay: "STAY", fly: "FLY", note: "MEMO" };
    const EN = { pg: "PENANG", pr: "PERAK", ch: "CAMERON", kl: "KUALA LUMPUR", sh: "SHANGHAI" };
    const DOW = ["Sun.", "Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat."];

    function title(t) {
      // 最後の「→」か「、」のあとを色つき・波線にする
      const m = t.match(/^(.*(?:→|、)\s*)([^→、]+)$/);
      return m ? [m[1], h("br"), h("span", { class: "z-wavy" }, m[2])] : [h("span", { class: "z-wavy" }, t)];
    }
    function handNote(d) {
      const n = d.items.length, mv = d.items.filter((it) => it.type === "move" || it.type === "fly").length;
      if (n >= 12) return ["朝から晩まで", "フル回転！"];
      if (d.items.some((it) => it.type === "fly")) return ["飛行機の日！", "時間に注意"];
      if (mv >= 4) return ["今日は", "移動がんばる！"];
      return ["今日も", "詰め込むぞ！"];
    }
    function drawDay() {
      strip.replaceChildren(
        ...trip.days.map((d, i) => {
          const dt = new Date(d.date + "T00:00:00");
          return h("button", {
              class: "daypill" + (i === sel ? " on" : "") + (d.date === today ? " today" : ""),
              role: "tab", "aria-selected": i === sel ? "true" : "false",
              onclick: () => { sel = i; drawDay(); },
            },
            h("small", null, "Day " + (i + 1)),
            h("strong", null, dt.getMonth() + 1 + "/" + dt.getDate()),
            h("small", null, "日月火水木金土"[dt.getDay()]));
        })
      );
      const d = trip.days[sel];
      const dt = new Date(d.date + "T00:00:00");
      const ak = areaKey(d.area);
      const heroSpot = (d.items.find((it) => it.spot && img(it.spot)) || {}).spot;
      const nMove = d.items.filter((it) => it.type === "move" || it.type === "fly").length;
      const times = d.items.map((it) => it.time).filter(Boolean);
      const hn = handNote(d);
      body.replaceChildren(
        h("article", { class: "zd" },
          h("div", { class: "zd-hero" },
            d.photo ? h("img", { src: d.photo, alt: d.photoNote || "", referrerpolicy: "no-referrer" }) : heroSpot ? h("img", { src: img(heroSpot), alt: "" }) : null,
            d.photoNote ? h("span", { class: "zd-cap" }, d.photoNote) : null,
            h("div", { class: "z-torn" }, h("small", null, "TRAVEL DIARY"), h("b", null, (EN[ak.c] || "MALAYSIA") + " DAY " + (sel + 1))),
            flower(String(sel + 1).padStart(2, "0"))
          ),
          h("div", { class: "zd-head" },
            h("div", { class: "z-hand zd-hand" }, hn[0], h("br"), hn[1]),
            h("div", { class: "zd-date" }, badge(ak.c, ak.l), h("b", null, dt.getMonth() + 1 + "." + dt.getDate() + " " + DOW[dt.getDay()])),
            h("h2", null, ...title(d.title)),
            h("div", { class: "zd-area" }, d.area),
            h("div", { class: "z-meter" },
              h("span", null, "予定", h("b", null, String(d.items.length)), "コ"),
              h("span", null, "移動", h("b", null, String(nMove)), "回"),
              times.length ? h("span", null, "最後", h("b", null, times[times.length - 1])) : null),
            d.stay ? (() => { const ht = (App.data.hotels || []).find((x) => x.booked && x.booked.date === d.date);
              return ht ? h("button", { class: "zd-stay", onclick: () => go("hotels", { hotel: ht.id }) }, h("i", null, "今夜の宿"), h("span", null, d.stay), h("u", null, "詳しく ›"))
                : h("span", { class: "zd-stay" }, h("i", null, "今夜の宿"), h("span", null, d.stay)); })() : null
          ),
          h("ol", { class: "zd-tl" },
            d.items.map((it) => {
              const link = it.spot ? () => go("spots", { spot: it.spot }) : it.train ? () => go("transit", { train: it.train }) : it.tr ? () => go("transit", { tab: "other", tr: it.tr }) : null;
              return h("li", { class: "zd-ev " + it.type },
                h("span", { class: "zd-t" }, it.time || "—"),
                h("div", { class: "zd-c" },
                  h("span", { class: "zd-k" }, KIND[it.type] || "MEMO"),
                  h("p", null, it.text),
                  link ? h("button", { class: "linkbtn", onclick: link }, it.spot ? "スポット情報" : "時刻表", icon("ext")) : null));
            })
          ),
          d.notes ? h("div", { class: "zd-memo" }, h("b", null, "ここがポイント！"), h("p", null, d.notes)) : null
        )
      );
      const on = strip.children[sel];
      if (on) requestAnimationFrame(() => (strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2));
    }
    el.append(h("section", { class: "block" }, h("h2", { class: "sec" }, "毎日の予定"), strip, body));
    drawDay();
  },
});
