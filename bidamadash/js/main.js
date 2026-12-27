(function () {
  var base = document.currentScript.src.replace(/js\/main\.js.*$/, "");
  var root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // スクロール: 空を昼→夕方→夜に、ビー玉を左から右へ
  var roller = document.querySelector(".roller"), waiting = false;
  var ramp = function (v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); };
  function draw() {
    waiting = false;
    var max = root.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    root.style.setProperty("--eve", ramp(p, .3, .48));
    root.style.setProperty("--night", ramp(p, .62, .78));
    var size = roller.offsetWidth, run = root.clientWidth - size - 24, x = 12 + run * p;
    roller.style.setProperty("--x", x + "px");
    // 速く見えるよう、転がる距離よりやや多めに回す
    roller.style.setProperty("--turn", (run * p / (Math.PI * size)) * 360 * 2 + "deg");
    roller.style.setProperty("--yx", p > .8 ? "-40px" : "0px");
  }
  var ask = function () { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  addEventListener("load", ask);
  draw();

  // 見えた時に、ポンと飛び出す
  var pops = document.querySelectorAll("[data-pop]");
  if (still || !("IntersectionObserver" in window)) pops.forEach(function (e) { e.classList.add("in"); });
  else {
    var seen = new IntersectionObserver(function (list) {
      list.filter(function (i) { return i.isIntersecting; }).forEach(function (i, n) {
        i.target.style.setProperty("--d", n * .08 + "s");
        i.target.classList.add("in");
        seen.unobserve(i.target);
      });
    }, { threshold: .15 });
    pops.forEach(function (e) { seen.observe(e); });
  }

  // 24ステージは、見えた時に1枚目から順にぱぱぱっと出す
  var stages = document.querySelector(".stage-grid");
  [].forEach.call(stages.children, function (f, i) { f.style.setProperty("--n", i); });
  if (still || !("IntersectionObserver" in window)) stages.classList.add("in");
  else new IntersectionObserver(function (list, o) {
    if (list.some(function (i) { return i.isIntersecting; })) { stages.classList.add("in"); o.disconnect(); }
  }, { threshold: .25 }).observe(stages);

  // ビー玉を押すと弾んで、だれかが驚く
  var yell = roller.querySelector(".yell");
  var who = [["man", "うわーっ！"], ["cat", "フギャー！"], ["brown_dog", "ワンワン！？"], ["president", "こ、これは会議だ！"], ["flamingo", "バサバサッ！"], ["woman_2", "えぇっ！？"], ["deer", "ピャッ！？"], ["black_cat", "にゃにごと！？"], ["monkey", "バナナじゃない！"]], at = 0;
  // 英語のページの声は、ゲームの英語と同じ
  if (root.lang === "en") ["Whoaaa!", "Hiss!", "Woof?!", "Th-This is a business meeting!", "Flap flap!", "Huh?!", "Eeek?!", "Mew-what?!", "Not a banana!"].forEach(function (s, i) { who[i][1] = s; });
  roller.addEventListener("click", function () {
    var w = who[at++ % who.length];
    yell.querySelector("b").textContent = w[1];
    yell.querySelector("img").src = base + "img/face/" + w[0] + ".webp";
    yell.hidden = false;
    // 右の端では、声の吹き出しが画面からはみ出さないよう左へ寄せる
    var b = yell.querySelector("b"), end = roller.getBoundingClientRect().left + yell.offsetLeft + b.offsetLeft + b.offsetWidth;
    b.style.translate = Math.min(0, root.clientWidth - 8 - end) + "px";
    roller.classList.remove("jump"); void roller.offsetWidth; roller.classList.add("jump");
  });
  roller.addEventListener("animationend", function (e) { if (e.animationName === "jump") { roller.classList.remove("jump"); yell.hidden = true; } });

  // 動画
  var v = document.querySelector(".pv video"), b = document.querySelector(".pv-sound");
  if (still) { v.controls = true; return; }
  b.hidden = false;
  b.addEventListener("click", function () { v.muted = !v.muted; if (!v.muted) v.currentTime = 0; v.play(); });
  v.addEventListener("volumechange", function () { b.textContent = v.muted ? b.dataset.on : b.dataset.off; });
  var p = v.play(); if (p) p.catch(function () { v.controls = true; });
})();
