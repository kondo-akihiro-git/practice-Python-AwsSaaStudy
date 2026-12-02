/* 画面（ビュー）: HTML文字列を返す純粋なレンダラ。状態は App 経由で参照する */
const Views = (() => {
  const { esc, md, list, fmtPct, fmtDate } = Util;
  const A = () => App;
  const DOMAIN_NAMES = () => Object.fromEntries(A().D.exam_guide.domains.map((d) => [d.id, d]));
  const STATUS_TAG = (st) => `<span class="tag st-${st}">${Stats.STATUS_ICON[st]} ${Stats.STATUS_LABEL[st]}</span>`;
  const DIFF = { beginner: "初級", intermediate: "中級", advanced: "上級" };
  const DIFF_TAG = (d) => `<span class="tag d-${d}">${DIFF[d] || d}</span>`;
  const TYPE = { single: "単一選択", multiple: "複数選択" };
  const REVIEW = { draft: "下書き", researched: "調査済み", reviewed: "レビュー済み", verified: "検証済み", needs_revision: "要修正" };
  const reviewTag = (it) => `<span class="tag" title="コンテンツの確認状態">${REVIEW[it.review_status] || it.review_status}${it.last_verified ? "（確認日 " + esc(it.last_verified) + "）" : ""}</span>`;
  const sec = (title, html) => (html && String(html).trim() ? `<h2>${esc(title)}</h2>${html}` : "");
  const chips = (ids) => (ids && ids.length ? ids.map((id) => `<a class="tag" href="${Util.routeOf(id)}"${id.startsWith("trm-") ? ` data-term="${id}"` : ""}>${esc(A().nameOf(id))}</a>`).join("") : "");
  const bm = (id, kind) => `<button class="btn secondary" data-action="bookmark" data-id="${esc(id)}" data-kind="${kind}">${A().isBookmarked(id) ? "★ ブックマーク済み" : "☆ ブックマーク"}</button>`;
  const sources = (it) => {
    if (!it.sources || !it.sources.length) return `<p class="muted small">出典: 未登録</p>`;
    return `<h2>出典</h2><ul class="small">${it.sources.map((s) => `<li>${esc(s.title)}（${esc(s.type)}）<br><span class="muted">${esc(s.url)}</span>${s.note ? `<br>${esc(s.note)}` : ""}</li>`).join("")}</ul><p class="muted small">出典URLは参考情報です。外部サイトを開かなくても学習できる内容にしてあります。${reviewTag(it)}</p>`;
  };
  const bar = (p) => `<div class="bar" role="img" aria-label="${p ?? 0}%"><span style="width:${p ?? 0}%"></span></div>`;
  const rateRow = (label, e, extra = "") => {
    const r = Stats.rate(e);
    return `<tr><td>${label}${extra}</td><td>${e ? e.n : 0}</td><td>${e ? e.c : 0}</td><td style="min-width:160px">${fmtPct(r)}${bar(r)}</td></tr>`;
  };

  // ---------- ダッシュボード ----------
  const dashboard = () => {
    const a = A();
    const s = Stats.summarize(a.attempts, a.D.questions);
    const lessons = a.D.lessons;
    const st = { unread: 0, learning: 0, done: 0, review: 0 };
    for (const l of lessons) st[a.lessonState(l).status] += 1;
    const doms = DOMAIN_NAMES();
    const reviewN = Stats.reviewTargets(a.attempts, a.D.questions).length;
    const weakCats = Stats.weakList(s.byCategory).slice(0, 5);
    const weakSvc = Stats.weakList(s.byService).slice(0, 5);
    const lastRec = [...a.lessonRecs].filter((r) => r.lastOpened).sort((x, y) => y.lastOpened - x.lastOpened)[0];
    const lastLesson = lastRec && a.byId[lastRec.id];
    const nextLesson = lessons.find((l) => a.lessonState(l).status === "unread");
    let rec;
    if (reviewN > 0) rec = `<b>復習をしましょう</b>：間違えた問題・苦手な問題が ${reviewN} 問あります。<br><a class="btn" href="#/weak">苦手分野の復習へ</a>`;
    else if (nextLesson) rec = `<b>次の教材：</b>「${esc(nextLesson.title)}」<br><a class="btn" href="${Util.routeOf(nextLesson.id)}">学習する</a>`;
    else rec = `<b>問題演習で実力を確認しましょう。</b><br><a class="btn" href="#/practice">問題演習へ</a><a class="btn secondary" href="#/exam">模擬試験へ</a>`;
    const domRows = a.D.exam_guide.domains.map((d) => rateRow(`分野${d.id}：${esc(d.name_ja)}`, s.byDomain[d.id], ` <span class="muted small">(配点 ${d.weight}%)</span>`)).join("");
    return `<div class="hero"><h1>AWS SAA-C03 学習ダッシュボード</h1><p>読む → 理解する → 解く → 間違いを理解する → 復習する → 模擬試験。ここですべて完結します。</p></div>
    <div class="grid">
      <div class="card"><div class="stat">${st.done}<span class="small"> / ${lessons.length}</span></div><div class="stat-label">学習済み教材</div>${bar(Util.pct(st.done, lessons.length))}</div>
      <div class="card"><div class="stat">${st.unread}</div><div class="stat-label">未学習の教材（学習中 ${st.learning} ／ 復習が必要 ${st.review}）</div></div>
      <div class="card"><div class="stat">${s.total}</div><div class="stat-label">問題の回答数（${s.uniqueAnswered} / ${a.D.questions.length} 問に挑戦済み）</div></div>
      <div class="card"><div class="stat">${fmtPct(Util.pct(s.correct, s.total))}</div><div class="stat-label">全体の正答率（直近${s.recent.n}回: ${fmtPct(Util.pct(s.recent.c, s.recent.n))}）</div></div>
    </div>
    <div class="card callout"><h3 style="margin-top:0">今日のおすすめ</h3><p>${rec}</p>${lastLesson ? `<p class="small muted">最後に学習した教材：<a href="${Util.routeOf(lastLesson.id)}">${esc(lastLesson.title)}</a>（${fmtDate(lastRec.lastOpened)}）</p>` : ""}</div>
    <h2>分野別の正答率</h2><div class="table-wrap"><table><thead><tr><th>試験分野</th><th>回答数</th><th>正解数</th><th>正答率</th></tr></thead><tbody>${domRows}</tbody></table></div>
    <h2>苦手分野</h2>
    ${weakCats.length || weakSvc.length ? `<div class="grid"><div class="card"><b>カテゴリ</b>${list(weakCats.map((w) => `${esc(w.key)}：${w.rate}%（${w.c}/${w.n}）`))}</div><div class="card"><b>サービス</b>${list(weakSvc.map((w) => `[[${w.key}]]：${w.rate}%（${w.c}/${w.n}）`))}</div></div><a class="btn" href="#/weak">苦手分野を復習する</a>` : `<p class="muted">正答率が${Stats.WEAK_RATE}%未満で${Stats.MIN_ATTEMPTS}回以上回答した分野がここに表示されます（現在は該当なし）。</p>`}
    <h2>学習をはじめる</h2>
    <div class="grid">
      <a class="list-item" href="#/fundamentals"><b>AWSの基礎知識</b><br>はじめての人はここから</a>
      <a class="list-item" href="#/domains"><b>試験分野別学習</b><br>4分野・14のタスク</a>
      <a class="list-item" href="#/practice"><b>問題演習</b><br>${a.D.questions.length}問・解説つき</a>
      <a class="list-item" href="#/exam"><b>模擬試験</b><br>本番形式で実力確認</a>
    </div>`;
  };

  // ---------- 教材一覧 ----------
  const lessonItem = (l) => {
    const s = A().lessonState(l);
    return `<a class="list-item" href="${Util.routeOf(l.id)}"><b>${esc(l.title)}</b> ${STATUS_TAG(s.status)} ${DIFF_TAG(l.difficulty)}<br><span class="muted small">${esc(l.introduction || "").slice(0, 90)}${(l.introduction || "").length > 90 ? "…" : ""}　確認問題 ${s.relatedQuestions}問</span></a>`;
  };
  const fundamentals = () => `<h1>AWSの基礎知識</h1><p class="muted">AWSをはじめて学ぶ人向けの土台です。上から順に読むのがおすすめです。</p>${A().D.lessons.filter((l) => l.category === "fundamentals").map(lessonItem).join("") || "<p>教材がまだありません。</p>"}`;

  const domains = () => {
    const a = A();
    return `<h1>試験分野別学習</h1><p class="muted">公式試験ガイド SAA-C03（v${esc(a.D.exam_guide.guide_version)}）の4分野・14タスクに沿った教材です。</p>` +
      a.D.exam_guide.domains.map((d) => {
        const tasks = a.D.exam_guide.tasks.filter((t) => t.domain === d.id);
        return `<h2>分野${d.id}：${esc(d.name_ja)}（${d.weight}%）</h2>` + tasks.map((t) => {
          const ls = a.D.lessons.filter((l) => (l.exam_tasks || []).includes(t.id) && l.category !== "fundamentals");
          const qn = a.D.questions.filter((q) => q.task === t.id).length;
          return `<div class="card"><h3 style="margin-top:0">タスク ${t.id}：${esc(t.title_ja)}</h3><p class="muted small">${esc(t.title_en)}　／　問題 ${qn}問　<a href="#/practice/task/${t.id}">このタスクの問題を解く</a></p>${ls.map(lessonItem).join("") || '<p class="muted">教材は準備中です。</p>'}</div>`;
        }).join("");
      }).join("");
  };

  const lesson = (id) => {
    const a = A();
    const l = a.byId[id];
    if (!l) return notFound();
    const s = a.lessonState(l);
    const cmps = a.D.comparisons.filter((c) => (c.related_lessons || []).includes(id));
    const arcs = a.D.architectures.filter((c) => (c.related_lessons || []).includes(id));
    const relatedLessons = (l.related_lessons || []);
    return `<div class="breadcrumb"><a href="${l.category === "fundamentals" ? "#/fundamentals" : "#/domains"}">${l.category === "fundamentals" ? "AWSの基礎知識" : "試験分野別学習"}</a> › ${esc(l.subcategory || "")}</div>
    <h1>${esc(l.title)}</h1><p>${STATUS_TAG(s.status)} ${DIFF_TAG(l.difficulty)} ${(l.exam_tasks || []).map((t) => `<span class="tag">試験タスク ${t}</span>`).join("")}</p>
    <p>${bm(id, "lesson")}<button class="btn secondary" data-action="complete" data-id="${id}">${(a.lessonRec(id) || {}).completed ? "✔ 学習済み（クリックで未完了に戻す）" : "学習済みにする"}</button></p>
    <div class="card callout"><b>この内容を学ぶ理由</b>${md(l.reason)}</div>
    ${sec("最初に覚えるべきこと", list(l.key_points))}
    ${sec("一言でいうと", md(l.introduction))}
    ${sec("初心者向けの説明", md(l.basic_explanation))}
    ${sec("詳しい技術説明", md(l.detailed_explanation))}
    ${sec("具体例", list(l.examples))}
    ${sec("実際の利用場面", list(l.use_cases))}
    ${sec("他のサービス・概念との違い", md(l.comparison_notes))}
    ${sec("試験で重要なポイント", `<div class="card">${list(l.exam_points)}</div>`)}
    ${sec("間違えやすいポイント", `<div class="card warn">${list(l.common_mistakes)}</div>`)}
    ${sec("関連用語", chips(l.related_terms))}
    ${sec("関連AWSサービス", chips(l.related_services))}
    ${sec("関連教材", chips(relatedLessons) + chips(cmps.map((c) => c.id)) + chips(arcs.map((c) => c.id)))}
    <h2>理解度確認問題</h2>
    ${s.relatedQuestions ? `<p>この教材に関連する問題が ${s.relatedQuestions} 問あります${s.answered ? `（これまでの正答率 ${fmtPct(Util.pct(s.correct, s.answered))}）` : ""}。<br>教材を読んだだけでは「学習済み」とは限りません。問題で理解を確かめましょう。</p><button class="btn" data-action="quiz-lesson" data-id="${id}">確認問題を解く</button>` : `<p class="muted">この教材に紐づく問題はまだありません。</p>`}
    ${sources(l)}`;
  };

  // ---------- サービス ----------
  const SVC_CAT = { storage: "ストレージ", compute: "コンピューティング", database: "データベース", network: "ネットワーク", security: "セキュリティ・認証", integration: "アプリケーション統合", management: "管理・運用", analytics: "分析", migration: "移行・データ転送", cost: "コスト管理", ml: "機械学習", other: "その他" };
  const services = () => {
    const a = A();
    const groups = {};
    for (const s of a.D.services) (groups[s.category] = groups[s.category] || []).push(s);
    return `<h1>AWSサービス辞典</h1><p class="muted">${a.D.services.length} サービス。カテゴリ別に並んでいます。名前や機能で探すときは左上の検索をつかってください。</p>` +
      Object.keys(groups).sort().map((c) => `<h2>${esc(SVC_CAT[c] || c)}</h2>` + groups[c].map((s) => `<a class="list-item" href="#/service/${s.id}"><b>${esc(s.name)}</b>　<span class="muted small">${esc(s.abbreviation || "")}</span><br><span class="small muted">${esc((s.overview || "").slice(0, 100))}</span></a>`).join("")).join("");
  };
  const service = (id) => {
    const a = A();
    const s = a.byId[id];
    if (!s) return notFound();
    const cmps = (s.related_comparisons || []).concat(a.D.comparisons.filter((c) => (c.services || []).includes(id)).map((c) => c.id));
    const qn = a.D.questions.filter((q) => (q.related_services || []).includes(id)).length;
    return `<div class="breadcrumb"><a href="#/services">AWSサービス辞典</a> › ${esc(SVC_CAT[s.category] || s.category)}</div>
    <h1>${esc(s.name)}</h1><p class="muted">${esc(s.official_name)}${s.abbreviation ? `（${esc(s.abbreviation)}）` : ""}　読み：${esc(s.reading)}</p><p>${bm(id, "service")}</p>
    <div class="card callout">${md(s.overview)}</div>
    ${sec("解決できる問題", list(s.problems_solved))}${sec("利用する場面", list(s.use_cases))}${sec("基本的な仕組み", md(s.how_it_works))}
    ${sec("主な機能", list(s.features))}${sec("メリット", list(s.benefits))}${sec("デメリット・制約", list(s.limitations))}
    ${sec("可用性", md(s.availability))}${sec("耐久性", md(s.durability))}${sec("セキュリティ", md(s.security))}${sec("パフォーマンス", md(s.performance))}${sec("スケーリング", md(s.scaling))}${sec("コストの考え方", md(s.cost))}
    ${sec("他サービスとの連携", list(s.integrations))}${sec("類似サービスとの違い", list(s.comparisons))}
    ${sec("試験で重要なポイント", `<div class="card">${list(s.exam_points)}</div>`)}${sec("間違えやすいポイント", `<div class="card warn">${list(s.common_mistakes)}</div>`)}
    ${sec("具体的な構成例", md(s.example_architecture))}
    ${sec("関連教材", chips(s.related_lessons))}${sec("比較教材", chips([...new Set(cmps)]))}${sec("関連用語", chips(s.related_terms))}
    ${qn ? `<p><a class="btn" href="#/practice/service/${id}">このサービスの問題を解く（${qn}問）</a></p>` : ""}
    ${sources(s)}`;
  };

  // ---------- 比較 ----------
  const comparisons = () => `<h1>サービス比較</h1><p class="muted">似たサービスの「違い」と「選び方」を表で整理します。</p>${A().D.comparisons.map((c) => `<a class="list-item" href="#/comparison/${c.id}"><b>${esc(c.title)}</b><br><span class="small muted">${esc(c.summary || "").slice(0, 100)}</span></a>`).join("") || "<p>準備中です。</p>"}`;
  const comparison = (id) => {
    const c = A().byId[id];
    if (!c) return notFound();
    const t = c.table || { columns: [], rows: [] };
    const kv = (o) => (o ? `<dl class="kv">${Object.entries(o).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${Util.inline(v)}</dd>`).join("")}</dl>` : "");
    return `<div class="breadcrumb"><a href="#/comparisons">サービス比較</a></div><h1>${esc(c.title)}</h1><p>${bm(id, "comparison")}</p>
    <div class="card callout"><b>一言でいうと</b>${md(c.summary)}</div>
    <h2>比較表</h2><div class="table-wrap"><table><thead><tr>${t.columns.map((x) => `<th>${Util.inline(x)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((x) => `<td>${Util.inline(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${sec("共通点", list(c.common_points))}${sec("相違点", list(c.differences))}${sec("得意な用途", kv(c.best_for))}${sec("苦手な用途", kv(c.weak_for))}
    ${sec("選択基準", list(c.selection_criteria))}${sec("試験問題での見分け方", `<div class="card">${list(c.how_to_spot_in_exam)}</div>`)}
    ${sec("よくある誤解", `<div class="card warn">${list(c.misconceptions)}</div>`)}${sec("具体例", list(c.examples))}
    ${sec("関連サービス", chips(c.services))}${sec("関連教材", chips(c.related_lessons))}${sec("関連用語", chips(c.related_terms))}${sources(c)}`;
  };

  // ---------- アーキテクチャ ----------
  const architectures = () => `<h1>アーキテクチャ教材</h1><p class="muted">サービスを組み合わせた実際の構成を、図と一緒に理解します。</p>${A().D.architectures.map((c) => `<a class="list-item" href="#/architecture/${c.id}"><b>${esc(c.title)}</b><br><span class="small muted">${esc(c.summary || "").slice(0, 100)}</span></a>`).join("") || "<p>準備中です。</p>"}`;
  const architecture = (id) => {
    const c = A().byId[id];
    if (!c) return notFound();
    return `<div class="breadcrumb"><a href="#/architectures">アーキテクチャ教材</a></div><h1>${esc(c.title)}</h1><p>${bm(id, "architecture")}</p>
    <div class="card callout">${md(c.summary)}</div>
    <h2>構成図</h2><p class="small muted">図の中の青い箱はクリックするとサービスの説明に移動できます。</p>${Diagram.render(c.diagram || { layers: [] })}
    ${sec("利用サービスと役割", `<div class="table-wrap"><table><thead><tr><th>サービス</th><th>役割</th></tr></thead><tbody>${(c.services_used || []).map((u) => `<tr><td><a href="${Util.routeOf(u.service)}">${esc(A().nameOf(u.service))}</a></td><td>${Util.inline(u.role)}</td></tr>`).join("")}</tbody></table></div>`)}
    ${sec("データの流れ", md(c.data_flow))}${sec("通信の流れ", md(c.traffic_flow))}${sec("可用性", md(c.availability))}${sec("セキュリティ", md(c.security))}${sec("コストの考え方", md(c.cost))}
    ${sec("この構成を採用する理由", md(c.why_this_design))}${sec("他の構成との違い", md(c.alternatives))}${sec("試験での判断ポイント", `<div class="card">${list(c.exam_judgement)}</div>`)}
    ${sec("関連教材", chips(c.related_lessons))}${sec("関連用語", chips(c.related_terms))}${sources(c)}`;
  };

  // ---------- 用語 ----------
  const glossary = (q) => {
    const a = A();
    const terms = a.D.terms.slice().sort((x, y) => x.term.localeCompare(y.term, "en"));
    return `<h1>用語辞典</h1><p class="muted">${terms.length} 語。</p>${terms.map((t) => `<a class="list-item" href="#/term/${t.id}"><b>${esc(t.term)}</b>　<span class="muted small">${esc(t.reading)}／${esc(t.translation)}</span><br><span class="small">${esc(t.simple_explanation)}</span></a>`).join("") || "<p>準備中です。</p>"}`;
  };
  const term = (id) => {
    const t = A().byId[id];
    if (!t) return notFound();
    return `<div class="breadcrumb"><a href="#/glossary">用語辞典</a></div><h1>${esc(t.term)}</h1><p class="muted">読み：${esc(t.reading)}　／　日本語訳：${esc(t.translation)}</p><p>${bm(id, "term")}</p>
    <div class="card callout"><b>かんたんな説明</b>${md(t.simple_explanation)}</div>${sec("詳しい説明", md(t.detailed_explanation))}${sec("具体例", list(t.examples))}
    ${sec("関連サービス", chips(t.related_services))}${sec("関連用語", chips(t.related_terms))}${sources(t)}`;
  };

  // ---------- 問題 ----------
  const choiceBtn = (q, c, st, checked) => {
    const picked = st.sel.includes(c.id);
    const isAns = q.correct_answers.includes(c.id);
    let cls = "choice", mark = c.id + ".";
    if (checked) {
      if (isAns) { cls += " correct"; mark = "✓ " + c.id + "."; }
      else if (picked) { cls += " wrong"; mark = "✗ " + c.id + "."; }
    } else if (picked) { cls += " selected"; mark = "● " + c.id + "."; }
    const label = checked ? (isAns ? "（正解）" : picked ? "（あなたの回答・不正解）" : "") : "";
    return `<button class="${cls}" data-action="choose" data-id="${c.id}" ${checked ? "disabled" : ""} aria-pressed="${picked}"><span class="mark">${mark}</span>${esc(c.text)} <b>${label}</b></button>`;
  };
  const explanation = (q, st) => {
    const ok = st && st.sel.length === q.correct_answers.length && st.sel.every((x) => q.correct_answers.includes(x));
    return `<div class="result ${ok ? "ok" : "ng"}" role="status">${ok ? "✓ 正解です" : "✗ 不正解です"}　正解：${q.correct_answers.join("、")}</div>
    ${q.key_conditions && q.key_conditions.length ? `<h3>問題文の重要な条件</h3>${list(q.key_conditions)}` : ""}
    <h3>解説（正解の理由と判断方法）</h3>${md(q.explanation)}
    <h3>各選択肢の解説</h3>${q.choices.map((c) => `<div class="card" style="padding:10px 16px"><b>${c.id}. ${esc(c.text)}</b><br>${q.correct_answers.includes(c.id) ? "<b>✓ 正しい選択肢：</b>" : "<b>✗ 誤りの選択肢：</b>"}${md(q.choice_explanations[c.id])}</div>`).join("")}
    ${sec("関連教材", chips(q.related_lessons))}${sec("関連サービス", chips(q.related_services))}${sec("関連用語", chips(q.related_terms))}`;
  };
  const questionMeta = (q) => `<p><span class="tag">分野${q.domain}</span><span class="tag">タスク ${q.task}</span><span class="tag">${esc(q.category)}</span>${DIFF_TAG(q.difficulty)}<span class="tag">${TYPE[q.question_type]}</span></p>`;

  const practiceSetup = (pre = {}) => {
    const a = A();
    const svcIds = [...new Set(a.D.questions.flatMap((q) => q.related_services || []))].sort((x, y) => a.nameOf(x).localeCompare(a.nameOf(y)));
    const o = (v, l, sel) => `<option value="${v}"${String(sel) === String(v) ? " selected" : ""}>${esc(l)}</option>`;
    return `<h1>問題演習</h1><p class="muted">全 ${a.D.questions.length} 問。解答するとすぐに正誤と詳しい解説が表示されます。</p>
    <div class="card"><form id="practice-form" class="filters">
      <label>出題範囲 <select name="scope">${o("all", "全問題からランダム", pre.scope)}${o("unanswered", "未回答の問題", pre.scope)}${o("wrong", "間違えた問題", pre.scope)}${o("weak", "苦手分野", pre.scope)}${o("bookmarked", "ブックマークした問題", pre.scope)}</select></label>
      <label>試験分野 <select name="domain">${o("", "すべて", pre.domain)}${a.D.exam_guide.domains.map((d) => o(d.id, `分野${d.id} ${d.name_ja}`, pre.domain)).join("")}</select></label>
      <label>タスク <select name="task">${o("", "すべて", pre.task)}${a.D.exam_guide.tasks.map((t) => o(t.id, `${t.id} ${t.title_ja}`, pre.task)).join("")}</select></label>
      <label>サービス <select name="service">${o("", "すべて", pre.service)}${svcIds.map((s) => o(s, a.nameOf(s), pre.service)).join("")}</select></label>
      <label>難易度 <select name="difficulty">${o("", "すべて", "")}${o("beginner", "初級", "")}${o("intermediate", "中級", "")}${o("advanced", "上級", "")}</select></label>
      <label>形式 <select name="type">${o("", "すべて", "")}${o("single", "単一選択", "")}${o("multiple", "複数選択", "")}</select></label>
      <label>問題数 <select name="count">${o(10, "10問", 10)}${o(20, "20問", 10)}${o(30, "30問", 10)}${o(0, "該当すべて", 10)}</select></label>
      <button class="btn" type="submit">開始</button></form><p id="practice-msg" class="muted small"></p></div>`;
  };

  const quiz = () => {
    const a = A();
    const Q = a.quiz;
    if (!Q) return `<h1>問題演習</h1><p>実施中の演習がありません。</p><a class="btn" href="#/practice">問題演習を始める</a>`;
    if (Q.done) return quizSummary(Q);
    const q = a.byId[Q.qids[Q.idx]];
    const st = Q.state[q.id] || { sel: [], checked: false };
    return `<div class="breadcrumb">${esc(Q.label)} ／ ${Q.idx + 1} / ${Q.qids.length} 問目</div>${bar(Util.pct(Q.idx, Q.qids.length))}
    <h1 style="margin-top:12px">問 ${Q.idx + 1}</h1>${questionMeta(q)}
    <div class="qtext">${esc(q.question)}</div>
    ${q.question_type === "multiple" ? `<p class="muted small">※複数選択：${q.correct_answers.length}つ選んでください</p>` : ""}
    <div role="group" aria-label="選択肢">${q.choices.map((c) => choiceBtn(q, c, st, st.checked)).join("")}</div>
    <p>${st.checked ? "" : `<button class="btn" data-action="check" ${st.sel.length ? "" : "disabled"}>解答を確認する</button>`}<button class="btn secondary" data-action="bookmark" data-id="${q.id}" data-kind="question">${a.isBookmarked(q.id) ? "★ ブックマーク済み" : "☆ ブックマーク"}</button></p>
    ${st.checked ? explanation(q, st) + `<p><button class="btn" data-action="next">${Q.idx + 1 >= Q.qids.length ? "結果を見る" : "次の問題へ"}</button></p>` : ""}
    <p><a href="#/practice" class="small">演習を中止して設定に戻る</a></p>`;
  };
  const quizSummary = (Q) => {
    const a = A();
    const rows = Q.qids.map((id, i) => { const st = Q.state[id]; const ok = st && st.ok; return `<tr><td>${i + 1}</td><td>${esc(a.byId[id].question.slice(0, 60))}…</td><td>${st && st.checked ? (ok ? "✓ 正解" : "✗ 不正解") : "未回答"}</td></tr>`; }).join("");
    const c = Q.qids.filter((id) => Q.state[id] && Q.state[id].ok).length;
    return `<h1>演習の結果</h1><div class="card"><div class="stat">${c} / ${Q.qids.length} 問正解（${fmtPct(Util.pct(c, Q.qids.length))}）</div></div>
    <div class="table-wrap"><table><thead><tr><th>#</th><th>問題</th><th>結果</th></tr></thead><tbody>${rows}</tbody></table></div>
    <a class="btn" href="#/practice">もう一度演習する</a><a class="btn secondary" href="#/weak">苦手分野の復習へ</a>`;
  };

  const weak = () => {
    const a = A();
    const s = Stats.summarize(a.attempts, a.D.questions);
    const targets = Stats.reviewTargets(a.attempts, a.D.questions);
    const wc = Stats.weakList(s.byCategory), ws = Stats.weakList(s.byService), wd = Stats.weakList(s.byDomain, 1);
    const relLessons = new Set();
    for (const t of targets) for (const l of a.byId[t.qid].related_lessons || []) relLessons.add(l);
    return `<h1>苦手分野の復習</h1>
    <div class="card callout"><b>復習が必要な問題：${targets.length}問</b><p class="small">直近の回答が不正解、または累積正答率が${Stats.WEAK_RATE}%未満の問題です。回答が古いものから出題します。</p>
    <button class="btn" data-action="quiz-review" ${targets.length ? "" : "disabled"}>復習を始める（最大20問）</button></div>
    <h2>苦手な試験分野</h2>${wd.length ? list(wd.map((w) => `分野${w.key}：${w.rate}%（${w.c}/${w.n}）`)) : '<p class="muted">該当なし</p>'}
    <h2>苦手なカテゴリ</h2>${wc.length ? list(wc.map((w) => `${esc(w.key)}：${w.rate}%（${w.c}/${w.n}）`)) : '<p class="muted">該当なし（同じカテゴリを3回以上回答すると判定されます）</p>'}
    <h2>苦手なサービス</h2>${ws.length ? list(ws.map((w) => `[[${w.key}]]：${w.rate}%（${w.c}/${w.n}）`)) : '<p class="muted">該当なし</p>'}
    <h2>復習におすすめの教材</h2>${relLessons.size ? [...relLessons].map((id) => (a.byId[id] ? lessonItem(a.byId[id]) : "")).join("") : '<p class="muted">間違えた問題に関連する教材がここに表示されます。</p>'}`;
  };

  // ---------- 模擬試験 ----------
  const examSetup = () => {
    const a = A();
    const g = a.D.exam_guide;
    const last = a.exams.slice().sort((x, y) => y.ts - x.ts).slice(0, 5);
    return `<h1>模擬試験</h1><div class="card callout"><p>公式情報（SAA-C03）：<b>${g.total_questions}問</b>（採点対象${g.scored_questions}問＋採点対象外${g.unscored_questions}問）／ <b>${g.duration_minutes}分</b> ／ 合格スコア <b>${g.passing_scaled_score}</b>（100〜1,000のスケールスコア）。</p><p class="small muted">分野比率は ${g.domains.map((d) => `分野${d.id} ${d.weight}%`).join("、")} です。このシステムの問題数が少ない間は、問題数を減らして実施できます。本システムの得点は公式スコアとは換算できない参考値です。</p></div>
    <div class="card"><form id="exam-form" class="filters">
      <label>問題数 <input type="number" name="count" min="5" max="${Math.min(g.total_questions, a.D.questions.length)}" value="${Math.min(g.total_questions, a.D.questions.length)}"></label>
      <label>制限時間(分) <input type="number" name="minutes" min="5" max="300" value="${Math.round((Math.min(g.total_questions, a.D.questions.length) * g.duration_minutes) / g.total_questions)}"></label>
      <button class="btn" type="submit">試験を開始</button></form><p class="small muted">利用可能な問題：${a.D.questions.length}問</p></div>
    ${a.activeExam ? `<div class="card warn">中断中の試験があります。<a class="btn" href="#/exam-run">再開する</a></div>` : ""}
    <h2>これまでの結果</h2>${last.length ? last.map((e) => `<a class="list-item" href="#/exam-result/${e.id}">${fmtDate(e.ts)}　${e.correct}/${e.total}問正解（${e.rate}%）　所要 ${Math.round(e.durationSec / 60)}分</a>`).join("") : '<p class="muted">まだ受験していません。</p>'}`;
  };
  const fmtClock = (sec) => { const s = Math.max(0, sec); return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  const examRun = () => {
    const a = A();
    const E = a.activeExam;
    if (!E) return `<h1>模擬試験</h1><p>実施中の試験がありません。</p><a class="btn" href="#/exam">模擬試験の設定へ</a>`;
    const q = a.byId[E.qids[E.idx]];
    const sel = E.answers[q.id] || [];
    const remain = Math.round((E.startedAt + E.limitSec * 1000 - Date.now()) / 1000);
    const answered = E.qids.filter((id) => (E.answers[id] || []).length).length;
    return `<div class="timer ${remain < 300 ? "low" : ""}"><span>残り時間 <span id="exam-clock">${fmtClock(remain)}</span></span><span>回答済み ${answered} / ${E.qids.length}　見直しフラグ ${Object.values(E.flags).filter(Boolean).length}</span></div>
    <div class="palette" role="navigation" aria-label="問題一覧">${E.qids.map((id, i) => `<button data-action="goto" data-i="${i}" class="${(E.answers[id] || []).length ? "answered" : ""} ${i === E.idx ? "current" : ""} ${E.flags[id] ? "flag" : ""}" aria-label="問${i + 1}${(E.answers[id] || []).length ? "（回答済み）" : "（未回答）"}${E.flags[id] ? "（見直し）" : ""}">${i + 1}</button>`).join("")}</div>
    <h1>問 ${E.idx + 1}</h1><p><span class="tag">${TYPE[q.question_type]}</span></p><div class="qtext">${esc(q.question)}</div>
    ${q.question_type === "multiple" ? `<p class="muted small">※複数選択：${q.correct_answers.length}つ選んでください</p>` : ""}
    <div role="group" aria-label="選択肢">${q.choices.map((c) => choiceBtn(q, c, { sel }, false)).join("")}</div>
    <p><button class="btn secondary" data-action="prev" ${E.idx === 0 ? "disabled" : ""}>← 前へ</button><button class="btn secondary" data-action="next-exam" ${E.idx + 1 >= E.qids.length ? "disabled" : ""}>次へ →</button>
    <button class="btn secondary" data-action="flag">${E.flags[q.id] ? "⚑ 見直しを解除" : "⚐ 後で見直す"}</button><button class="btn danger" data-action="submit-exam">試験を終了して採点</button></p>`;
  };
  const examResult = (id) => {
    const a = A();
    const e = a.exams.find((x) => x.id === id);
    if (!e) return notFound();
    const doms = DOMAIN_NAMES();
    const rows = Object.entries(e.byDomain).map(([d, v]) => `<tr><td>分野${d}：${esc(doms[d].name_ja)}</td><td>${v.n}</td><td>${v.c}</td><td>${fmtPct(Util.pct(v.c, v.n))}${bar(Util.pct(v.c, v.n))}</td></tr>`).join("");
    const unanswered = e.qids.filter((q) => !(e.answers[q] || []).length).length;
    return `<h1>模擬試験の結果</h1><div class="card"><div class="stat">${e.correct} / ${e.total} 問正解（${e.rate}%）</div><p class="small muted">${fmtDate(e.ts)}　所要 ${Math.round(e.durationSec / 60)}分　未回答 ${unanswered}問（未回答は不正解として採点）。公式の合格基準はスケールスコア ${a.D.exam_guide.passing_scaled_score}/1,000 で、この得点率とは直接換算できません。</p></div>
    <h2>分野別結果</h2><div class="table-wrap"><table><thead><tr><th>分野</th><th>出題</th><th>正解</th><th>正答率</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p><button class="btn" data-action="quiz-exam-wrong" data-id="${id}">不正解の問題を復習する</button><a class="btn secondary" href="#/exam">模擬試験の設定へ</a></p>
    <h2>全問の確認</h2>${e.qids.map((qid, i) => {
      const q = a.byId[qid]; if (!q) return "";
      const sel = e.answers[qid] || [];
      const ok = sel.length === q.correct_answers.length && sel.every((x) => q.correct_answers.includes(x));
      return `<details class="card"><summary><b>問${i + 1}</b>　${ok ? "✓ 正解" : sel.length ? "✗ 不正解" : "✗ 未回答"}　${esc(q.question.slice(0, 50))}…</summary><div class="qtext">${esc(q.question)}</div><div>${q.choices.map((c) => choiceBtn(q, c, { sel }, true)).join("")}</div>${explanation(q, { sel })}</details>`;
    }).join("")}`;
  };

  // ---------- ブックマーク・履歴・設定・検索 ----------
  const bookmarks = () => {
    const a = A();
    const items = a.bookmarks.slice().sort((x, y) => y.ts - x.ts);
    const label = { lesson: "教材", service: "サービス", term: "用語", comparison: "比較", architecture: "構成", question: "問題" };
    return `<h1>ブックマーク</h1>${items.length ? items.map((b) => {
      const it = a.byId[b.id]; if (!it) return "";
      if (b.kind === "question") return `<div class="list-item"><span class="tag">問題</span> ${esc(it.question.slice(0, 80))}… <button class="btn secondary" data-action="quiz-one" data-id="${b.id}">解く</button></div>`;
      return `<a class="list-item" href="${Util.routeOf(b.id)}"><span class="tag">${label[b.kind] || b.kind}</span> <b>${esc(a.nameOf(b.id))}</b></a>`;
    }).join("") : '<p class="muted">各ページの「☆ ブックマーク」で保存できます。</p>'}
    ${items.some((b) => b.kind === "question") ? '<p><a class="btn" href="#/practice/scope/bookmarked">ブックマークした問題を解く</a></p>' : ""}`;
  };
  const history = () => {
    const a = A();
    const recent = a.attempts.slice().sort((x, y) => y.ts - x.ts).slice(0, 100);
    const recs = a.lessonRecs.filter((r) => r.lastOpened).sort((x, y) => y.lastOpened - x.lastOpened).slice(0, 30);
    return `<h1>学習履歴</h1><h2>教材の学習履歴（直近30件）</h2>${recs.length ? `<div class="table-wrap"><table><thead><tr><th>教材</th><th>最終閲覧</th><th>閲覧回数</th><th>状態</th></tr></thead><tbody>${recs.map((r) => a.byId[r.id] ? `<tr><td><a href="${Util.routeOf(r.id)}">${esc(a.byId[r.id].title)}</a></td><td>${fmtDate(r.lastOpened)}</td><td>${r.count || 1}</td><td>${STATUS_TAG(a.lessonState(a.byId[r.id]).status)}</td></tr>` : "").join("")}</tbody></table></div>` : '<p class="muted">まだありません。</p>'}
    <h2>問題の回答履歴（直近100件）</h2>${recent.length ? `<div class="table-wrap"><table><thead><tr><th>日時</th><th>問題</th><th>結果</th><th>モード</th></tr></thead><tbody>${recent.map((t) => a.byId[t.qid] ? `<tr><td>${fmtDate(t.ts)}</td><td>${esc(a.byId[t.qid].question.slice(0, 50))}…</td><td>${t.correct ? "✓ 正解" : "✗ 不正解"}</td><td>${esc(t.mode || "")}</td></tr>` : "").join("")}</tbody></table></div>` : '<p class="muted">まだありません。</p>'}
    <h2>模擬試験</h2>${a.exams.length ? a.exams.slice().sort((x, y) => y.ts - x.ts).map((e) => `<a class="list-item" href="#/exam-result/${e.id}">${fmtDate(e.ts)}　${e.correct}/${e.total}（${e.rate}%）</a>`).join("") : '<p class="muted">まだありません。</p>'}`;
  };
  const settings = () => {
    const a = A();
    const cnt = {};
    for (const k of ["lessons", "services", "terms", "comparisons", "architectures", "questions"]) {
      cnt[k] = {};
      for (const it of a.D[k]) cnt[k][it.review_status] = (cnt[k][it.review_status] || 0) + 1;
    }
    const name = { lessons: "教材", services: "サービス", terms: "用語", comparisons: "比較", architectures: "構成", questions: "問題" };
    return `<h1>設定・データ管理</h1>
    <h2>学習データのバックアップ</h2><div class="card"><p>学習履歴はこのブラウザの中（IndexedDB）に保存されています。ブラウザのデータを消す前や、別のPCに移すときはエクスポートしてください。</p>
      <button class="btn" data-action="export">エクスポート（JSONを保存）</button>
      <p><label>インポート <input type="file" id="import-file" accept="application/json,.json"></label>
      <label>方法 <select id="import-mode"><option value="merge">追加（今のデータを残す）</option><option value="replace">置き換え（今のデータを消す）</option></select></label>
      <button class="btn secondary" data-action="import">インポート実行</button></p><p id="data-msg" role="status"></p></div>
    <h2>学習データの初期化</h2><div class="card warn"><p>すべての学習履歴を消去します。<b>元に戻せません。</b>先にエクスポートすることをおすすめします。</p><button class="btn danger" data-action="reset">学習履歴をすべて削除</button></div>
    <h2>コンテンツの確認状態</h2><div class="table-wrap"><table><thead><tr><th>種別</th><th>件数</th>${Object.keys(REVIEW).map((k) => `<th>${REVIEW[k]}</th>`).join("")}</tr></thead><tbody>${Object.keys(name).map((k) => `<tr><td>${name[k]}</td><td>${a.D[k].length}</td>${Object.keys(REVIEW).map((s) => `<td>${cnt[k][s] || 0}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="small muted">「検証済み」は出典と内容を突き合わせた項目のみ。未確認の内容を確認済みとは扱いません。バージョン ${esc(a.D.version)} ／ 試験ガイド SAA-C03 v${esc(a.D.exam_guide.guide_version)}（確認日 ${esc(a.D.exam_guide.verified_on)}）</p>`;
  };

  const search = (query) => {
    const res = A().search(query);
    const label = { lesson: "教材", service: "サービス", term: "用語", comparison: "比較", architecture: "構成", question: "問題" };
    return `<h1>検索結果：「${esc(query)}」</h1><p class="muted">${res.length}件${res.length >= 60 ? "（上位60件）" : ""}</p>${res.map((r) => r.kind === "question"
      ? `<div class="list-item"><span class="tag">問題</span> ${esc(r.snippet)} <button class="btn secondary" data-action="quiz-one" data-id="${r.id}">この問題を解く</button></div>`
      : `<a class="list-item" href="${Util.routeOf(r.id)}"><span class="tag">${label[r.kind]}</span> <b>${esc(r.title)}</b><br><span class="small muted">${esc(r.snippet)}</span></a>`).join("") || "<p>見つかりませんでした。</p>"}`;
  };

  const notFound = () => `<h1>ページが見つかりません</h1><p><a href="#/">ダッシュボードへ戻る</a></p>`;

  return { dashboard, fundamentals, domains, lesson, services, service, comparisons, comparison, architectures, architecture, glossary, term, practiceSetup, quiz, weak, examSetup, examRun, examResult, bookmarks, history, settings, search, notFound, fmtClock, explanation };
})();
