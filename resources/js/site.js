(function () {
    var root = document.documentElement;
    var params = new URLSearchParams(location.search);
    var template = root.dataset.template;
    var DESIGNS = { atlas: 'Atlas · live maps', insight: 'Insight · dashboards', catalog: 'Catalog · data & sources', water: 'Water · rivers & flow', agroforestry: 'Agroforestry · trees & land' };
    var MAX_TAGS = 8;
    var $ = function (sel, el) { return (el || document).querySelector(sel); };
    var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
    function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    $('#design-name').textContent = DESIGNS[template] || DESIGNS.atlas;

    // ---- Design switcher: reload in another design, keeping the open tab and day/night choice
    $$('.design-switch a').forEach(function (a) {
        var d = a.dataset.design;
        if (d === template) a.setAttribute('aria-current', 'page');
        a.addEventListener('click', function (e) {
            e.preventDefault();
            var q = new URLSearchParams(location.search);
            q.set('template', d);
            q.set('mode', root.dataset.mode);
            if (d !== 'atlas') q.delete('phase');
            location.href = location.pathname + '?' + q.toString() + location.hash;
        });
    });

    // ---- Day / night
    var toggle = $('.mode-toggle');
    var modeChosen = !!params.get('mode');
    function syncToggle() {
        toggle.setAttribute('aria-label', root.dataset.mode === 'dark' ? 'Switch to day mode' : 'Switch to night mode');
    }
    toggle.addEventListener('click', function () {
        root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark';
        modeChosen = true;
        if (template !== 'atlas') localStorage.setItem('theme', root.dataset.mode);
        syncToggle();
    });
    syncToggle();

    // ---- Tabs (one section at a time; old hashes still resolve)
    var sections = $$('main > .section');
    var tabs = $$('.tab');
    var ALIASES = { projects: 'startup', resume: 'ai-work' };

    function show(hash, scroll) {
        var id = ALIASES[hash] || hash;
        var target = document.getElementById(id);
        if (!target || sections.indexOf(target) < 0) id = sections[0].id;
        sections.forEach(function (s) { s.hidden = s.id !== id; });
        tabs.forEach(function (t) {
            if (t.dataset.tab === id) t.setAttribute('aria-current', 'page');
            else t.removeAttribute('aria-current');
        });
        if (hash === 'projects') document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
        else if (scroll) {
            var main = $('#content');
            if (main.getBoundingClientRect().top < 0) main.scrollIntoView({ behavior: 'smooth' });
        }
    }
    // Scroll so the section's heading sits just below the sticky tab bar
    function scrollToSection(id) {
        var el = document.getElementById(ALIASES[id] || id);
        if (!el) return;
        var bar = $('.tabs'), off = 16;
        if (bar && getComputedStyle(bar).position === 'sticky' && getComputedStyle(bar).flexDirection !== 'column') off += bar.offsetHeight + (parseFloat(getComputedStyle(bar).top) || 0);
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - off), behavior: reduce ? 'auto' : 'smooth' });
    }
    function goTo(id) {
        history.pushState(null, '', '#' + id);
        show(id, false);
        scrollToSection(id);
    }
    tabs.forEach(function (t) {
        t.addEventListener('click', function (e) {
            e.preventDefault();
            goTo(t.dataset.tab);
        });
    });
    window.addEventListener('popstate', function () { show(location.hash.slice(1), false); });
    show(location.hash.slice(1), false);

    // ---- Experience filters: sector buttons, plus a removable chip for source / data-type filters
    var expBar = $('#work-portfolio .filters');
    var expCards = $$('#work-portfolio [data-filter-grid] .card');
    var expEmpty = $('#work-portfolio .empty');
    function applyFilter(test) {
        var shown = 0;
        expCards.forEach(function (c) {
            var on = test(c);
            c.hidden = !on;
            if (on) shown++;
        });
        expEmpty.hidden = shown > 0;
    }
    function clearExtra() { var x = $('.filter-extra', expBar); if (x) x.remove(); }
    function pressOnly(btn) { $$('.filter', expBar).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); }); }
    expBar.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter');
        if (!btn) return;
        if (btn.classList.contains('filter-extra')) { clearExtra(); btn = $('[data-filter="all"]', expBar); }
        else clearExtra();
        var f = btn.dataset.filter;
        pressOnly(btn);
        applyFilter(function (c) { return f === 'all' || c.dataset.cats.split(' ').indexOf(f) > -1; });
    });
    function filterExperienceBy(label, test) {
        clearExtra();
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'filter filter-extra';
        chip.setAttribute('aria-label', 'Remove filter: ' + label);
        chip.innerHTML = esc(label) + '<span class="x" aria-hidden="true">×</span>';
        expBar.appendChild(chip);
        pressOnly(chip);
        applyFilter(test);
        goTo('work-portfolio');
    }

    // ---- Long tag lists collapse behind "+N more"
    $$('.tags').forEach(function (list) {
        var items = $$('.tag', list);
        if (items.length <= MAX_TAGS + 1) return;
        for (var i = MAX_TAGS; i < items.length; i++) items[i].hidden = true;
        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tag-more';
        btn.textContent = '+' + (items.length - MAX_TAGS) + ' more';
        btn.addEventListener('click', function () {
            items.forEach(function (it) { it.hidden = false; });
            li.remove();
        });
        li.appendChild(btn);
        list.appendChild(li);
    });

    // ---- Earth Engine: SDG coverage counted from each app's data-sdgs
    (function () {
        var box = $('#sdg-cover');
        if (!box) return;
        var NAMES = { 1: 'No Poverty', 2: 'Zero Hunger', 3: 'Good Health', 6: 'Clean Water', 8: 'Decent Work', 9: 'Innovation', 10: 'Reduced Inequalities', 11: 'Sustainable Cities', 12: 'Responsible Production', 13: 'Climate Action', 15: 'Life on Land', 17: 'Partnerships' };
        var n = {};
        $$('.app-card[data-sdgs]').forEach(function (c) { c.dataset.sdgs.split(' ').forEach(function (g) { n[g] = (n[g] || 0) + 1; }); });
        box.innerHTML = '<ul>' + Object.keys(n).sort(function (a, b) { return n[b] - n[a] || a - b; }).map(function (g) {
            return '<li><b>SDG ' + g + '</b><span>' + (NAMES[g] || '') + '</span><em>' + n[g] + (n[g] === 1 ? ' app' : ' apps') + '</em></li>';
        }).join('') + '</ul>';
    })();

    // ---- Shared portfolio facts (read from the cards, so every design stays in sync)
    var allCards = $$('main .card:not(.app-card)');  // Earth Engine apps have their own section, kept out of project stats
    var projectCards = $$('#work-portfolio .card, #startup .card');
    function tagsOf(card, kind) { return $$('.tag-' + kind, card).map(function (t) { return t.textContent.trim(); }); }
    function norm(s) { return s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^postgresql/, ''); }
    function tally(cards, kind) {
        var map = {};
        cards.forEach(function (c) {
            var seen = {};
            tagsOf(c, kind).forEach(function (t) {
                var k = norm(t);
                if (!k || seen[k]) return;
                seen[k] = 1;
                map[k] = map[k] || { label: t, n: 0 };
                map[k].n++;
            });
        });
        return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.n - a.n || a.label.localeCompare(b.label); });
    }
    function endYear(card) {
        var d = $('.meta .date', card);
        var ys = d ? d.textContent.match(/(?:19|20)\d{2}/g) : null;
        return ys ? +ys[ys.length - 1] : null;
    }
    var TYPE_INFO = {};
    $$('.dtypes li').forEach(function (li) { TYPE_INFO[li.dataset.type] = { label: li.textContent.trim(), icon: $('svg', li).outerHTML }; });
    var TYPE_ORDER = ['imagery', 'timeseries', 'vector', 'tabular', 'survey', 'text'];
    var TYPE_NOTE = { imagery: 'Raster', timeseries: 'Temporal', vector: 'Geometry', tabular: 'Indicators', survey: 'Mobile & ODK', text: 'LLM & NLP' };

    // ---- Tooltip for charts
    var tip = null;
    function bindTips(scope) {
        $$('[data-tip]', scope).forEach(function (el) {
            el.addEventListener('mouseenter', function () {
                if (!tip) { tip = document.createElement('div'); tip.className = 'viz-tip'; document.body.appendChild(tip); }
                tip.innerHTML = el.dataset.tip;
                tip.hidden = false;
            });
            el.addEventListener('mousemove', function (e) { tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; });
            el.addEventListener('mouseleave', function () { tip.hidden = true; });
        });
    }

    // ==== INSIGHT: KPI tiles and charts ====
    function buildBoard() {
        var board = $('#board');
        var years = allCards.map(endYear).filter(Boolean);
        var minY = Math.min.apply(null, years), maxY = Math.max.apply(null, years);
        var tech = tally(allCards, 'tech'), data = tally(allCards, 'data');
        var sectors = $$('.filter[data-filter]:not([data-filter="all"])', expBar);
        var kpis = [
            ['Platforms &amp; products', projectCards.length, ''],
            ['AI tools &amp; workflows', $$('#ai-work .card').length, ''],
            ['Years delivering', maxY - minY, minY + '–' + maxY],
            ['Sectors served', sectors.length, ''],
            ['Technologies', tech.length, 'distinct'],
            ['Data sources', data.length, 'named'],
        ];
        var html = '<dl class="kpis">' + kpis.map(function (k) {
            return '<div class="kpi"><dt>' + k[0] + '</dt><dd>' + k[1] + (k[2] ? '<small>' + k[2] + '</small>' : '') + '</dd></div>';
        }).join('') + '</dl><div class="charts">';

        var byYear = {};
        allCards.forEach(function (c) { var y = endYear(c); if (y) byYear[y] = (byYear[y] || 0) + 1; });
        var peak = Math.max.apply(null, Object.keys(byYear).map(function (y) { return byYear[y]; }));
        html += '<section class="panel"><h3 class="panel-title">Work delivered per year</h3><p class="panel-sub">Projects and AI tools, by year completed</p><div class="cols">';
        for (var y = minY; y <= maxY; y++) {
            var n = byYear[y] || 0;
            html += '<div class="col' + (n ? '' : ' is-zero') + '" data-tip="<b>' + y + '</b> · ' + n + (n === 1 ? ' item' : ' items') + '">'
                + (n === peak ? '<b>' + n + '</b>' : '') + '<i style="height:' + Math.max(n / peak * 100, 1.5) + '%"></i><span>' + String(y).slice(2) + '</span></div>';
        }
        html += '</div></section>';

        var maxSec = Math.max.apply(null, sectors.map(function (b) { return +$('span', b).textContent; }));
        html += '<section class="panel"><h3 class="panel-title">Experience by sector</h3><p class="panel-sub">Select a sector to filter the projects</p><div class="hbars">'
            + sectors.map(function (b) {
                var n = +$('span', b).textContent, label = b.firstChild.textContent;
                return '<button type="button" class="hbar" data-sector="' + b.dataset.filter + '" data-tip="<b>' + esc(label) + '</b> · ' + n + ' projects"><span class="lbl">' + esc(label) + '</span><span class="track"><span class="fill" style="width:' + (n / maxSec * 100) + '%"></span></span><span class="val">' + n + '</span></button>';
            }).join('') + '</div></section>';

        var top = tech.slice(0, 8);
        html += '<section class="panel"><h3 class="panel-title">Most-used technologies</h3><p class="panel-sub">Number of projects using each</p><div class="hbars">'
            + top.map(function (t) {
                return '<div class="hbar" data-tip="<b>' + esc(t.label) + '</b> · ' + t.n + ' projects"><span class="lbl">' + esc(t.label) + '</span><span class="track"><span class="fill" style="width:' + (t.n / top[0].n * 100) + '%"></span></span><span class="val">' + t.n + '</span></div>';
            }).join('') + '</div></section>';

        var kinds = [['tech', 'Technology'], ['domain', 'Domain'], ['outcome', 'Outcome'], ['data', 'Data']].map(function (k) {
            return { kind: k[0], label: k[1], n: $$('main .tag-' + k[0]).length };
        });
        var total = kinds.reduce(function (s, k) { return s + k.n; }, 0);
        html += '<section class="panel"><h3 class="panel-title">Skill tags by type</h3><p class="panel-sub">' + total + ' tags across all work</p><div class="stack">'
            + kinds.map(function (k) { return '<i class="tag-' + k.kind + '" style="flex:' + k.n + '" data-tip="<b>' + k.label + '</b> · ' + k.n + ' tags (' + Math.round(k.n / total * 100) + '%)"></i>'; }).join('')
            + '</div><ul class="stack-legend">'
            + kinds.map(function (k) { return '<li><span class="dot tag-' + k.kind + '"></span>' + k.label + '<b>' + k.n + '</b><em>' + Math.round(k.n / total * 100) + '%</em></li>'; }).join('')
            + '</ul></section></div>';

        board.innerHTML = html;
        board.hidden = false;
        bindTips(board);
        $$('[data-sector]', board).forEach(function (b) {
            b.addEventListener('click', function () {
                $('[data-filter="' + b.dataset.sector + '"]', expBar).click();
                goTo('work-portfolio');
            });
        });
    }

    // ==== CATALOG: data types and named sources ====
    var SOURCE_GROUPS = [
        ['Earth observation', ['modis', 'modislst', 'viirs', 'sentinel2', 'landsat8', 'esalandcover']],
        ['Climate & weather', ['chirps', 'ecmwfforecastapi', 'climseries']],
        ['Reference & boundaries', ['geoboundaries', 'geofabrikosm', 'spatialfaoswalim']],
        ['Humanitarian & sector', ['ochahdx', 'swims', 'livestockdata']],
        ['News & media', ['gdeltrssnews']],
    ];
    function buildCatalog() {
        var cat = $('#catalog');
        var html = '<header class="cat-head"><div><p class="eyebrow">Data index</p><h2>Data I work with</h2></div>'
            + '<p>Counts are Experience projects. Select a data type or a source to see them.</p></header><div class="types">';
        TYPE_ORDER.forEach(function (t) {
            if (!TYPE_INFO[t]) return;
            var n = expCards.filter(function (c) { return c.dataset.types.split(' ').indexOf(t) > -1; }).length;
            html += '<button type="button" class="type" data-type="' + t + '">' + TYPE_INFO[t].icon
                + '<b>' + n + '</b><span>' + esc(TYPE_INFO[t].label) + '</span><small>' + TYPE_NOTE[t] + '</small></button>';
        });
        html += '</div><div class="sources">';
        var sources = tally(expCards, 'data');
        var byKey = {};
        sources.forEach(function (s) { byKey[norm(s.label)] = s; });
        var used = {};
        SOURCE_GROUPS.concat([['Other sources', null]]).forEach(function (g) {
            var keys = g[1] || Object.keys(byKey).filter(function (k) { return !used[k]; });
            var items = keys.filter(function (k) { return byKey[k]; });
            if (!items.length) return;
            html += '<div class="src-group"><h3>' + esc(g[0]) + '</h3><ul>' + items.map(function (k) {
                used[k] = 1;
                var s = byKey[k];
                return '<li><button type="button" class="src" data-src="' + k + '"><span>' + esc(s.label) + '</span><em>' + s.n + (s.n === 1 ? ' project' : ' projects') + '</em></button></li>';
            }).join('') + '</ul></div>';
        });
        html += '</div>';
        cat.innerHTML = html;
        cat.hidden = false;
        $$('.type', cat).forEach(function (b) {
            b.addEventListener('click', function () {
                filterExperienceBy(TYPE_INFO[b.dataset.type].label, function (c) { return c.dataset.types.split(' ').indexOf(b.dataset.type) > -1; });
            });
        });
        $$('.src', cat).forEach(function (b) {
            b.addEventListener('click', function () {
                filterExperienceBy('Source: ' + $('span', b).textContent, function (c) {
                    return tagsOf(c, 'data').some(function (t) { return norm(t) === b.dataset.src; });
                });
            });
        });
    }

    // ==== ATLAS: basemap follows the visitor's local time ====
    var PHASES = {
        morning: { label: 'Morning', base: 'topo', mode: 'light', terminator: 0.32, note: 'Esri World Topographic basemap. The shaded area is where it is night right now.' },
        afternoon: { label: 'Afternoon', base: 'imagery', mode: 'light', terminator: 0.4, note: 'Esri World Imagery. The shaded area is where it is night right now.' },
        evening: { label: 'Evening', base: 'imagery', mode: 'dark', terminator: 0.3, note: 'Satellite imagery at golden hour, with the live day / night line.' },
        night: { label: 'Night', base: 'blackmarble', mode: 'dark', terminator: 0, note: 'NASA Black Marble: Earth’s city lights at night (VIIRS).' },
        midnight: { label: 'Midnight', base: 'dark', mode: 'dark', terminator: 0, tz: true, note: 'World time zones (nominal 15° bands) with the time in each right now. Yours is highlighted.' },
    };
    var TIMELINE = [['midnight', '00'], ['night', '01'], ['morning', '05'], ['afternoon', '11'], ['evening', '17']];
    function phaseAt(h) {
        if (h < 1) return 'midnight';
        if (h < 5) return 'night';
        if (h < 11) return 'morning';
        if (h < 17) return 'afternoon';
        if (h < 20) return 'evening';
        return 'night';
    }
    var BASEMAPS = {
        topo: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', { attribution: 'Basemap &copy; Esri and contributors' }],
        dark: ['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { attribution: 'Basemap &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors' }],
        imagery: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' }],
        blackmarble: ['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png', { maxNativeZoom: 8, attribution: 'NASA Earth Observatory / GIBS, VIIRS Black Marble' }],
    };

    function solarTerminator(date) {
        var R2D = 180 / Math.PI, D2R = Math.PI / 180;
        var jd = date.valueOf() / 86400000 + 2440587.5, n = jd - 2451545.0;
        var gst = (18.697374558 + 24.06570982441908 * n) % 24;
        var L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * D2R;
        var lambda = L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
        var T = n / 36525;
        var eps = 23.43929111 - T * (46.836769 / 3600 - T * (0.0001831 / 3600 + T * (0.0020034 / 3600 - T * (0.576e-6 / 3600 - T * 4.34e-8 / 3600))));
        var alpha = Math.atan(Math.cos(eps * D2R) * Math.tan(lambda * D2R)) * R2D;
        var delta = Math.asin(Math.sin(eps * D2R) * Math.sin(lambda * D2R)) * R2D;
        alpha += Math.floor(lambda / 90) * 90 - Math.floor(alpha / 90) * 90;
        var pts = [];
        for (var lng = -180; lng <= 180; lng += 0.5) {
            var ha = (gst + lng / 15) * 15 - alpha;
            pts.push([Math.atan(-Math.cos(ha * D2R) / Math.tan(delta * D2R)) * R2D, lng]);
        }
        var pole = delta < 0 ? 85 : -85;
        pts.unshift([pole, -180]);
        pts.push([pole, 180]);
        return pts;
    }

    function offsetLabel(o) {
        var sign = o < 0 ? '−' : '+', a = Math.abs(o), h = Math.floor(a), m = Math.round((a - h) * 60);
        return 'UTC' + (o === 0 ? '' : sign + h + (m ? ':' + (m < 10 ? '0' : '') + m : ''));
    }
    function hhmm(d) { return (d.getUTCHours() < 10 ? '0' : '') + d.getUTCHours() + ':' + (d.getUTCMinutes() < 10 ? '0' : '') + d.getUTCMinutes(); }

    function buildAtlas() {
        var hud = $('.map-hud');
        var liveMap = $('#live-map');
        hud.hidden = false;
        var forced = PHASES[params.get('phase')] ? params.get('phase') : null;
        var userOffset = -new Date().getTimezoneOffset() / 60;
        var tzName = '';
        try { tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* older browsers */ }
        $('.hud-timeline', hud).innerHTML = TIMELINE.map(function (t) { return '<li data-phase="' + t[0] + '">' + t[1] + ':00<br>' + PHASES[t[0]].label + '</li>'; }).join('');

        var map = null, baseLayer = null, nightLayer = null, nightLine = null, tzLayer = null, current = null;

        function tick() {
            var now = new Date();
            var phase = forced || phaseAt(now.getHours());
            $('.hud-clock', hud).textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            $('.hud-tz', hud).textContent = (tzName ? tzName.replace(/_/g, ' ') + ' · ' : '') + offsetLabel(userOffset);
            if (phase !== current) setPhase(phase);
            if (map) {
                if (nightLayer) {
                    var pts = solarTerminator(now);
                    nightLayer.setLatLngs(pts);
                    nightLine.setLatLngs(pts.slice(1, -1));
                }
                if (tzLayer) tzLayer.eachLayer(function (l) {
                    if (l.options.offset === undefined) return;
                    var t = new Date(now.getTime() + l.options.offset * 3600000);
                    l.setIcon(tzIcon(l.options.offset, t));
                });
            }
        }
        function tzIcon(o, t) {
            var here = Math.round(userOffset) === o;
            return L.divIcon({ className: '', iconSize: [64, 30], iconAnchor: [32, 15], html: '<div class="tz-label' + (here ? ' is-here' : '') + '"><b>' + offsetLabel(o) + '</b>' + hhmm(t) + '</div>' });
        }
        function setPhase(phase) {
            current = phase;
            var p = PHASES[phase];
            root.dataset.phase = phase;
            if (!modeChosen) { root.dataset.mode = p.mode; syncToggle(); }
            $('.hud-phase-name', hud).textContent = p.label;
            $('.hud-basemap', hud).textContent = p.note;
            $$('.hud-timeline li', hud).forEach(function (li) { li.classList.toggle('is-now', li.dataset.phase === phase); });
            if (!map) return;
            if (baseLayer) map.removeLayer(baseLayer);
            var b = BASEMAPS[p.base];
            baseLayer = L.tileLayer(b[0], b[1]).addTo(map);
            if (p.base === 'blackmarble') {
                baseLayer.once('tileerror', function () {
                    map.removeLayer(baseLayer);
                    baseLayer = L.tileLayer(BASEMAPS.dark[0], BASEMAPS.dark[1]).addTo(map);
                });
            }
            if (nightLayer) { map.removeLayer(nightLayer); map.removeLayer(nightLine); nightLayer = null; }
            if (p.terminator) {
                var pts = solarTerminator(new Date());
                nightLayer = L.polygon(pts, { stroke: false, fillColor: '#020617', fillOpacity: p.terminator, interactive: false }).addTo(map);
                nightLine = L.polyline(pts.slice(1, -1), { color: '#fde68a', weight: 1.25, opacity: 0.65, interactive: false }).addTo(map);
            }
            if (tzLayer) { map.removeLayer(tzLayer); tzLayer = null; }
            if (p.tz) {
                tzLayer = L.layerGroup();
                var now = new Date(), small = window.innerWidth < 760;
                for (var o = -12; o <= 12; o++) {
                    var here = Math.round(userOffset) === o;
                    var west = Math.max(o * 15 - 7.5, -180), east = Math.min(o * 15 + 7.5, 180);
                    L.rectangle([[-70, west], [80, east]], {
                        interactive: false, weight: 1,
                        color: here ? '#67e8f9' : 'rgba(255,255,255,0.18)',
                        fillColor: here ? '#67e8f9' : (o % 2 ? '#ffffff' : '#000000'),
                        fillOpacity: here ? 0.16 : (o % 2 ? 0.04 : 0.0),
                    }).addTo(tzLayer);
                    if (!small || o % 2 === 0 || here) {
                        L.marker([small ? 58 : 62, o * 15], { icon: tzIcon(o, new Date(now.getTime() + o * 3600000)), interactive: false, keyboard: false, offset: o }).addTo(tzLayer);
                    }
                }
                tzLayer.addTo(map);
            }
        }

        function initMap() {
            liveMap.hidden = false;
            var small = window.innerWidth < 760;
            map = L.map($('.map-canvas', liveMap), {
                zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false,
                boxZoom: false, keyboard: false, touchZoom: false, tap: false, attributionControl: true,
                worldCopyJump: false, zoomSnap: 0.25, renderer: L.svg({ padding: 1 }),
            });
            map.attributionControl.setPrefix(false);
            map.setView(small ? [8, 18] : [6, -4], small ? 1.75 : (window.innerWidth > 1700 ? 3.25 : 2.75));
            var p = current; current = null; setPhase(p);
        }

        tick();
        setInterval(tick, 30000);

        var css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
        css.crossOrigin = '';
        document.head.appendChild(css);
        var js = document.createElement('script');
        js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        js.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
        js.crossOrigin = '';
        js.onload = initMap;
        document.head.appendChild(js);

        var tucked = false;
        window.addEventListener('scroll', function () {
            var t = window.scrollY > window.innerHeight * 0.6;
            if (t !== tucked) { tucked = t; hud.classList.toggle('is-tucked', t); }
        }, { passive: true });
    }

    // ==== WATER: projects per year drawn as a river hydrograph ====
    function buildWater() {
        var box = $('#feature');
        var byYear = {};
        expCards.forEach(function (c) { var y = endYear(c); if (y) byYear[y] = (byYear[y] || 0) + 1; });
        var ys = Object.keys(byYear).map(Number), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
        var data = [];
        for (var y = minY; y <= maxY; y++) data.push({ y: y, n: byYear[y] || 0 });
        var peak = Math.max.apply(null, data.map(function (d) { return d.n; }));
        var waterBtn = $('[data-filter="water"]', expBar);
        var waterApps = $$('.app-card').filter(function (c) { return c.dataset.sdgs.split(' ').indexOf('6') > -1; }).length;
        box.setAttribute('aria-label', 'Projects delivered per year');
        box.innerHTML = '<header class="feature-head"><h2>Flow of work, ' + minY + ' to ' + maxY + '</h2>'
            + '<p>Projects completed each year, drawn as a river hydrograph. Select a year to see its projects.</p></header>'
            + '<div class="hydro"><svg aria-hidden="true"></svg><div class="hydro-years">'
            + data.map(function (d) {
                return '<button type="button" data-year="' + d.y + '"' + (d.n ? '' : ' disabled') + ' aria-label="' + d.y + ': ' + d.n + (d.n === 1 ? ' project' : ' projects') + '"><b>' + d.n + '</b><span>' + d.y + '</span></button>';
            }).join('') + '</div></div>'
            + '<p class="feature-links"><button type="button" data-go="water">' + $('span', waterBtn).textContent + ' water resources projects</button>'
            + '<button type="button" data-go="apps">' + waterApps + ' Earth Engine apps for clean water (SDG 6)</button></p>';
        box.hidden = false;

        var svg = $('svg', box), buttons = $$('.hydro-years button', box);
        function draw() {
            var w = svg.clientWidth, h = svg.clientHeight;
            if (!w) return;
            var step = w / data.length, top = 34, base = h - 2;
            var pts = data.map(function (d, i) { return [step * (i + 0.5), base - (base - top) * (0.06 + 0.94 * d.n / peak)]; });
            var all = [[0, pts[0][1]]].concat(pts, [[w, pts[pts.length - 1][1]]]);
            // Horizontal control points keep the curve between neighbouring values
            var line = 'M' + all[0].join(',');
            for (var i = 1; i < all.length; i++) {
                var a = all[i - 1], b = all[i], mx = (a[0] + b[0]) / 2;
                line += 'C' + mx + ',' + a[1] + ' ' + mx + ',' + b[1] + ' ' + b[0] + ',' + b[1];
            }
            svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
            svg.innerHTML = '<path class="hydro-fill" d="' + line + 'V' + h + 'H0Z"/><path class="hydro-line" d="' + line + '"/>'
                + pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5"/>'; }).join('');
            buttons.forEach(function (b, i) { $('b', b).style.top = (pts[i][1] - 30) + 'px'; });
        }
        draw();
        window.addEventListener('resize', draw);
        buttons.forEach(function (b) {
            b.addEventListener('click', function () {
                filterExperienceBy('Completed ' + b.dataset.year, function (c) { return endYear(c) === +b.dataset.year; });
            });
        });
        $('[data-go="water"]', box).addEventListener('click', function () { waterBtn.click(); goTo('work-portfolio'); });
        $('[data-go="apps"]', box).addEventListener('click', function () { goTo('earth-engine'); });
    }

    // ==== AGROFORESTRY: planting plan, one canopy per project and one row per sector ====
    function buildAgroforestry() {
        var box = $('#feature');
        var sectors = $$('.filter[data-filter]:not([data-filter="all"])', expBar);
        var size = function (c) { return Math.round(Math.min(34, 14 + $$('.tag', c).length)); };
        box.setAttribute('aria-label', 'Projects by sector');
        box.innerHTML = '<div class="plan">' + sectors.map(function (b) {
            var key = b.dataset.filter;
            return '<div class="plan-row"><button type="button" class="plan-label" data-sector="' + key + '">' + esc(b.firstChild.textContent.trim()) + '</button><div class="plan-trees">'
                + expCards.map(function (c, i) {
                    if (c.dataset.cats.split(' ').indexOf(key) < 0) return '';
                    var t = esc($('.card-title', c).textContent).replace(/"/g, '&quot;'), s = size(c);
                    return '<button type="button" class="tree" data-card="' + i + '" style="--s:' + s + 'px" aria-label="' + t + '" data-tip="' + t.replace(/&/g, '&amp;') + '"></button>';
                }).join('') + '</div></div>';
        }).join('') + '</div><p class="plan-key">Each canopy is a project and each row a sector. Wider canopies carry more skills and tools. Select one to open it.</p>';
        box.hidden = false;
        bindTips(box);
        $$('[data-sector]', box).forEach(function (b) {
            b.addEventListener('click', function () { $('[data-filter="' + b.dataset.sector + '"]', expBar).click(); goTo('work-portfolio'); });
        });
        $$('.tree', box).forEach(function (b) {
            b.addEventListener('click', function () {
                var card = expCards[+b.dataset.card];
                $('[data-filter="all"]', expBar).click();
                history.pushState(null, '', '#work-portfolio');
                show('work-portfolio', false);
                if (tip) tip.hidden = true;
                var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
                card.classList.add('is-picked');
                setTimeout(function () { card.classList.remove('is-picked'); }, 3500);
            });
        });
    }

    if (template === 'water') buildWater();
    if (template === 'agroforestry') buildAgroforestry();
    if (template === 'insight') buildBoard();
    if (template === 'catalog') buildCatalog();
    if (template === 'atlas') buildAtlas();

    // ---- Screenshot galleries
    var lb = $('#lightbox');
    var lbImg = $('.lb-img', lb), lbCaption = $('.lb-caption', lb), lbCounter = $('.lb-counter', lb);
    var lbThumbs = $('.lb-thumbs', lb), lbPrev = $('.lb-prev', lb), lbNext = $('.lb-next', lb);
    var badgeIcon = $('#gallery-badge').innerHTML;
    var shots = [], index = 0, opener = null;

    function render() {
        var s = shots[index];
        lbImg.src = s.src;
        lbImg.alt = s.alt;
        lbCaption.textContent = s.alt;
        lbCounter.textContent = shots.length > 1 ? (index + 1) + ' / ' + shots.length : '';
        lbPrev.hidden = lbNext.hidden = shots.length < 2;
        Array.prototype.forEach.call(lbThumbs.children, function (b, i) { b.setAttribute('aria-current', String(i === index)); });
        [index + 1, index - 1].forEach(function (i) { if (shots[i]) new Image().src = shots[i].src; });
    }
    function go(step) { index = (index + step + shots.length) % shots.length; render(); }
    function open(list, start, from) {
        shots = list; index = start; opener = from;
        lbThumbs.innerHTML = '';
        if (list.length > 1) {
            list.forEach(function (s, i) {
                var b = document.createElement('button');
                b.type = 'button';
                b.setAttribute('aria-label', 'Screenshot ' + (i + 1) + ': ' + s.alt);
                b.innerHTML = '<img alt="" loading="lazy">';
                b.firstChild.src = s.src;
                b.addEventListener('click', function () { index = i; render(); });
                lbThumbs.appendChild(b);
            });
        }
        render();
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        $('.lb-close', lb).focus();
    }
    function close() {
        lb.hidden = true;
        lbImg.removeAttribute('src');
        document.body.style.overflow = '';
        if (opener) opener.focus({ preventScroll: true });
    }

    $$('.card-media').forEach(function (fig) {
        var imgs = $$('img', fig);
        if (!imgs.length) return;
        var list = imgs.map(function (im) { return { src: im.getAttribute('src'), alt: im.alt }; });
        var title = $('.card-title', fig.parentNode).textContent;
        fig.tabIndex = 0;
        fig.setAttribute('role', 'button');
        fig.setAttribute('aria-label', (list.length > 1 ? 'View ' + list.length + ' screenshots: ' : 'View screenshot: ') + title);
        if (list.length > 1) {
            var badge = document.createElement('span');
            badge.className = 'shots-badge';
            badge.innerHTML = badgeIcon + list.length;
            fig.appendChild(badge);
        }
        fig.addEventListener('click', function () { open(list, 0, fig); });
        fig.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(list, 0, fig); }
        });
    });

    lbPrev.addEventListener('click', function () { go(-1); });
    lbNext.addEventListener('click', function () { go(1); });
    $('.lb-close', lb).addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); });
    document.addEventListener('keydown', function (e) {
        if (lb.hidden) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight' && shots.length > 1) go(1);
        else if (e.key === 'ArrowLeft' && shots.length > 1) go(-1);
    });
    var touchX = null;
    lb.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
        if (touchX === null || shots.length < 2) return;
        var dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX = null;
    });
})();
