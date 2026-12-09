/* nasa-ui.js — phần JS dùng chung của nasa-ui v2 (giống hệt nhau ở mọi app).
   Nạp trong <head> (không defer) để đặt giao diện sáng/tối trước khi vẽ trang.

   - Giao diện: "auto" (theo hệ điều hành) · "light" · "dark".
     Lưu ở khóa localStorage "nasa-ui:theme", DÙNG CHUNG cho mọi công cụ trên
     cùng origin: đổi ở một app thì các app khác cũng theo.
   - Nút chọn: phần tử có data-theme-set="auto|light|dark" (thường nằm trong menu ⋯).
     Mục đang chọn được gắn aria-checked="true".
   - Cập nhật <meta name="theme-color"> theo nền thanh trên. */
(function () {
  "use strict";
  var KEY = "nasa-ui:theme";
  var BAR = { light: "#ffffff", dark: "#171b20" };
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function read() {
    try { var v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : "auto"; }
    catch (e) { return "auto"; }
  }
  function effective(t) { return t === "auto" ? (mq && mq.matches ? "dark" : "light") : t; }

  function syncMeta(t) {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].removeAttribute("media");
      metas[i].setAttribute("content", BAR[effective(t)]);
    }
  }
  function mark(t) {
    var items = document.querySelectorAll("[data-theme-set]");
    for (var i = 0; i < items.length; i++) {
      items[i].setAttribute("role", "menuitemradio");
      items[i].setAttribute("aria-checked", items[i].getAttribute("data-theme-set") === t ? "true" : "false");
    }
  }
  function apply(t) {
    if (t === "light" || t === "dark") root.setAttribute("data-theme", t);
    else root.removeAttribute("data-theme");
    syncMeta(t);
    mark(t);
  }

  apply(read());
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (read() === "auto") syncMeta("auto"); });

  document.addEventListener("DOMContentLoaded", function () {
    apply(read());
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest("[data-theme-set]") : null;
      if (!btn) return;
      var t = btn.getAttribute("data-theme-set");
      try { if (t === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch (e) {}
      apply(t);
    });
  });

  window.NasaUI = { theme: { get: read, set: function (t) { try { if (t === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch (e) {} apply(t); } } };
})();
