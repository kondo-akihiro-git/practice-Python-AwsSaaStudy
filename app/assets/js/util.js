/* 共通ユーティリティ: エスケープ・強調・用語リンク・文章の短縮 */
const Util = (() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let nameOf = (id) => id;

  const KEYWORDS = [
    "最小権限", "明示的Deny", "マルチAZ", "マルチリージョン", "フェイルオーバー", "耐久性", "可用性",
    "スケーラブル", "サーバーレス", "ステートフル", "ステートレス", "暗号化", "バックアップ",
    "IAM", "KMS", "S3", "EBS", "EFS", "RDS", "Aurora", "DynamoDB", "Lambda", "VPC", "CloudTrail",
    "CloudWatch", "Config", "Organizations", "SCP", "NAT Gateway", "ALB", "NLB", "GWLB",
    "Route 53", "CloudFront", "Global Accelerator", "Direct Connect", "Transit Gateway",
    "WAF", "Shield", "GuardDuty", "Inspector", "Security Hub", "Macie", "Secrets Manager",
    "Parameter Store", "Glacier", "Redshift", "Athena", "ElastiCache", "DocumentDB", "Neptune",
    "Kinesis", "Firehose", "SQS", "SNS", "EventBridge", "Step Functions", "Batch", "Fargate",
    "ECS", "EKS", "Outposts", "Storage Gateway", "DataSync", "Snow", "DMS", "AWS Backup",
    "Trusted Advisor", "Budgets", "Cost Explorer", "Savings Plans", "Spot", "リザーブド",
    "リードレプリカ", "Multi-AZ", "Object Lock", "FSx", "Lightsail", "RTO", "RPO"
  ];
  const KW_RE = new RegExp(`(${KEYWORDS.sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  const MUST_RE = /(必ず|絶対|重要|注意|試験に出る|最優先)/g;

  const applyText = (s) =>
    s
      .replace(KW_RE, '<strong class="kw">$1</strong>')
      .replace(MUST_RE, '<mark>$1</mark>')
      .replace(/(\d[\d,]*(?:\.\d+)?\s*(?:AZ|GB|TB|%|分|時間|日|個|台|問|年|か月|円)?)/g, '<span class="num">$1</span>');

  const applyKeywords = (s) => s.split(/(<[^>]+>)/g).map((part) => (part.startsWith("<") ? part : applyText(part))).join("");

  const inline = (raw) => {
    let s = esc(raw);
    s = s.replace(/\[\[([a-z]+-[a-z0-9-]+)(?:\|([^\]]*))?\]\]/g, (_m, id, label) => {
      const text = esc(label || nameOf(id));
      if (id.startsWith("trm-")) return `<a href="#" class="term" data-term="${id}">${text}</a>`;
      return `<span class="svc">${text}</span>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong class="em">$1</strong>');
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return applyKeywords(s);
  };

  const splitRow = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

  const md = (text) => {
    if (text == null || text === "") return "";
    return String(text).replace(/\r/g, "").split(/\n{2,}/).map((b) => {
      const lines = b.split("\n").filter((l) => l.trim() !== "");
      if (!lines.length) return "";
      if (lines.every((l) => l.trim().startsWith("|"))) {
        const body = lines.map(splitRow).filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c)));
        if (body.length) {
          const [head, ...rest] = body;
          return `<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rest
            .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        }
      }
      if (lines.every((l) => /^\s*[-・*] /.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-・*] /, ""))}</li>`).join("")}</ul>`;
      if (lines.every((l) => /^\s*\d+[.)] /.test(l))) return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+[.)] /, ""))}</li>`).join("")}</ol>`;
      return `<p>${lines.map(inline).join("<br>")}</p>`;
    }).join("\n");
  };

  const plain = (text) => String(text || "").replace(/\[\[([a-z]+-[a-z0-9-]+)(?:\|([^\]]*))?\]\]/g, (_m, id, label) => label || nameOf(id)).replace(/\*\*/g, "").replace(/`/g, "").trim();

  const short = (text, max = 180) => {
    const s = plain(text).replace(/\s+/g, " ").trim();
    if (s.length <= max) return s;
    const cut = s.slice(0, max);
    const i = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("、"));
    return (i > max * 0.5 ? cut.slice(0, i + 1) : cut) + "…";
  };

  const pct = (n, d) => (d ? Math.round((n / d) * 100) : null);
  const fmtPct = (v) => (v === null || v === undefined ? "—" : `${v}%`);
  const fmtDate = (ts) => {
    if (!ts) return "—";
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const fmtClock = (sec) => {
    const s = Math.max(0, sec);
    return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  const shuffle = (a) => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  const setNameOf = (fn) => { nameOf = fn; };
  return { esc, inline, md, plain, short, pct, fmtPct, fmtDate, fmtClock, shuffle, setNameOf };
})();
if (typeof module !== "undefined") module.exports = Util;
