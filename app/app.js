// DealHound app logic: search, filter by category/store/discount, and sort.
// Reads its starting state from the URL so a view can be shared or screenshotted:
//   ?q=airpods&category=Earbuds&store=Amazon&minDiscount=40&sort=discount

(function () {
  var params = new URLSearchParams(window.location.search);

  var state = {
    q: params.get("q") || "",
    category: params.get("category") || "All",
    store: params.get("store") || "All",
    minDiscount: parseInt(params.get("minDiscount") || "0", 10) || 0,
    sort: params.get("sort") || "discount"
  };

  var SIGNAL_LABEL = {
    "new-low": "New low",
    "strong": "Strong price",
    "routine": "Routine sale",
    "inflated": "Inflated list"
  };

  function discountOf(d) {
    if (!d.usual || d.usual <= 0) return 0;
    return Math.round((1 - d.sale / d.usual) * 100);
  }

  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function checkLabel(iso) {
    var dt = new Date(iso);
    return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function unique(values) {
    var seen = {};
    var out = [];
    values.forEach(function (v) {
      if (!seen[v]) { seen[v] = true; out.push(v); }
    });
    return out;
  }

  var categories = ["All"].concat(unique(DEALS.map(function (d) { return d.category; })));
  var stores = ["All"].concat(unique(DEALS.map(function (d) { return d.store; })));

  var searchBox = document.getElementById("searchBox");
  var categoryChips = document.getElementById("categoryChips");
  var storeFilter = document.getElementById("storeFilter");
  var discountFilter = document.getElementById("discountFilter");
  var sortSelect = document.getElementById("sortSelect");
  var dealGrid = document.getElementById("dealGrid");
  var resultLine = document.getElementById("resultLine");
  var emptyNote = document.getElementById("emptyNote");

  function buildControls() {
    categories.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (state.category === c ? " active" : "");
      b.textContent = c;
      b.setAttribute("data-category", c);
      b.addEventListener("click", function () {
        state.category = c;
        syncControls();
        render();
      });
      categoryChips.appendChild(b);
    });

    stores.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s;
      o.textContent = s === "All" ? "All stores" : s;
      storeFilter.appendChild(o);
    });

    searchBox.value = state.q;
    storeFilter.value = state.store;
    discountFilter.value = String(state.minDiscount);
    sortSelect.value = state.sort;
  }

  function syncControls() {
    searchBox.value = state.q;
    storeFilter.value = state.store;
    discountFilter.value = String(state.minDiscount);
    sortSelect.value = state.sort;
    var chips = categoryChips.querySelectorAll(".chip");
    chips.forEach(function (chip) {
      chip.classList.toggle("active", chip.getAttribute("data-category") === state.category);
    });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = DEALS.filter(function (d) {
      if (state.category !== "All" && d.category !== state.category) return false;
      if (state.store !== "All" && d.store !== state.store) return false;
      if (discountOf(d) < state.minDiscount) return false;
      if (q) {
        var hay = (d.name + " " + d.store + " " + d.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var by = {
      "discount": function (a, b) { return discountOf(b) - discountOf(a); },
      "price-asc": function (a, b) { return a.sale - b.sale; },
      "price-desc": function (a, b) { return b.sale - a.sale; },
      "name": function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; }
    };
    list.sort(by[state.sort] || by.discount);
    return list;
  }

  function card(d) {
    var el = document.createElement("article");
    el.className = "deal-card";

    var top = document.createElement("div");
    top.className = "deal-top";
    var store = document.createElement("span");
    store.className = "store-badge";
    store.textContent = d.store;
    var cat = document.createElement("span");
    cat.className = "category-label";
    cat.textContent = d.category;
    top.appendChild(store);
    top.appendChild(cat);
    el.appendChild(top);

    var name = document.createElement("h3");
    name.className = "deal-name";
    name.textContent = d.name;
    el.appendChild(name);

    var prices = document.createElement("div");
    prices.className = "price-row";
    var sale = document.createElement("span");
    sale.className = "sale-price";
    sale.textContent = money(d.sale);
    var usual = document.createElement("span");
    usual.className = "usual-price";
    usual.textContent = money(d.usual);
    var pct = document.createElement("span");
    pct.className = "discount-badge";
    pct.textContent = "-" + discountOf(d) + "%";
    prices.appendChild(sale);
    prices.appendChild(usual);
    prices.appendChild(pct);
    el.appendChild(prices);

    var sig = document.createElement("span");
    sig.className = "signal signal-" + d.signal;
    sig.textContent = SIGNAL_LABEL[d.signal] || d.signal;
    el.appendChild(sig);

    var note = document.createElement("p");
    note.className = "signal-note";
    note.textContent = d.signalNote;
    el.appendChild(note);

    var meta = document.createElement("p");
    meta.className = "deal-meta";
    meta.textContent = "Checked " + checkLabel(d.checked) + " · Source: ";
    var src = document.createElement("a");
    src.href = d.sourceUrl;
    src.target = "_blank";
    src.rel = "noopener";
    src.textContent = d.source;
    meta.appendChild(src);
    el.appendChild(meta);

    var link = document.createElement("a");
    link.className = "deal-link";
    link.href = d.link;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "View at " + d.store;
    el.appendChild(link);

    return el;
  }

  function render() {
    var list = filtered();
    dealGrid.innerHTML = "";
    list.forEach(function (d) { dealGrid.appendChild(card(d)); });

    var total = DEALS.length;
    resultLine.textContent = list.length === total
      ? "Showing all " + total + " deals, sorted by " + sortSelect.options[sortSelect.selectedIndex].text.toLowerCase() + "."
      : "Showing " + list.length + " of " + total + " deals.";

    emptyNote.hidden = list.length !== 0;

    document.getElementById("statDeals").textContent = total;
    document.getElementById("statStores").textContent = stores.length - 1;
    var best = Math.max.apply(null, DEALS.map(discountOf));
    document.getElementById("statBest").textContent = "-" + best + "%";
  }

  searchBox.addEventListener("input", function () {
    state.q = searchBox.value;
    render();
  });
  storeFilter.addEventListener("change", function () {
    state.store = storeFilter.value;
    render();
  });
  discountFilter.addEventListener("change", function () {
    state.minDiscount = parseInt(discountFilter.value, 10) || 0;
    render();
  });
  sortSelect.addEventListener("change", function () {
    state.sort = sortSelect.value;
    render();
  });

  buildControls();
  render();
})();
