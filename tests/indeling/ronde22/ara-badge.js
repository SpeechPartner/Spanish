  // ---------- Badge verdiend (ronde 22): hij valt van boven in zijn vleugels, een sprongetje, en dan brengt hij hem naar rechts weg ----------
  // Geeft false als het niet kan (minder beweging, Nood); de app toont dan alleen de melding. klaar() komt altijd één keer.
  UIL.BADGE = { groot: 1.55, val: 720, sprong: 760 };
  function badgeHalen(svg, klaar) {
    if (!kan() || nood() || !owl.isConnected) return false;
    var tot = Date.now() + 9000, b = null, gedaan = false;
    function groot(aan) { owl.style.transition = "scale .3s ease-out, translate .3s ease-out"; owl.style.scale = aan ? String(UIL.BADGE.groot) : ""; owl.style.translate = aan ? "0 24px" : ""; if (!aan) owl.style.transition = ""; }
    function weg() { if (b && b.parentNode) b.parentNode.removeChild(b); b = null; groot(false); owl.removeAttribute("data-vangt"); }
    function einde() { if (gedaan) return; gedaan = true; weg(); UIL.badges = (UIL.badges || 0) + 1; UIL.badgeStap = "klaar"; klaar(); }
    function stop() { UIL.bezig = false; owl.removeAttribute("data-vliegt"); if (UIL.stand === "thuis") thuiskomen(); einde(); }
    function na(a, ms, fn) { bijTijd(a, ms, function () { if (nood()) stop(); else fn(); }); }
    (function begin() {
      if (nood()) { einde(); return; }
      if (owl.hasAttribute("data-dans")) owl.removeAttribute("data-dans");   // de badge gaat voor een dansje met veren
      (UIL.regen || []).forEach(clearTimeout); UIL.regen = [];
      if (UIL.stand === "elders" && !UIL.bezig) naarHuis();
      if (UIL.bezig || UIL.stand !== "thuis" || UIL.aanvlieg !== "klaar" || ["data-kop", "data-dans", "data-rekt"].some(function (n) { return owl.hasAttribute(n); })) {
        if (Date.now() > tot) { einde(); return; }
        setTimeout(begin, 250); return;
      }
      if (owl.hasAttribute("data-slaapt")) wakker();
      kijkReset(); wolkWeg(); owl.removeAttribute("data-poetst"); owl.removeAttribute("data-wappert");
      var r = losmaken(); UIL.bezig = true; UIL.badgeStap = "valt"; groot(true); owl.setAttribute("data-vangt", "1"); setMood("happy", 1600);
      if (window.ARA3D) window.ARA3D.kijk(0, 0);
      b = document.createElement("div"); b.className = "ara-badge"; b.setAttribute("aria-hidden", "true"); b.innerHTML = svg; owl.appendChild(b);
      var hoog = -(r.bottom + 90) / UIL.BADGE.groot, val = null;
      try { val = b.animate([{ transform: "translate(-50%," + hoog.toFixed(0) + "px) rotate(-40deg)", easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "translate(-50%,4px) rotate(8deg)", offset: .86, easing: "ease-out" }, { transform: "translate(-50%,0) rotate(0deg)" }], { duration: UIL.BADGE.val, fill: "backwards" }); } catch (e) {}
      na(val, UIL.BADGE.val - 20, function () {
        UIL.badgeStap = "springt"; var sp = null;
        try { sp = owl.animate([{ transform: "scale(1,1)" }, { transform: "scale(1.14,.84) translateY(5px)", offset: .16, easing: "ease-out" }, { transform: "scale(.95,1.08) translateY(-13px)", offset: .48, easing: "ease-in" }, { transform: "scale(1.1,.88) translateY(3px)", offset: .8 }, { transform: "scale(1,1)" }], { duration: UIL.BADGE.sprong }); } catch (e) {}
        na(sp, UIL.BADGE.sprong - 20, function () {
          UIL.badgeStap = "brengt"; owl.removeAttribute("data-vangt"); var kans = UIL.VEERKANS; UIL.VEERKANS = 0;
          vlieg(vluchtPlan("badge", r, window.innerWidth, window.innerHeight), function () { thuiskomen(); einde(); }); UIL.VEERKANS = kans;
          // rechts uit beeld: de badge is bezorgd; hij komt gewoon en zonder badge terug
          (function kijk() {
            if (gedaan) return; var q = owl.getBoundingClientRect();
            if (b && q.left > window.innerWidth) { UIL.badgeStap = "bezorgd"; b.parentNode.removeChild(b); b = null; }
            if (!b && q.right < 0) { groot(false); return; }   // pas aan de linkerkant weer gewoon van grootte
            requestAnimationFrame(kijk);
          })();
        });
      });
    })();
    return true;
  }
  UIL.badgeHalen = badgeHalen;
  window.SP_MASCOTTE = { antwoord: antwoord, badge: badgeHalen };
