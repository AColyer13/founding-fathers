(function () {
  "use strict";

  var state = {
    data: null,
    pagesBySlug: {},
    query: "",
    founder: "",
    theme: "",
    category: "",
  };

  var main = document.getElementById("main");
  var searchInput = document.getElementById("search-input");
  var searchForm = document.getElementById("search-form");
  var filterBar = document.getElementById("filter-bar");
  var founderSelect = document.getElementById("filter-founder");
  var themeSelect = document.getElementById("filter-theme");
  var categorySelect = document.getElementById("filter-category");
  var clearFilters = document.getElementById("clear-filters");

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pageHref(slug) {
    return "#/page/" + slug;
  }

  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw || raw === "/") return { name: "home" };
    var parts = raw.split("?");
    var path = parts[0].replace(/\/+$/, "") || "/";
    var params = new URLSearchParams(parts[1] || "");
    var segs = path.split("/").filter(Boolean);
    if (segs[0] === "search") {
      return { name: "search", q: params.get("q") || decodeURIComponent(segs[1] || "") };
    }
    if (segs[0] === "page" && segs[1]) return { name: "page", slug: segs[1] };
    if (segs[0] === "pairing" && segs[1]) return { name: "pairing", slug: segs[1] };
    if (segs[0] === "founder" && segs[1]) return { name: "founder", slug: segs[1] };
    if (segs[0] === "theme" && segs[1]) return { name: "theme", slug: segs[1] };
    if (segs[0] === "source" && segs[1]) return { name: "page", slug: segs[1] };
    if (["pairings", "founders", "themes", "sources", "catalog", "method"].indexOf(segs[0]) !== -1) {
      return { name: segs[0] };
    }
    return { name: "missing", path: path };
  }

  function setNav(route) {
    var map = {
      home: "#/",
      pairings: "#/pairings",
      pairing: "#/pairings",
      founders: "#/founders",
      founder: "#/founders",
      themes: "#/themes",
      theme: "#/themes",
      sources: "#/sources",
      catalog: "#/catalog",
      method: "#/method",
      page: "#/catalog",
      search: "#/search",
    };
    var current = map[route.name] || "";
    document.querySelectorAll(".site-nav a").forEach(function (link) {
      if (link.getAttribute("href") === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function showFilters(route) {
    var on = ["home", "sources", "catalog", "search", "themes", "founders", "pairings"].indexOf(route.name) !== -1;
    filterBar.hidden = !on;
  }

  function matchesFilters(item) {
    if (state.founder && (!item.founders || item.founders.indexOf(state.founder) === -1)) return false;
    if (state.theme && (!item.themes || item.themes.indexOf(state.theme) === -1) && item.slug !== state.theme) {
      return false;
    }
    if (state.category) {
      var category = item.category || item.kind;
      if (category !== state.category) return false;
    }
    return true;
  }

  function searchPages(query) {
    var q = query.trim().toLowerCase();
    var pages = state.data.pages.filter(matchesFilters);
    if (!q) return pages;
    return pages.filter(function (page) {
      return (
        page.title.toLowerCase().indexOf(q) !== -1 ||
        page.summary.toLowerCase().indexOf(q) !== -1 ||
        page.text.toLowerCase().indexOf(q) !== -1 ||
        page.slug.indexOf(q) !== -1
      );
    });
  }

  function badge(status) {
    if (!status) return "";
    var cls = "badge";
    if (status.indexOf("KEEP") !== -1) cls += " keep";
    if (status.indexOf("DROP") !== -1) cls += " drop";
    if (status.indexOf("CONTESTED") !== -1) cls += " contest";
    return '<span class="' + cls + '">' + escapeHtml(status) + "</span>";
  }

  function card(item, href, kicker) {
    return (
      '<article class="card">' +
      '<a class="cover" href="' +
      href +
      '">' +
      '<div class="card-kicker">' +
      escapeHtml(kicker) +
      "</div>" +
      "<h3>" +
      escapeHtml(item.title) +
      "</h3>" +
      "<p>" +
      escapeHtml(item.summary || item.dek || "") +
      "</p>" +
      "</a></article>"
    );
  }

  function renderHome() {
    var data = state.data;
    var pairings = data.pairings
      .map(function (pairing) {
        return card(
          { title: pairing.title, summary: pairing.dek },
          "#/pairing/" + pairing.slug,
          "Question " + pairing.question
        );
      })
      .join("");
    var founders = data.founders
      .map(function (founder) {
        return card(founder, "#/founder/" + founder.slug, "Founder");
      })
      .join("");
    var later = data.laterEvents
      .map(function (event) {
        return card(event, pageHref(event.slug), "Later instrument");
      })
      .join("");
    main.innerHTML =
      '<section class="hero">' +
      '<p class="kicker">Founders &amp; After</p>' +
      "<h1>What they wrote, set beside what followed.</h1>" +
      '<p class="lede">' +
      escapeHtml(data.meta.tagline) +
      "</p>" +
      '<p class="method-note">' +
      escapeHtml(data.meta.method) +
      "</p>" +
      "</section>" +
      '<section class="section"><h2>Eight pairings</h2><div class="pairing-grid">' +
      pairings +
      "</div></section>" +
      '<section class="section"><h2>The named founders</h2><div class="founder-grid">' +
      founders +
      "</div></section>" +
      '<section class="section"><h2>Later instruments</h2><div class="card-grid">' +
      later +
      "</div></section>";
  }

  function renderPairings() {
    var items = state.data.pairings.filter(function (pairing) {
      if (state.founder && pairing.founders.indexOf(state.founder) === -1) return false;
      if (state.theme && pairing.themes.indexOf(state.theme) === -1) return false;
      return true;
    });
    main.innerHTML =
      '<header class="page-head"><p class="kicker">Side by side</p><h1>Pairings</h1>' +
      '<p class="dek">Each pairing keeps the founder text and the later instrument as separate documents.</p></header>' +
      (items.length
        ? '<div class="pairing-grid">' +
          items
            .map(function (pairing) {
              return card(
                { title: pairing.title, summary: pairing.dek },
                "#/pairing/" + pairing.slug,
                "Question " + pairing.question
              );
            })
            .join("") +
          "</div>"
        : '<p class="empty">No pairings match these filters.</p>');
  }

  function passageHtml(passage) {
    return (
      '<article class="quote-card"><blockquote>' +
      escapeHtml(passage.text) +
      "</blockquote>" +
      '<div class="quote-meta">' +
      (passage.claimId ? "<span>" + escapeHtml(passage.claimId) + "</span>" : "") +
      (passage.kind === "keep" ? '<span class="badge keep">Keep from opened text</span>' : "") +
      (passage.locator ? "<span>" + escapeHtml(passage.locator) + "</span>" : "") +
      '<a href="' +
      pageHref(passage.source) +
      '">' +
      escapeHtml(passage.sourceTitle) +
      "</a></div></article>"
    );
  }

  function renderPairing(slug) {
    var pairing = state.data.pairings.filter(function (item) {
      return item.slug === slug;
    })[0];
    if (!pairing) {
      renderMissing(slug);
      return;
    }
    var withheld = pairing.withheld
      .map(function (passage) {
        return (
          "<li><strong>" +
          escapeHtml(passage.claimId || "Drop") +
          ".</strong> " +
          escapeHtml(passage.text) +
          "</li>"
        );
      })
      .join("");
    main.innerHTML =
      '<header class="page-head pairing-head"><p class="kicker">Question ' +
      pairing.question +
      "</p><h1>" +
      escapeHtml(pairing.title) +
      '</h1><p class="dek">' +
      escapeHtml(pairing.dek) +
      '</p><div class="meta-row">' +
      pairing.founders
        .map(function (founder) {
          var person = state.data.founders.filter(function (item) { return item.slug === founder; })[0];
          return '<a class="chip" href="#/founder/' + founder + '">' + escapeHtml(person ? person.name : founder) + "</a>";
        })
        .join("") +
      pairing.themes
        .map(function (theme) {
          return '<a class="chip" href="#/theme/' + theme + '">' + escapeHtml(theme.replace(/-/g, " ")) + "</a>";
        })
        .join("") +
      '<a class="chip" href="' +
      pageHref(pairing.slug) +
      '">Open synthesis</a></div></header>' +
      '<div class="split">' +
      '<section class="split-col"><p class="kicker">' +
      escapeHtml(pairing.left.kicker) +
      "</p><h2>" +
      escapeHtml(pairing.left.heading) +
      "</h2>" +
      pairing.left.passages.map(passageHtml).join("") +
      '<p class="source-links">' +
      pairing.left.sources
        .map(function (source) {
          return '<a href="' + pageHref(source) + '">Read ' + escapeHtml(state.pagesBySlug[source].title) + "</a>";
        })
        .join("") +
      "</p></section>" +
      '<section class="split-col"><p class="kicker">' +
      escapeHtml(pairing.right.kicker) +
      "</p><h2>" +
      escapeHtml(pairing.right.heading) +
      "</h2>" +
      pairing.right.passages.map(passageHtml).join("") +
      '<p class="source-links">' +
      pairing.right.sources
        .map(function (source) {
          return '<a href="' + pageHref(source) + '">Read ' + escapeHtml(state.pagesBySlug[source].title) + "</a>";
        })
        .join("") +
      "</p></section></div>" +
      (withheld
        ? '<section class="withheld"><h2>Not kept</h2><p>These sentences were dropped as missing from the opened text, as editorial notes, or as inferences about what a founder would have thought.</p><ul>' +
          withheld +
          "</ul></section>"
        : "");
  }

  function renderList(title, kicker, dek, items, hrefFor, labelFor) {
    var filtered = items.filter(matchesFilters);
    main.innerHTML =
      '<header class="page-head"><p class="kicker">' +
      escapeHtml(kicker) +
      "</p><h1>" +
      escapeHtml(title) +
      '</h1><p class="dek">' +
      escapeHtml(dek) +
      "</p></header>" +
      (filtered.length
        ? '<div class="card-grid">' +
          filtered
            .map(function (item) {
              return card(item, hrefFor(item), labelFor(item));
            })
            .join("") +
          "</div>"
        : '<p class="empty">Nothing in this view matches the current search and filters.</p>');
  }

  function renderFounders() {
    renderList(
      "Founders",
      "Named authors",
      "The wiki files claims under the person who wrote the cited text, or who is named in a later instrument.",
      state.data.founders.map(function (founder) {
        return {
          title: founder.title,
          summary: founder.role,
          slug: founder.slug,
          founders: [founder.slug],
          themes: [],
          category: "entity",
          kind: "entity",
        };
      }),
      function (item) {
        return "#/founder/" + item.slug;
      },
      function () {
        return "Founder";
      }
    );
  }

  function renderFounder(slug) {
    var founder = state.data.founders.filter(function (item) {
      return item.slug === slug;
    })[0];
    var page = state.pagesBySlug[slug];
    if (!founder || !page) {
      renderMissing(slug);
      return;
    }
    var writings = founder.writings
      .map(function (writing) {
        var item = state.pagesBySlug[writing];
        return card(item, pageHref(writing), "Founder writing");
      })
      .join("");
    var pairings = founder.pairings
      .map(function (pairingSlug) {
        var pairing = state.data.pairings.filter(function (item) {
          return item.slug === pairingSlug;
        })[0];
        return card(
          { title: pairing.title, summary: pairing.dek },
          "#/pairing/" + pairing.slug,
          "Question " + pairing.question
        );
      })
      .join("");
    main.innerHTML =
      '<header class="page-head"><p class="kicker">Founder</p><h1>' +
      escapeHtml(founder.title) +
      '</h1><p class="dek">' +
      escapeHtml(founder.role) +
      "</p></header>" +
      '<section class="section"><h2>Pairings</h2><div class="pairing-grid">' +
      pairings +
      "</div></section>" +
      '<section class="section"><h2>Writings in the file</h2><div class="card-grid">' +
      writings +
      "</div></section>" +
      '<article class="wiki-article">' +
      page.html +
      "</article>";
  }

  function renderThemes() {
    renderList(
      "Themes",
      "Recurring ideas",
      "Each theme gathers the founder sentences and later instruments filed under one idea.",
      state.data.themes.map(function (theme) {
        return {
          title: theme.title,
          summary: theme.summary,
          slug: theme.slug,
          founders: theme.founders,
          themes: [theme.slug],
          category: "concept",
          kind: "concept",
        };
      }),
      function (item) {
        return "#/theme/" + item.slug;
      },
      function () {
        return "Theme";
      }
    );
  }

  function renderTheme(slug) {
    var page = state.pagesBySlug[slug];
    if (!page || page.kind !== "concept") {
      renderMissing(slug);
      return;
    }
    var related = state.data.pages.filter(function (item) {
      return item.slug !== slug && item.themes.indexOf(slug) !== -1;
    });
    main.innerHTML =
      '<header class="page-head"><p class="kicker">Theme</p><h1>' +
      escapeHtml(page.title) +
      '</h1><p class="dek">' +
      escapeHtml(page.summary) +
      "</p></header>" +
      '<article class="wiki-article">' +
      page.html +
      "</article>" +
      '<section class="section"><h2>Related pages</h2><div class="card-grid">' +
      related
        .slice(0, 12)
        .map(function (item) {
          return card(item, pageHref(item.slug), item.kind);
        })
        .join("") +
      "</div></section>";
  }

  function renderSources() {
    var sources = state.data.pages.filter(function (page) {
      return page.kind === "source";
    });
    renderList(
      "Sources",
      "Primary documents",
      "Founder writings, later instruments, and the newspapers and letters used to check dates and printings.",
      sources,
      function (item) {
        return pageHref(item.slug);
      },
      function (item) {
        if (item.category === "founder-writing") return "Founder writing";
        if (item.category === "later-instrument") return "Later instrument";
        return "Documentary record";
      }
    );
  }

  function renderCatalog() {
    renderList(
      "Catalog",
      "Wiki pages",
      "Every source, theme, person, and synthesis in the documentary wiki.",
      state.data.pages,
      function (item) {
        return pageHref(item.slug);
      },
      function (item) {
        return item.kind;
      }
    );
  }

  function renderSearch(query) {
    state.query = query || "";
    searchInput.value = state.query;
    var results = searchPages(state.query);
    main.innerHTML =
      '<header class="page-head"><p class="kicker">Search</p><h1>Results</h1>' +
      '<p class="search-summary">' +
      results.length +
      " page" +
      (results.length === 1 ? "" : "s") +
      (state.query ? " for “" + escapeHtml(state.query) + "”" : "") +
      ".</p></header>" +
      (results.length
        ? '<div class="card-grid">' +
          results
            .map(function (item) {
              return card(item, pageHref(item.slug), item.kind);
            })
            .join("") +
          "</div>"
        : '<p class="empty">No pages match that search.</p>');
  }

  function renderPage(slug) {
    var page = state.pagesBySlug[slug];
    if (!page) {
      renderMissing(slug);
      return;
    }
    var related = page.links
      .map(function (link) {
        return state.pagesBySlug[link];
      })
      .filter(Boolean)
      .slice(0, 16);
    main.innerHTML =
      '<header class="page-head"><p class="kicker">' +
      escapeHtml(page.kind) +
      "</p><h1>" +
      escapeHtml(page.title) +
      '</h1><p class="dek">' +
      escapeHtml(page.summary) +
      '</p><div class="meta-row">' +
      badge(page.evidenceStatus) +
      '<span class="badge">' +
      escapeHtml(page.category.replace(/-/g, " ")) +
      "</span>" +
      page.founders
        .map(function (founder) {
          var person = state.data.founders.filter(function (item) { return item.slug === founder; })[0];
          return '<a class="chip" href="#/founder/' + founder + '">' + escapeHtml(person ? person.name : founder) + "</a>";
        })
        .join("") +
      "</div></header>" +
      '<article class="wiki-article">' +
      page.html +
      "</article>" +
      (related.length
        ? '<section class="section"><h2>Linked pages</h2><ul class="related-list">' +
          related
            .map(function (item) {
              return '<li><a class="chip" href="' + pageHref(item.slug) + '">' + escapeHtml(item.title) + "</a></li>";
            })
            .join("") +
          "</ul></section>"
        : "");
  }

  function renderMethod() {
    main.innerHTML =
      '<header class="page-head"><p class="kicker">Method</p><h1>How this edition reads</h1></header>' +
      '<article class="wiki-article">' +
      "<p>The research brief asks for exact sentences from named primary texts, then for the later public instrument on the same subject. A sentence of the form “this founder would have supported or opposed that later event” is an inference. Those inferences are filed as dropped, even when the quotations they rest on are kept as separate rows.</p>" +
      "<p>The eight pairings follow the eight questions in the brief: alliances, public credit, slavery, faction and party, judicial duty, executive energy, the wall of separation, and Article V with Jefferson’s generation rule.</p>" +
      "<p>Wiki pages keep their evidence labels. A legacy status of kept is not a new KEEP. Contested dates and wordings stay visible on both sides. The catalog is the wiki index, rendered without the internal research log.</p>" +
      '<p><a href="#/catalog">Open the catalog</a> · <a href="#/pairings">Open the pairings</a></p>' +
      "</article>";
  }

  function renderMissing(slug) {
    main.innerHTML =
      '<header class="page-head"><p class="kicker">Missing</p><h1>That page is not in this edition</h1>' +
      "<p class=\"dek\">No wiki page matches <code>" +
      escapeHtml(slug || "") +
      "</code>.</p>" +
      '<p><a href="#/catalog">Return to the catalog</a></p></header>';
  }

  function render() {
    if (!state.data) return;
    var route = parseHash();
    setNav(route);
    showFilters(route);
    if (route.name === "home") renderHome();
    else if (route.name === "pairings") renderPairings();
    else if (route.name === "pairing") renderPairing(route.slug);
    else if (route.name === "founders") renderFounders();
    else if (route.name === "founder") renderFounder(route.slug);
    else if (route.name === "themes") renderThemes();
    else if (route.name === "theme") renderTheme(route.slug);
    else if (route.name === "sources") renderSources();
    else if (route.name === "catalog") renderCatalog();
    else if (route.name === "search") renderSearch(route.q || state.query);
    else if (route.name === "page") renderPage(route.slug);
    else if (route.name === "method") renderMethod();
    else renderMissing(route.path);
    document.title =
      route.name === "home"
        ? "Founders & After"
        : (main.querySelector("h1") ? main.querySelector("h1").textContent + " · " : "") + "Founders & After";
    main.focus({ preventScroll: true });
  }

  function fillFilters() {
    state.data.founders.forEach(function (founder) {
      var option = document.createElement("option");
      option.value = founder.slug;
      option.textContent = founder.name;
      founderSelect.appendChild(option);
    });
    state.data.themes.forEach(function (theme) {
      var option = document.createElement("option");
      option.value = theme.slug;
      option.textContent = theme.title;
      themeSelect.appendChild(option);
    });
  }

  function syncFilterState() {
    state.founder = founderSelect.value;
    state.theme = themeSelect.value;
    state.category = categorySelect.value;
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var q = searchInput.value.trim();
    location.hash = q ? "#/search?q=" + encodeURIComponent(q) : "#/search";
  });

  searchInput.addEventListener("input", function () {
    var q = searchInput.value.trim();
    if (parseHash().name === "search" || q.length >= 2) {
      location.hash = q ? "#/search?q=" + encodeURIComponent(q) : "#/search";
    }
  });

  [founderSelect, themeSelect, categorySelect].forEach(function (el) {
    el.addEventListener("change", function () {
      syncFilterState();
      render();
    });
  });

  clearFilters.addEventListener("click", function () {
    founderSelect.value = "";
    themeSelect.value = "";
    categorySelect.value = "";
    syncFilterState();
    render();
  });

  window.addEventListener("hashchange", render);

  fetch("./data/site.json")
    .then(function (response) {
      if (!response.ok) throw new Error("Could not load site data");
      return response.json();
    })
    .then(function (data) {
      state.data = data;
      data.pages.forEach(function (page) {
        state.pagesBySlug[page.slug] = page;
      });
      fillFilters();
      if (!location.hash) location.hash = "#/";
      render();
    })
    .catch(function (error) {
      main.innerHTML = '<p class="empty">' + escapeHtml(error.message) + "</p>";
    });
})();
