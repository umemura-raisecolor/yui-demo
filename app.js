/* 結婚相談所デモサイト 共通スクリプト
- フェードイン演出
- 予約フォーム：ブラウザ内（localStorage）にのみ保存し、外部送信はしない
- 管理画面：サンプルデータ＋デモ予約を結合して表示 */

(function () {
"use strict";

/* ---------- フェードイン ---------- */
var io = new IntersectionObserver(function (entries) {
entries.forEach(function (e) {
if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target);}
});
}, { threshold: 0.12});
document.querySelectorAll(".fade").forEach(function (el) { io.observe(el);});

var STORE_KEY = "yui_demo_bookings";
var STATUS_KEY = "yui_demo_sample_status";
var STATUSES = ["未対応", "対応中", "相談済み", "ご入会", "見送り"];

function loadDemoBookings() {
try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]");}
catch (e) { return [];}
}
function saveDemoBookings(list) {
try { localStorage.setItem(STORE_KEY, JSON.stringify(list));} catch (e) {}
}
function fmtDate(iso) {
if (!iso) return "";
var d = new Date(iso + "T00:00:00");
if (isNaN(d)) return iso;
var w = ["日", "月", "火", "水", "木", "金", "土"][d.getDay()];
return (d.getMonth() + 1) + "月" + d.getDate() + "日（" + w + "）";
}
function offsetDate(days) {
var d = new Date(); d.setDate(d.getDate() + days);
var m = ("0" + (d.getMonth() + 1)).slice(-2), dd = ("0" + d.getDate()).slice(-2);
return d.getFullYear() + "-" + m + "-" + dd;
}
function esc(s) {
return String(s == null? "": s).replace(/[&<>"']/g, function (c) {
return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c];
});
}

/* ---------- 予約フォーム ---------- */
var form = document.getElementById("reserveForm");
if (form) {
var dateInput = document.getElementById("fDate");
if (dateInput) dateInput.min = offsetDate(0);

form.addEventListener("submit", function (ev) {
ev.preventDefault();
var v = function (id) { return (document.getElementById(id).value || "").trim();};
var radio = function (name) {
var el = form.querySelector('input[name="' + name + '"]:checked');
return el? el.value: "";
};
var b = {
id: "demo-" + Date.now(),
demo: true,
name: v("fName"), kana: v("fKana"), age: v("fAge"), gender: radio("gender"),
area: v("fArea"), email: v("fEmail"), phone: v("fPhone"), format: radio("format"),
date: v("fDate"), time: v("fTime"), message: v("fMessage"),
q: {
status: v("qStatus"), timing: v("qTiming"), partner: v("qPartner"),
worry: v("qWorry"), source: v("qSource")
},
status: "未対応"
};
var missing = [];
if (!b.name) missing.push("お名前");
if (!b.kana) missing.push("フリガナ");
if (!b.age) missing.push("ご年齢");
if (!b.gender) missing.push("性別");
if (!b.area) missing.push("お住まいの地域");
if (!b.email || b.email.indexOf("@") < 0) missing.push("メールアドレス");
if (!b.format) missing.push("ご相談の形式");
if (!b.date) missing.push("ご希望日");
if (!b.time) missing.push("ご希望の時間帯");

var err = document.getElementById("errorBox");
if (missing.length) {
err.textContent = "入力が不足している項目があります：" + missing.join("、");
err.style.display = "block";
err.scrollIntoView({ behavior: "smooth", block: "center"});
return;
}
err.style.display = "none";

var list = loadDemoBookings();
list.unshift(b);
saveDemoBookings(list);

/* 予約内容サマリー */
var rows = [
["お名前", b.name + " 様"],
["ご希望日時", fmtDate(b.date) + " " + b.time],
["ご相談の形式", b.format],
["メールアドレス", b.email]
];
document.getElementById("summaryBox").innerHTML =
rows.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";}).join("");

/* 自動返信メールのプレビュー */
var mail =
b.name + " 様\n\n" +
"このたびは、結婚相談所 結い の無料相談にご予約いただき、ありがとうございます。\n" +
"以下の内容でご予約を承りました。\n\n" +
"■ ご希望日時：" + fmtDate(b.date) + " " + b.time + "\n" +
"■ ご相談の形式：" + b.format + "\n" +
(b.format.indexOf("オンライン") >= 0
? "■ 当日の接続先は、相談日の前日までに改めてご案内します。\n"
: "■ 場所：横浜サロン（横浜駅西口より徒歩5分）\n") +
"\n事前アンケートへのご回答もありがとうございました。\n" +
"当日の相談をより良い時間にするため、カウンセラーが事前に目を通してお待ちしています。\n\n" +
"相談日の前日には、リマインドのメールをお送りします。\n" +
"日時の変更をご希望の場合は、このメールへの返信でお知らせください。\n\n" +
"当日お会いできることを、楽しみにしております。\n\n" +
"結婚相談所 結い（ゆい）\n代表カウンセラー 藤原 佳代";
document.getElementById("mailPreview").innerHTML =
'<div class="subj">件名：無料相談のご予約を承りました</div>' + esc(mail);

document.getElementById("formArea").style.display = "none";
var done = document.getElementById("doneArea");
done.style.display = "block";
window.scrollTo({ top: 0, behavior: "smooth"});
});
}

