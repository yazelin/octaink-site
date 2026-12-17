/* 完整故事頁共用：沒有這支也能讀，只補三件事。
   一、被 iframe 內嵌（Larch 片尾卡）或網址帶 ?embed=1 時，收起站頭、外連改開新分頁。
   二、網址錨點指到收合區塊裡時，自動展開。
   三、點圖開燈箱。 */
(function () {
  "use strict";
  var embed = window.self !== window.top || /[?&]embed=1\b/.test(location.search);
  if (embed) {
    document.documentElement.classList.add("embed");
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("href").charAt(0) !== "#") {
        links[i].target = "_blank";
        links[i].rel = "noopener";
      }
    }
    var main = document.getElementById("main");
    if (main) {
      var bar = document.createElement("p");
      bar.className = "embed-bar";
      var a = document.createElement("a");
      a.href = location.href.split("#")[0].replace(/[?&]embed=1\b/, "");
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "在新分頁開啟這一頁";
      bar.appendChild(a);
      main.insertBefore(bar, main.firstChild);
    }
  }
  function openTarget() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    var d = el && el.closest && el.closest("details");
    if (d) { d.open = true; el.scrollIntoView(); }
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();

  // 三、頁面上所有圖點了開燈箱；人物圖用 a.zoom 指的大圖。點任何地方或按 Esc 關掉。沒有 JS 時人物圖連結直接開圖檔。
  var box = null, lastFocus = null;
  function closeZoom() {
    if (!box) return;
    box.remove();
    box = null;
    document.documentElement.classList.remove("zoom-open");
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    if (box || !e.target.closest) return;
    var a = e.target.closest("a.zoom"), src, alt = "";
    if (a) {
      src = a.href;
      var small = a.querySelector("img");
      alt = small ? small.alt : "";
    } else if (e.target.tagName === "IMG" && e.target.closest("#main") && !e.target.closest("a")) {
      // 故事裡其他圖：直接用頁面上那張（已是 1280 寬）
      a = e.target;
      src = a.currentSrc || a.src;
      alt = a.alt;
    } else {
      return;
    }
    e.preventDefault();
    lastFocus = a;
    box = document.createElement("div");
    box.className = "zoom-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", a.getAttribute("aria-label") || "放大圖");
    box.tabIndex = -1;
    var img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    var hint = document.createElement("p");
    hint.textContent = "點任何地方關閉";
    box.appendChild(img);
    box.appendChild(hint);
    box.addEventListener("click", closeZoom);
    document.body.appendChild(box);
    document.documentElement.classList.add("zoom-open");
    box.focus();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeZoom();
  });
})();
