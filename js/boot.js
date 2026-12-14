// Runs before the first paint (a classic script, not a module): SEAGAL's skin, Swedish and an imported
// list's palette go on the root element now, so the page never flashes the wrong colors or language.
// The page is on the screen before the app has started, and on a slow connection that can be several
// seconds: so the masthead is already the size it will be, and a tap on the envelope's button is kept.
(function () {
  var root = document.documentElement;
  // The address may ask for another page than Tonight. That page's code is fetched when the app starts
  // (js/main.js); until it is in place the page shows the app's frame, not Tonight for a blink (css/base.css).
  var asked = location.hash.slice(1);
  if (/^(station|journeys|club|library|stats|diary|paper|academy|map|horses|settings)$/.test(asked)) root.dataset.page = asked;
  // A tap on the envelope's button before anything answers it: the button shows it was pressed
  // (css/tonight.css), and js/main.js opens the envelope as soon as the app is up.
  document.addEventListener("click", function early(e) {
    if (window.kuvert) return document.removeEventListener("click", early);
    if (e.target && e.target.closest && e.target.closest("#drawBtn")) root.dataset.early = "draw";
  });
  // After midnight Tonight asks whether it is time for bed (js/views/evening.js). The line has its place
  // from the first paint (css/tonight.css), so it doesn't push the page down when the app arrives.
  if (new Date().getHours() < 4) root.dataset.late = "";
  try {
    var seagal = localStorage.getItem("kuvert:mode") === "seagal";
    var giga = localStorage.getItem("kuvert:mode") === "giga";
    // Someone who has been before gets the smaller masthead from the first paint (js/views/evening.js
    // decides for certain once the app is up).
    if (seagal || localStorage.getItem("kuvert:welcomed")) root.setAttribute("data-returning", "");
    if (seagal) {
      delete root.dataset.late; // nobody at the depot is sent to bed
      root.dataset.mode = "seagal";
      root.dataset.oneDoor = ""; // and there are no rematches there (below)
      // Its stylesheet is linked just above this script, not applied: applied now, it is part of the first paint.
      var skin = document.getElementById("css-seagal");
      if (skin) skin.media = "all";
      return;
    }
    // Swedish: the page stays hidden until main.js has translated it (css/base.css), so it never
    // flashes English first.
    // GIGA, the other hidden skin (js/fun/giga.js): its sheet is part of the first paint too. It speaks
    // English only, like SEAGAL, and keeps the list, the doors and everything else as they are.
    if (giga) {
      root.dataset.mode = "giga";
      var marble = document.getElementById("css-giga");
      if (marble) marble.media = "all";
    }
    if (!giga && localStorage.getItem("kuvert:lang") === "sv") {
      root.lang = "sv";
      root.dataset.lang = "sv";
      // The dictionary and the titles are fetched only in Swedish (js/i18n/index.js, titles.js): asked for
      // now, they are on their way with the rest instead of after it. tests/unit/start.test.mjs holds this
      // list to what those files import.
      var swedish = ["js/i18n/sv.js", "js/i18n/journeys.js", "js/i18n/sv-more.js", "js/i18n/titles-sv.js"];
      for (var i = 0; i < swedish.length; i++) {
        var link = document.createElement("link");
        link.rel = "modulepreload";
        link.href = swedish[i];
        document.head.appendChild(link);
      }
    }
    var active = localStorage.getItem("kuvert:activeList");
    var def = active && active !== "builtin" ? JSON.parse(localStorage.getItem("kuvert:lists") || "{}")[active] : null;
    // Under the envelope's button stand two doors, the station's and the rematch's, from the first paint
    // (index.html). Where the app will have only the station's, so has the first paint (css/tonight.css): at
    // the depot (above), on a list with no winners and nominees, and while a rematch is under way, which has
    // a note of its own. js/main.js decides for certain once the app is up, and takes this off.
    // (A list that has gone, or holds no films, is the built-in one: js/data/lists.js.)
    var own = def && Array.isArray(def.films) && def.films.length ? def : null;
    if (localStorage.getItem("kuvert:rematch:" + (own ? own.id : "builtin")) || (own && !own.shelves)) root.dataset.oneDoor = "";
    if (def && /^[a-z]+$/.test(def.palette || "") && def.palette !== "kuvert") root.dataset.palette = def.palette;
  } catch (e) {}
})();
