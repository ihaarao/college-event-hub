/* recommendations.js — improved for diversity + search-history + accurate counts
   Overwrites previous recommendations.js. Safe & client-side only.
   Uses localStorage keys: ceh_users, ceh_regs, ceh_events, ceh_search_history
*/
(function() {
    'use strict';

    /* ---------- Helpers ---------- */
    function safeGet(key, def) {
        try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(def)); } catch (e) { return def; }
    }

    function safeSet(key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    function esc(s) { if (s == null) return ''; return String(s).replace(/[&<>"'`=\/]/g, function(ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[ch]; }); }

    function nowTs() { return Date.now(); }

    function toLowerTrim(s) { return s ? String(s).toLowerCase().trim() : ''; }

    function splitWords(s) {
        if (!s) return [];
        return String(s).toLowerCase().split(/\W+/).filter(Boolean).map(function(w) { return w.trim(); });
    }

    function isFutureDateStr(dStr) {
        if (!dStr) return false;
        var parsed = Date.parse(dStr);
        if (!isNaN(parsed)) return parsed >= Date.now();
        // fallback: check year
        var m = dStr.match(/(\d{4})/);
        if (!m) return false;
        return Number(m[1]) >= new Date().getFullYear();
    }

    /* ---------- DOM refs ---------- */
    var info = document.getElementById('recInfo');
    var grid = document.getElementById('recGrid');
    var emptyBox = document.getElementById('recEmpty');
    var searchInput = document.getElementById('recSearch');
    var refreshBtn = document.getElementById('recRefresh');

    /* Guard: only students (ceh_users) */
    var cur = localStorage.getItem('ceh_current') || null;
    var users = safeGet('ceh_users', {});
    if (!cur || !users[cur]) {
        if (info) info.innerHTML = 'Please <a href="login.html" style="color:inherit;text-decoration:underline;">log in as a student</a> to see personalized recommendations.';
        if (grid) grid.innerHTML = '';
        if (emptyBox) emptyBox.classList.remove('hidden');
        return;
    }

    /* Build user profile: interests, registered categories/keywords, search history */
    var user = users[cur] || {};
    var interests = (Array.isArray(user.interests) ? user.interests.slice() : []).map(toLowerTrim).filter(Boolean);
    var regs = safeGet('ceh_regs', {});
    var events = safeGet('ceh_events', {});
    var userRegs = (regs[cur] || []).slice();

    // collect keywords and categories from registrations
    var regCategories = {},
        regKeywords = {};
    userRegs.forEach(function(r) {
        try {
            var ev = null;
            if (typeof r === 'string') ev = events[r] || null;
            else if (r.eventId) ev = events[r.eventId] || null;
            else ev = null;
            if (ev) {
                var cat = toLowerTrim(ev.category || '');
                if (cat) regCategories[cat] = (regCategories[cat] || 0) + 1;
                splitWords(ev.title + ' ' + ev.description).forEach(function(word) { if (word.length > 2) regKeywords[word] = (regKeywords[word] || 0) + 1; });
            } else {
                if (r.eventTitle) splitWords(r.eventTitle).forEach(function(word) { if (word.length > 2) regKeywords[word] = (regKeywords[word] || 0) + 1; });
                if (r.category) regCategories[toLowerTrim(r.category)] = (regCategories[toLowerTrim(r.category)] || 0) + 1;
            }
        } catch (e) {}
    });

    // incorporate search history as signals
    var searchHistory = safeGet('ceh_search_history', []); // array of strings
    // create searchKeywords map
    var searchKeywords = {};
    searchHistory.forEach(function(q) {
        splitWords(q).forEach(function(w) { if (w.length > 2) searchKeywords[w] = (searchKeywords[w] || 0) + 1; });
    });

    // fuse all signals into a profileKeywords list (dedup)
    var profileKeywords = {};
    interests.forEach(function(it) { profileKeywords[it] = (profileKeywords[it] || 0) + 6; });
    Object.keys(regCategories).forEach(function(k) { profileKeywords[k] = (profileKeywords[k] || 0) + 8; });
    Object.keys(regKeywords).forEach(function(k) { profileKeywords[k] = (profileKeywords[k] || 0) + (regKeywords[k] * 2); });
    Object.keys(searchKeywords).forEach(function(k) { profileKeywords[k] = (profileKeywords[k] || 0) + (searchKeywords[k] * 2); });

    // helper to update search history saved (called on input)
    function pushSearchHistory(q) {
        if (!q) return;
        try {
            var arr = safeGet('ceh_search_history', []);
            q = q.trim();
            if (!q) return;
            // Move q to front, dedupe, cap 30
            arr = arr.filter(function(x) { return x.toLowerCase() !== q.toLowerCase(); });
            arr.unshift(q);
            if (arr.length > 30) arr.length = 30;
            safeSet('ceh_search_history', arr);
            // update local searchKeywords quickly
            splitWords(q).forEach(function(w) { if (w.length > 2) searchKeywords[w] = (searchKeywords[w] || 0) + 1; });
        } catch (e) {}
    }

    /* ---------- Scoring function (uses fused profileKeywords) ---------- */
    function scoreEvent(ev, qLower) {
        var score = 0;
        if (!ev || !ev.id) return -999;
        var title = toLowerTrim(ev.title || '');
        var desc = toLowerTrim(ev.description || '');
        var category = toLowerTrim(ev.category || '');

        // 1) strong category match: if profile contains category
        if (profileKeywords[category]) score += 22 + profileKeywords[category];

        // 2) profile keywords matches (title & desc)
        Object.keys(profileKeywords).forEach(function(k) {
            if (!k) return;
            if (title.indexOf(k) !== -1) score += 14 + Math.min(10, profileKeywords[k]);
            if (desc.indexOf(k) !== -1) score += 8 + Math.min(6, profileKeywords[k]);
        });

        // 3) search keywords (more recent searches have more weight)
        Object.keys(searchKeywords).forEach(function(k) {
            if (!k) return;
            if (title.indexOf(k) !== -1) score += 10 + (searchKeywords[k] || 0);
            if (desc.indexOf(k) !== -1) score += 6 + (searchKeywords[k] || 0);
        });

        // 4) direct query match (user typed search)
        if (qLower && qLower.length) {
            if (title.indexOf(qLower) !== -1) score += 40;
            if (desc.indexOf(qLower) !== -1) score += 18;
            if (category.indexOf(qLower) !== -1) score += 12;
        }

        // 5) registration-similarity (boost categories/keywords from registered events)
        Object.keys(regCategories).forEach(function(rc) {
            if (category === rc) score += 20;
        });
        Object.keys(regKeywords).forEach(function(k) {
            if (title.indexOf(k) !== -1) score += 8;
            if (desc.indexOf(k) !== -1) score += 4;
        });

        // 6) future events preferred
        try {
            var futureBonus = 0;
            if (ev.deadline) futureBonus += isFutureDateStr(ev.deadline) ? 8 : -4;
            if (ev.when) futureBonus += isFutureDateStr(ev.when) ? 6 : -5;
            score += futureBonus;
        } catch (e) {}

        // 7) seats availability
        try {
            var seatsLeft = ((ev.seatsTotal || 0) - (ev.seatsTaken || 0));
            if (seatsLeft > 20) score += 8;
            else if (seatsLeft > 0) score += 3;
            else score -= 40;
        } catch (e) {}

        // 8) penalize already registered (but less strongly, so you can still see duplicates if wanted)
        var already = (userRegs || []).some(function(r) {
            if (!r) return false;
            if (typeof r === 'string') return r === ev.id;
            if (r.eventId) return r.eventId === ev.id;
            if (r.eventTitle && ev.title) return toLowerTrim(r.eventTitle) === toLowerTrim(ev.title);
            return false;
        });
        if (already) score -= 60;

        return Math.round(score);
    }

    /* ---------- Build & rank candidates ---------- */
    function buildRecommendations(q) {
        var evObj = safeGet('ceh_events', {});
        var candidates = [];
        Object.keys(evObj).forEach(function(id) {
            var ev = evObj[id];
            if (!ev || !ev.id) return;
            candidates.push(ev);
        });

        if (candidates.length === 0) {
            if (info) info.textContent = 'No events found in the system yet.';
            if (grid) grid.innerHTML = '';
            if (emptyBox) emptyBox.classList.remove('hidden');
            return [];
        }

        var qLower = q ? toLowerTrim(q) : '';

        var scored = candidates.map(function(ev) {
            var s = scoreEvent(ev, qLower);
            return { ev: ev, score: s };
        });

        // sort by score desc
        scored.sort(function(a, b) {
            if (b.score !== a.score) return b.score - a.score;
            var da = a.ev.deadline ? Date.parse(a.ev.deadline) || 0 : 0;
            var db = b.ev.deadline ? Date.parse(b.ev.deadline) || 0 : 0;
            return da - db;
        });

        return scored;
    }

    /* ---------- Diversity & selection rules ----------
       We'll return items while ensuring category variety:
       - Take top overall (limit) but ensure we include high-ranked items from other categories.
       - Final list is the merged deduped list in ranked order.
    */
    function selectDiverse(scoredList, maxTotal) {
        if (!scoredList || !scoredList.length) return [];
        maxTotal = maxTotal || 200;

        // group by category top-K
        var byCat = {};
        scoredList.forEach(function(it) {
            var cat = toLowerTrim(it.ev.category || 'other') || 'other';
            byCat[cat] = byCat[cat] || [];
            byCat[cat].push(it);
        });

        // pick up to N_per_cat from each category (more for categories with more high scores)
        var picks = [];
        var perCat = Math.max(4, Math.floor(maxTotal / Math.max(4, Object.keys(byCat).length)));
        Object.keys(byCat).forEach(function(cat) {
            var arr = byCat[cat].slice(0, perCat);
            arr.forEach(function(it) { picks.push(it); });
        });

        // also include top overall as fallback
        scoredList.slice(0, maxTotal).forEach(function(it) { picks.push(it); });

        // dedupe by event id while preserving highest score order (stable)
        var seen = {};
        var deduped = [];
        for (var i = 0; i < picks.length && deduped.length < maxTotal; i++) {
            var evId = picks[i].ev.id;
            if (!evId) continue;
            if (seen[evId]) continue;
            seen[evId] = true;
            deduped.push(picks[i]);
        }

        // finally sort deduped by score desc
        deduped.sort(function(a, b) { return b.score - a.score; });

        return deduped;
    }

    /* ---------- Render ---------- */
    function renderRecommendations(scoredList, q) {
        if (!grid) return;
        grid.innerHTML = '';

        if (!scoredList || scoredList.length === 0) {
            if (emptyBox) emptyBox.classList.remove('hidden');
            if (info) info.textContent = 'No recommendations right now.';
            return;
        }
        if (emptyBox) emptyBox.classList.add('hidden');

        // select diverse final list (no arbitrary tiny limit)
        var final = selectDiverse(scoredList, 200);

        // render all in final
        final.forEach(function(item) {
            var ev = item.ev;
            var s = item.score;
            var card = document.createElement('div');
            card.className = 'rec-card';
            var posterHtml = '';
            if (ev.poster) posterHtml = '<div style="width:100%;height:110px;margin-bottom:10px;overflow:hidden;border-radius:8px;"><img src="' + esc(ev.poster) + '" alt="" style="width:100%;height:100%;object-fit:cover"></div>';
            var seatsLeft = ((ev.seatsTotal || 0) - (ev.seatsTaken || 0));
            card.innerHTML = '' +
                (posterHtml) +
                '<div style="display:flex;align-items:center;justify-content:space-between;">' +
                '<h4>' + esc(ev.title) + '</h4>' +
                '<div class="rec-score">' + (s > 0 ? '+' + s : s) + '</div>' +
                '</div>' +
                '<div class="rec-meta">' + esc(ev.category || '') + ' • ' + esc(ev.when || '') + '</div>' +
                '<div style="color:rgba(255,255,255,0.9);margin-bottom:10px;">' + (esc((ev.description || '')).slice(0, 220)) + (ev.description && ev.description.length > 220 ? '…' : '') + '</div>' +
                '<div style="display:flex;gap:8px;align-items:center;">' +
                '<button class="btn btn-primary" data-evt="' + esc(ev.id) + '" data-action="register">Register</button>' +
                '<button class="btn btn-ghost" data-evt="' + esc(ev.id) + '" data-action="view">View</button>' +
                '<div style="margin-left:auto;font-weight:700;color:rgba(255,255,255,0.85);font-size:0.95rem;">' + (seatsLeft > 0 ? ('Seats: ' + seatsLeft) : 'Full') + '</div>' +
                '</div>';
            grid.appendChild(card);
        });

        // Update info text to reflect *actual rendered count*
        var renderedCount = grid.querySelectorAll('.rec-card').length;
        if (info) {
            info.textContent = 'Found ' + renderedCount + ' recommended events for you' + (q ? ' (filtered by "' + q + '")' : '') + '.';
        }
    }

    /* ---------- Click handlers (view/register) ---------- */
    function onRecClick(e) {
        var btn = e.target.closest && e.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        var evtId = btn.getAttribute('data-evt');
        var ev = safeGet('ceh_events', {})[evtId] || null;
        if (!ev) {
            alert('Event not found.');
            return;
        }

        if (action === 'view') {
            var regTitle = document.getElementById('regEventTitle');
            var regWhen = document.getElementById('regEventWhen');
            var regId = document.getElementById('regEventId');
            if (regTitle && regWhen && regId && window.appOpenModal) {
                regTitle.textContent = ev.title || 'Event';
                regWhen.textContent = (ev.when || '') + (ev.venue ? ' • ' + ev.venue : '');
                regId.value = ev.id;
                window.appOpenModal('registerModal');
                return;
            }
            var txt = ev.title + '\n' + (ev.when || '') + '\n' + (ev.venue || '') + '\n\n' + (ev.description || '');
            alert(txt);
        } else if (action === 'register') {
            if (!localStorage.getItem('ceh_current')) {
                if (confirm('You must be logged in as a student to register. Go to login?')) window.location.href = 'login.html';
                return;
            }
            var regTitle = document.getElementById('regEventTitle');
            var regWhen = document.getElementById('regEventWhen');
            var regId = document.getElementById('regEventId');
            if (regTitle) regTitle.textContent = ev.title || 'Event';
            if (regWhen) regWhen.textContent = (ev.when || '') + (ev.venue ? ' • ' + ev.venue : '');
            if (regId) regId.value = ev.id;
            if (window.appOpenModal) {
                window.appOpenModal('registerModal');
            } else {
                if (confirm('Open registration form?')) alert('Please go to the events page to register for this event.');
            }
        }
    }

    /* ---------- Search & Refresh wiring (also store search history) ---------- */
    function refreshAndRender(q) {
        q = q || '';
        var scored = buildRecommendations(q);
        // filter out extremely low scored items
        var filtered = scored.filter(function(x) { return x.score > -80; });

        // if user searched and no matches, fallback to top overall (more permissive)
        var isSearch = q && String(q).trim().length > 0;
        if (isSearch && filtered.length === 0) {
            filtered = scored.filter(function(x) { return x.score > -120; }).slice(0, 200);
            if (info) info.textContent = 'No exact matches for "' + q + '". Showing top suggestions instead.';
        } else if (!filtered.length) {
            if (info) info.textContent = 'No personalized recommendations match right now.';
            if (grid) grid.innerHTML = '';
            if (emptyBox) emptyBox.classList.remove('hidden');
            return;
        }

        renderRecommendations(filtered, q);
    }

    /* ---------- Initialization ---------- */
    try {
        // initial pass
        refreshAndRender('');

        // grid delegation for click actions
        if (grid) grid.addEventListener('click', onRecClick);

        // search input: debounce, save to history
        if (searchInput) {
            var debounce;
            searchInput.addEventListener('input', function() {
                clearTimeout(debounce);
                debounce = setTimeout(function() {
                    var q = (searchInput.value || '').trim();
                    if (q) pushSearchHistory(q);
                    refreshAndRender(q);
                }, 220);
            });
        }

        // refresh button
        if (refreshBtn) refreshBtn.addEventListener('click', function() {
            var q = (searchInput && searchInput.value) ? searchInput.value.trim() : '';
            if (q) pushSearchHistory(q);
            refreshAndRender(q);
        });

        // expose for debugging
        window._ceh_recs_refresh = function(q) { refreshAndRender(q || ''); };
        window._ceh_recs_profile = function() { return { profileKeywords: profileKeywords, searchKeywords: searchKeywords, regCategories: regCategories }; };
    } catch (err) {
        console.error('recommendations init error', err);
        if (info) info.textContent = 'Could not build recommendations right now.';
    }

})();