/* ---------- 経営者向け管理画面 ---------- */
var rowsEl = document.getElementById("bookingRows");
if (rowsEl) {
var samples = [
{
id: "s1", name: "高橋 美咲", kana: "タカハシ ミサキ", age: "30〜34歳", gender: "女性",
area: "横浜市", email: "sample1@example.com", phone: "090-0000-0001", format: "対面（横浜サロン）",
date: offsetDate(1), time: "13:00〜14:00", message: "初めての相談です。よろしくお願いします。",
q: { status: "アプリやパーティーで活動中", timing: "1年以内を希望", partner: "穏やかで、よく笑う方", worry: "アプリのやり取りに疲れてしまいました", source: "インターネット検索"},
status: "未対応"
},
{
id: "s2", name: "佐藤 健太", kana: "サトウ ケンタ", age: "35〜39歳", gender: "男性",
area: "川崎市", email: "sample2@example.com", phone: "090-0000-0002", format: "オンライン",
date: offsetDate(2), time: "17:30〜18:30", message: "仕事の都合でオンライン希望です。",
q: { status: "これから婚活を始める", timing: "2年以内を希望", partner: "価値観が合う方", worry: "何から始めればいいか分かりません", source: "加盟連盟のサイト"},
status: "対応中"
},
{
id: "s3", name: "小林 由紀", kana: "コバヤシ ユキ", age: "25〜29歳", gender: "女性",
area: "藤沢市", email: "sample3@example.com", phone: "", format: "対面（横浜サロン）",
date: offsetDate(-2), time: "11:30〜12:30", message: "",
q: { status: "これから婚活を始める", timing: "良いご縁があれば、時期にはこだわらない", partner: "神奈川県内にお住まいの方", worry: "自分に自信が持てません", source: "ご紹介"},
status: "相談済み"
},
{
id: "s4", name: "中村 翔太", kana: "ナカムラ ショウタ", age: "30〜34歳", gender: "男性",
area: "横浜市", email: "sample4@example.com", phone: "090-0000-0004", format: "対面（横浜サロン）",
date: offsetDate(-9), time: "14:30〜15:30", message: "入会を前向きに検討しています。",
q: { status: "他の相談所で活動中", timing: "半年以内を希望", partner: "家庭を大切にする方", worry: "前回の相談所ではフォローが少なく不安でした", source: "インターネット検索"},
status: "ご入会"
}
];

/* サンプルの対応状況の変更を保持 */
var savedStatus = {};
try { savedStatus = JSON.parse(localStorage.getItem(STATUS_KEY) || "{}");} catch (e) {}
samples.forEach(function (s) { if (savedStatus[s.id]) s.status = savedStatus[s.id];});

var all = loadDemoBookings().concat(samples);
var byId = {};
all.forEach(function (b) { byId[b.id] = b;});

function renderStats() {
var c = { "未対応": 0, "対応中": 0, "相談済み": 0, "ご入会": 0};
all.forEach(function (b) { if (c[b.status]!= null) c[b.status]++;});
document.getElementById("statNew").textContent = c["未対応"];
document.getElementById("statDoing").textContent = c["対応中"];
document.getElementById("statDone").textContent = c["相談済み"];
document.getElementById("statJoin").textContent = c["ご入会"];
}

function renderRows() {
rowsEl.innerHTML = all.map(function (b) {
var opts = STATUSES.map(function (s) {
return '<option value="' + s + '"' + (s === b.status? " selected": "") + ">" + s + "</option>";
}).join("");
return "<tr>" +
"<td>" + esc(fmtDate(b.date)) + "<br>" + esc(b.time) + "</td>" +
"<td>" + esc(b.name) + (b.demo? ' <span class="badge">デモ予約</span>': "") + "</td>" +
"<td>" + esc(b.age) + "・" + esc(b.gender) + "</td>" +
"<td>" + esc(b.format) + "</td>" +
'<td><select data-status-for="' + esc(b.id) + '">' + opts + "</select></td>" +
'<td><button class="link-btn" data-detail="' + esc(b.id) + '">詳細を見る</button></td>' +
"</tr>";
}).join("");
}

rowsEl.addEventListener("change", function (ev) {
var sel = ev.target.closest("select[data-status-for]");
if (!sel) return;
var b = byId[sel.getAttribute("data-status-for")];
if (!b) return;
b.status = sel.value;
if (b.demo) {
saveDemoBookings(loadDemoBookings().map(function (x) {
if (x.id === b.id) x.status = b.status;
return x;
}));
} else {
savedStatus[b.id] = b.status;
try { localStorage.setItem(STATUS_KEY, JSON.stringify(savedStatus));} catch (e) {}
}
renderStats();
});

rowsEl.addEventListener("click", function (ev) {
var btn = ev.target.closest("button[data-detail]");
if (!btn) return;
var b = byId[btn.getAttribute("data-detail")];
if (!b) return;
var q = b.q || {};
var item = function (k, val) { return "<dt>" + k + "</dt><dd>" + esc(val || "―") + "</dd>";};
var panel = document.getElementById("detailPanel");
panel.innerHTML =
"<h3>" + esc(b.name) + " 様の詳細" + (b.demo? ' <span class="badge">デモ予約</span>': "") + "</h3>" +
"<dl>" +
item("フリガナ", b.kana) +
item("年齢・性別", b.age + "・" + b.gender) +
item("お住まい", b.area) +
item("メール", b.email) +
item("電話番号", b.phone) +
item("相談日時", fmtDate(b.date) + " " + b.time) +
item("形式", b.format) +
item("対応状況", b.status) +
item("ご相談内容", b.message) +
item("婚活の状況", q.status) +
item("結婚の希望時期", q.timing) +
item("お相手に望むこと", q.partner) +
item("不安や悩み", q.worry) +
item("知ったきっかけ", q.source) +
"</dl>" +
'<p style="margin-top:16px"><button class="link-btn" id="closeDetail">閉じる</button></p>';
panel.style.display = "block";
panel.scrollIntoView({ behavior: "smooth", block: "nearest"});
document.getElementById("closeDetail").addEventListener("click", function () {
panel.style.display = "none";
});
});

renderRows();
renderStats();

var clearBtn = document.getElementById("clearDemo");
if (clearBtn) {
clearBtn.addEventListener("click", function () {
saveDemoBookings([]);
location.reload();
});
}
}
})();
