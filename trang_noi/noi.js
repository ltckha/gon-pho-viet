// Trang riêng của từng nơi: thanh kéo xưa–nay, chạm tên xưa, gửi link. Không thư viện ngoài.
(function () {
  document.addEventListener('input', function (e) { if (e.target.matches('.xn input')) e.target.parentNode.style.setProperty('--v', e.target.value + '%'); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.chip-ten');
    if (b) {
      var hop = b.closest('.chuyen');
      Array.prototype.forEach.call(hop.querySelectorAll('.ten-ct'), function (x) { x.hidden = x.getAttribute('data-tc') !== b.getAttribute('data-tc') || !x.hidden; });
      return;
    }
    var g = e.target.closest('[data-gui]');
    if (!g) return;
    var u = location.origin + location.pathname, bao = function (t) { g.textContent = t; };
    if (navigator.share) navigator.share({ title: document.title, url: u }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { bao('Đã chép link'); }, function () { bao(u); });
    else bao(u);
  });
})();
