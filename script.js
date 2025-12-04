// ======================= script.js (clean stable version) =======================

// ---------------- Confetti: centered classy popper (one-time burst) -------------
(function() {


    function createConfettiPopper() {
        const colors = ['#7f5af0', '#ff6b6b', '#4ecdc4', '#ffd166', '#405DE6', '#C13584'];
        const count = 110;
        const pieces = [];
        const container = document.body;
        const cx = Math.round(window.innerWidth * 0.5);
        const cy = Math.round(window.innerHeight * 0.32);

        function makePiece() {
            const el = document.createElement('div');
            el.className = 'confetti';
            const w = 6 + Math.random() * 14;
            const h = 4 + Math.random() * 10;
            el.style.width = w + 'px';
            el.style.height = h + 'px';
            el.style.position = 'fixed';
            el.style.left = '0';
            el.style.top = '0';
            el.style.zIndex = '3000';
            el.style.pointerEvents = 'none';
            el.style.opacity = '1';

            if (Math.random() > 0.6) {
                el.style.borderRadius = '50%';
                const d = Math.max(w, h);
                el.style.width = d + 'px';
                el.style.height = d + 'px';
            } else {
                el.style.borderRadius = (Math.random() * 6) + 'px';
            }
            el.style.background = colors[Math.floor(Math.random() * colors.length)];

            const angle = Math.random() * Math.PI * 2;
            const speed = 8 + Math.random() * 16;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed * 0.9 - (4 + Math.random() * 6);
            const rotation = Math.random() * 360;
            const rotationSpeed = (Math.random() - 0.5) * 12;
            const gravity = 0.45 + Math.random() * 0.45;
            const drag = 0.995;

            el.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) rotate(' + rotation + 'deg)';
            container.appendChild(el);

            return { el, x: cx, y: cy, vx, vy, rotation, rotationSpeed, gravity, drag, life: 0 };
        }

        for (let i = 0; i < count; i++) pieces.push(makePiece());

        let last = performance.now();

        function step(now) {
            const dt = Math.min(40, now - last) / 16.666;
            last = now;
            for (let i = pieces.length - 1; i >= 0; i--) {
                const p = pieces[i];
                p.life += dt;
                p.vx *= p.drag;
                p.vy += p.gravity * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rotation += p.rotationSpeed * dt;
                p.el.style.transform = 'translate3d(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px,0) rotate(' + p.rotation + 'deg)';
                if (p.life > 100) {
                    p.el.style.opacity = String(Math.max(0, 1 - ((p.life - 100) / 60)));
                }
                if (p.y > window.innerHeight + 300 || p.life > 300 || parseFloat(p.el.style.opacity) <= 0.02) {
                    p.el.remove();
                    pieces.splice(i, 1);
                }
            }
            if (pieces.length) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    window.addEventListener('load', function() {
        setTimeout(createConfettiPopper, 250);
    });
})();

// ===== Category Filter + Search Functionality =====
document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const eventCards = Array.from(document.querySelectorAll('.event-card'));
    const searchInput = document.getElementById('eventSearch');
    const clearBtn = document.getElementById('clearSearch');

    // helper: shows/hides cards based on active filter + search term
    function applyFilters() {
        // active category (by data-filter) or 'all'
        const activeBtn = document.querySelector('.filter-btn.active');
        const activeFilter = (activeBtn && activeBtn.dataset && activeBtn.dataset.filter) ? activeBtn.dataset.filter : (activeBtn ? activeBtn.textContent.toLowerCase().trim() : 'all');

        // search term normalized
        const q = (searchInput && searchInput.value) ? searchInput.value.trim().toLowerCase() : '';

        eventCards.forEach(card => {
            const cardCategory = (card.getAttribute('data-category') || '').toLowerCase();
            const title = (card.querySelector('.event-title') && card.querySelector('.event-title').textContent) ? card.querySelector('.event-title').textContent.toLowerCase() : '';
            const desc = (card.querySelector('.event-description') && card.querySelector('.event-description').textContent) ? card.querySelector('.event-description').textContent.toLowerCase() : '';

            // category match
            const categoryMatch = (activeFilter === 'all') || (cardCategory === activeFilter);

            // search match (check title, description, category)
            const searchMatch = (!q) || title.indexOf(q) !== -1 || desc.indexOf(q) !== -1 || cardCategory.indexOf(q) !== -1;

            if (categoryMatch && searchMatch) {
                card.style.display = 'block';
                card.style.animation = 'fadeInUp 0.6s ease';
            } else {
                card.style.display = 'none';
            }
        });
    }

    // wire category buttons: use data-filter where available
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            applyFilters();
        });
    });

    // search wiring: apply on input (with small debounce)
    let debounceTimer = null;
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(applyFilters, 180);
        });
    }

    // clear search
    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            if (searchInput) searchInput.value = '';
            applyFilters();
        });
    }

    // initial apply
    applyFilters();
});


// ---------------- Modal open/close helpers ----------------
(function() {
    function openModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
        document.documentElement.style.overflow = 'hidden';
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
        document.documentElement.style.overflow = '';
    }

    document.addEventListener('click', function(e) {
        const target = e.target;
        const closeId = target && target.getAttribute && target.getAttribute('data-close');
        if (closeId) closeModal(closeId);
    });

    document.addEventListener('click', function(e) {
        if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
            const modal = e.target.closest('.modal');
            if (modal && modal.id) closeModal(modal.id);
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal:not(.hidden)').forEach(function(m) {
                closeModal(m.id);
            });
        }
    });

    const signupBtn = document.querySelector('.btn-signup');
    if (signupBtn) {
        signupBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openModal('signupModal');
        });
    }

    const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    const loginNav = navLinks.find(function(a) {
        return a.textContent && a.textContent.trim().toLowerCase() === 'login';
    });
    if (loginNav) {
        loginNav.addEventListener('click', function(e) {
            e.preventDefault();
            openModal('loginModal');
        });
    }

    const openLoginFromSignup = document.getElementById('openLoginFromSignup');
    if (openLoginFromSignup) {
        openLoginFromSignup.addEventListener('click', function() {
            closeModal('signupModal');
            openModal('loginModal');
        });
    }

    const openSignupFromLogin = document.getElementById('openSignupFromLogin');
    if (openSignupFromLogin) {
        openSignupFromLogin.addEventListener('click', function() {
            closeModal('loginModal');
            openModal('signupModal');
        });
    }

    // expose for other code
    window.appOpenModal = openModal;
    window.appCloseModal = closeModal;
})();

// ---------------- Simple auth + navbar + welcome ----------------
(function() {
    function getUsersMap() {
        try {
            return JSON.parse(localStorage.getItem('ceh_users') || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveUsersMap(m) {
        localStorage.setItem('ceh_users', JSON.stringify(m));
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>"'`=\/]/g, function(s) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[s];
        });
    }

    function showWelcomeBanner(name) {
        const banner = document.createElement('div');
        banner.className = 'welcome-banner';
        banner.innerHTML = 'Welcome, <strong>' + escapeHtml(name) + '</strong> 🎉';
        Object.assign(banner.style, {
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%) translateY(-10px)',
            background: 'linear-gradient(90deg,#7f5af0,#ff6b6b)',
            color: '#fff',
            padding: '14px 26px',
            borderRadius: '999px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
            zIndex: 3000,
            fontWeight: 700,
            opacity: '0',
            transition: 'transform 400ms cubic-bezier(.2,.9,.3,1), opacity 400ms ease'
        });
        document.body.appendChild(banner);
        requestAnimationFrame(function() {
            banner.style.transform = 'translateX(-50%) translateY(0)';
            banner.style.opacity = '1';
        });
        setTimeout(function() {
            banner.style.transform = 'translateX(-50%) translateY(-10px)';
            banner.style.opacity = '0';
            setTimeout(function() { banner.remove(); }, 420);
        }, 3200);
    }

    function showToast(message) {
        const t = document.createElement('div');
        t.textContent = message;
        Object.assign(t.style, {
            position: 'fixed',
            right: '20px',
            bottom: '30px',
            background: 'rgba(0,0,0,0.7)',
            color: '#fff',
            padding: '10px 14px',
            borderRadius: '8px',
            zIndex: 4000,
            opacity: '0',
            transition: 'opacity 260ms ease, transform 260ms ease',
            transform: 'translateY(10px)'
        });
        document.body.appendChild(t);
        requestAnimationFrame(function() {
            t.style.opacity = '1';
            t.style.transform = 'translateY(0)';
        });
        setTimeout(function() {
            t.style.opacity = '0';
            t.style.transform = 'translateY(10px)';
            setTimeout(function() { t.remove(); }, 300);
        }, 2200);
    }

    function getCurrentUserEmail() {
        return localStorage.getItem('ceh_current') || null;
    }

    function setCurrentUserEmail(email) {
        if (email) {
            localStorage.setItem('ceh_current', email);
        } else {
            localStorage.removeItem('ceh_current');
        }
        updateNavbarForUser();
    }

    function updateNavbarForUser() {
        const navContainer = document.querySelector('.nav-container');
        if (!navContainer) return;
        const current = getCurrentUserEmail();
        const users = getUsersMap();

        const existing = navContainer.querySelector('.nav-welcome');
        if (existing) existing.remove();

        if (current && users[current]) {
            const user = users[current];
            const container = document.createElement('div');
            container.className = 'nav-welcome';
            container.style.display = 'flex';
            container.style.gap = '12px';
            container.style.alignItems = 'center';

            const welcome = document.createElement('div');
            const firstName = (user.name || '').split(' ')[0] || user.name || 'User';
            welcome.textContent = 'Hi, ' + firstName;
            welcome.style.color = '#fff';
            welcome.style.fontWeight = '700';
            welcome.style.padding = '8px 12px';
            welcome.style.borderRadius = '12px';
            welcome.style.background = 'linear-gradient(90deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))';
            welcome.style.backdropFilter = 'blur(6px)';

            const regLink = document.createElement('a');
            regLink.href = '#';
            regLink.textContent = 'Registered Events';
            regLink.className = 'nav-link';
            regLink.style.color = '#fff';
            regLink.style.fontWeight = '600';
            regLink.addEventListener('click', function(e) {
                e.preventDefault();
                if (window.appOpenModal) window.appOpenModal('registeredPanel');
                // For now, just show a message; full registered list can be added later
                const panel = document.getElementById('registeredList');
                if (panel) {
                    panel.innerHTML = '<p class="muted">Registered events feature coming next.</p>';
                }
            });

            const logoutBtn = document.createElement('button');
            logoutBtn.textContent = 'Logout';
            logoutBtn.className = 'link-btn';
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                setCurrentUserEmail(null);
                showToast('Logged out');
            });

            container.appendChild(welcome);
            container.appendChild(regLink);
            container.appendChild(logoutBtn);
            navContainer.appendChild(container);
        }
    }

    // signup
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = (document.getElementById('signupName') || {}).value || '';
            const email = (document.getElementById('signupEmail') || {}).value || '';
            const password = (document.getElementById('signupPassword') || {}).value || '';
            const other = (document.getElementById('signupInterestOther') || {}).value || '';

            if (!name || !email || !password) {
                alert('Please fill name, email and password.');
                return;
            }

            const users = getUsersMap();
            if (users[email]) {
                alert('An account with this email already exists. Please log in.');
                window.appCloseModal && window.appCloseModal('signupModal');
                window.appOpenModal && window.appOpenModal('loginModal');
                return;
            }

            const checked = Array.prototype.slice.call(
                signupForm.querySelectorAll('input[name="interest"]:checked')
            ).map(function(i) { return i.value; });
            if (other && other.trim()) checked.push(other.trim());

            users[email] = {
                name: name.trim(),
                email: email.trim(),
                password: password,
                interests: checked
            };
            saveUsersMap(users);
            setCurrentUserEmail(email);
            window.appCloseModal && window.appCloseModal('signupModal');
            showWelcomeBanner((name.split(' ')[0] || name));
            showToast('Account created — logged in');
            signupForm.reset();
        });
    }

    // login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = (document.getElementById('loginEmail') || {}).value || '';
            const password = (document.getElementById('loginPassword') || {}).value || '';

            if (!email || !password) {
                alert('Please enter email and password.');
                return;
            }

            const users = getUsersMap();
            if (!users[email]) {
                if (confirm('No account found for this email. Create a new account?')) {
                    window.appCloseModal && window.appCloseModal('loginModal');
                    window.appOpenModal && window.appOpenModal('signupModal');
                    const suEmail = document.getElementById('signupEmail');
                    if (suEmail) suEmail.value = email;
                }
                return;
            }

            if (users[email].password !== password) {
                alert('Incorrect password. Please try again.');
                return;
            }

            setCurrentUserEmail(email);
            window.appCloseModal && window.appCloseModal('loginModal');
            showWelcomeBanner((users[email].name.split(' ')[0] || users[email].name));
            showToast('Logged in');
            loginForm.reset();
        });
    }

    document.addEventListener('DOMContentLoaded', updateNavbarForUser);
})();

// ---------------- Register button -> open modal & fill info ----------------
(function() {
    const buttons = document.querySelectorAll('.event-card .event-btn, .event-card .register-btn');

    buttons.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const card = this.closest('.event-card');
            if (!card) return;

            const titleEl = card.querySelector('.event-title');
            const dateEl = card.querySelector('.event-date');
            const venueEl = card.querySelector('.event-meta');

            const title = titleEl ? titleEl.textContent.trim() : 'Event';
            const date = dateEl ? dateEl.textContent.replace('📅', '').trim() : '';
            const venue = venueEl ? venueEl.textContent.replace('📍', '').trim() : '';

            const regTitle = document.getElementById('regEventTitle');
            const regWhen = document.getElementById('regEventWhen');
            const regId = document.getElementById('regEventId');

            if (regTitle) regTitle.textContent = title;
            if (regWhen) regWhen.textContent = date + (venue ? ' • ' + venue : '');
            if (regId) regId.value = title + '_' + Date.now();

            window.appOpenModal && window.appOpenModal('registerModal');
        });
    });
})();

// ======================= SIMPLE REGISTER SAVE FEATURE (compat) =======================
(function() {
    var form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // 1) Check login
        var email = localStorage.getItem('ceh_current');
        if (!email) {
            alert('Please log in first.');
            return;
        }

        // 2) Read fields (safe getElementById checks)
        var eventIdEl = document.getElementById('regEventId');
        var eventTitleEl = document.getElementById('regEventTitle');
        var eventWhenEl = document.getElementById('regEventWhen');

        var eventId = eventIdEl ? eventIdEl.value : '';
        var eventTitle = eventTitleEl ? eventTitleEl.textContent.trim() : '';
        var eventWhen = eventWhenEl ? eventWhenEl.textContent.trim() : '';

        var nameEl = document.getElementById('regName');
        var deptEl = document.getElementById('regDept');
        var yearEl = document.getElementById('regYear');
        var usnEl = document.getElementById('regUSN');

        var name = nameEl ? nameEl.value.trim() : '';
        var dept = deptEl ? deptEl.value.trim() : '';
        var year = yearEl ? yearEl.value.trim() : '';
        var usn = usnEl ? usnEl.value.trim() : '';

        if (!name || !dept || !year || !usn) {
            alert('Please fill all fields.');
            return;
        }

        // 3) Load all registrations
        var regs = {};
        try {
            var raw = localStorage.getItem('ceh_regs') || '{}';
            regs = JSON.parse(raw);
        } catch (err) {
            regs = {};
        }

        // 4) Ensure user has a list
        if (!regs[email]) regs[email] = [];

        // 5) Prevent duplicate registration for same event
        var already = false;
        for (var i = 0; i < regs[email].length; i++) {
            if (regs[email][i].eventId === eventId) {
                already = true;
                break;
            }
        }
        if (already) {
            alert('You have already registered for this event.');
            return;
        }

        // 6) Save registration
        regs[email].push({
            eventId: eventId,
            eventTitle: eventTitle,
            eventWhen: eventWhen,
            name: name,
            dept: dept,
            year: year,
            usn: usn,
            time: Date.now()
        });

        try {
            localStorage.setItem('ceh_regs', JSON.stringify(regs));
        } catch (err) {
            console.warn('Could not save registration:', err);
        }

        // 7) Close modal + show success
        if (window.appCloseModal) window.appCloseModal('registerModal');
        alert('Registration successful!');
        // schedule the 2-hour reminder for this event (append this exact line)
        scheduleTwoHourReminder({
            id: eventId, // same variable you used to save the registration
            title: eventTitle, // event title variable
            when: eventWhen, // event when variable (string ideally parseable)
            deadline: eventDeadline || '', // optional: if you have a deadline variable
            venue: venue || ''
        });

        form.reset();
    });
})();
// ======================= Show Registered Events in the panel =======================
(function() {
    // build and show the registered events list for the current user
    function populateRegisteredPanel() {
        var panel = document.getElementById('registeredList');
        if (!panel) return;
        panel.innerHTML = ''; // clear

        var email = localStorage.getItem('ceh_current');
        if (!email) {
            panel.innerHTML = '<p class="muted">Please log in to see your registered events.</p>';
            return;
        }

        var regs = {};
        try {
            regs = JSON.parse(localStorage.getItem('ceh_regs') || '{}');
        } catch (e) {
            regs = {};
        }

        var list = regs[email] || [];
        if (!list.length) {
            panel.innerHTML = '<p class="muted">No registered events yet.</p>';
            return;
        }

        // create a container list
        var container = document.createElement('div');
        container.style.display = 'grid';
        container.style.gap = '12px';

        for (var i = 0; i < list.length; i++) {
            var item = list[i];
            var card = document.createElement('div');
            card.className = 'registered-card';
            card.style.padding = '12px';
            card.style.borderRadius = '10px';
            card.style.background = 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))';
            card.style.border = '1px solid rgba(255,255,255,0.04)';
            card.style.boxShadow = '0 8px 24px rgba(0,0,0,0.35)';
            card.innerHTML = '' +
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                '<div style="font-weight:800;font-size:1rem;color:#fff;">' + escapeHtml(item.eventTitle) + '</div>' +
                '<div style="font-size:0.85rem;color:var(--muted, rgba(255,255,255,0.7));">' + new Date(item.time).toLocaleString() + '</div>' +
                '</div>' +
                '<div style="margin-top:6px;color:#ddd;font-size:0.95rem;">' + escapeHtml(item.eventWhen) + '</div>' +
                '<div style="margin-top:8px;color:#eee;font-size:0.9rem;">' +
                '<strong>Participant:</strong> ' + escapeHtml(item.name) + ' • ' + escapeHtml(item.dept) + ' • ' + escapeHtml(item.year) + ' • USN: ' + escapeHtml(item.usn) +
                '</div>' +
                '<div style="margin-top:10px;display:flex;gap:8px;">' +
                '<button class="link-btn unregister-btn" data-event-id="' + escapeHtml(item.eventId) + '">Cancel registration</button>' +
                '</div>';

            container.appendChild(card);
        }

        panel.appendChild(container);
    }

    // small helper to escape HTML (re-using similar logic from script)
    function escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>"'`=\/]/g, function(s) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[s];
        });
    }

    // delegate click for unregister (cancel) buttons inside the panel
    document.addEventListener('click', function(e) {
        var t = e.target;
        if (t && t.classList && t.classList.contains('unregister-btn')) {
            e.preventDefault();
            var eventId = t.getAttribute('data-event-id');
            var email = localStorage.getItem('ceh_current');
            if (!email) { alert('Please log in.'); return; }

            var regs = {};
            try { regs = JSON.parse(localStorage.getItem('ceh_regs') || '{}'); } catch (err) { regs = {}; }
            if (!regs[email] || !regs[email].length) return;

            // remove the registration with matching eventId
            var newList = [];
            for (var i = 0; i < regs[email].length; i++) {
                if (regs[email][i].eventId !== eventId) newList.push(regs[email][i]);
            }
            regs[email] = newList;
            try { localStorage.setItem('ceh_regs', JSON.stringify(regs)); } catch (err) { console.warn(err); }

            populateRegisteredPanel();
            alert('Registration canceled.');
        }
    });

    // open the registered panel and populate when user clicks nav link or programmatically
    document.addEventListener('click', function(e) {
        var el = e.target;
        if (!el) return;
        // match link text or data attribute
        if ((el.tagName === 'A' || el.tagName === 'BUTTON') && (el.textContent || '').trim() === 'Registered Events') {
            e.preventDefault();
            if (window.appOpenModal) window.appOpenModal('registeredPanel');
            populateRegisteredPanel();
        }
    });

    // also populate on panel open if desired (optional)
    // expose function globally for other code to call
    window.populateRegisteredPanel = populateRegisteredPanel;
})();
// ======================= Role Selector (Student / Organizer) =======================
(function() {
    // Only show on the landing page (index.html)
    try {
        var isIndex = (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname === '');
        if (!isIndex) return;
    } catch (e) { /* ignore */ }

    var roleModal = document.getElementById('roleSelector');
    if (!roleModal) return;

    // helpers to open/close modal (reuse existing appOpenModal if present)
    function openRoleModal() {
        roleModal.classList.remove('hidden');
        roleModal.setAttribute('aria-hidden', 'false');
        document.documentElement.style.overflow = 'hidden';
    }

    function closeRoleModal() {
        roleModal.classList.add('hidden');
        roleModal.setAttribute('aria-hidden', 'true');
        document.documentElement.style.overflow = '';
    }

    // Reuse close button attribute behavior if your global handler handles data-close
    // wire buttons
    var btnStudent = document.getElementById('chooseStudent');
    var btnOrganizer = document.getElementById('chooseOrganizer');
    var remember = document.getElementById('persistRole');

    function onChoose(role) {
        try {
            if (remember && remember.checked) {
                localStorage.setItem('ceh_role', role); // saved role
            } else {
                localStorage.removeItem('ceh_role');
            }
        } catch (err) { /* ignore */ }

        // store a temporary selection for this session
        sessionStorage.setItem('ceh_role_session', role);

        // route user to appropriate area:
        if (role === 'student') {
            // send to events page (students browse here)
            closeRoleModal();
            window.location.href = 'events.html';
        } else if (role === 'organizer') {
            // send to organizer login/signup page (we'll add next)
            closeRoleModal();
            // We'll create an organizer page named organizer.html later;
            // for now route to a new page placeholder (you'll create it next)
            window.location.href = 'organizer.html';
        } else {
            closeRoleModal();
        }
    }

    if (btnStudent) btnStudent.addEventListener('click', function(e) {
        e.preventDefault();
        onChoose('student');
    });
    if (btnOrganizer) btnOrganizer.addEventListener('click', function(e) {
        e.preventDefault();
        onChoose('organizer');
    });

    // close when clicking backdrop or close button (keep the modal functional)
    roleModal.addEventListener('click', function(e) {
        if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
            closeRoleModal();
        }
    });

    // If role already persisted, don't show: optionally route immediately
    var persisted = null;
    try { persisted = localStorage.getItem('ceh_role'); } catch (e) { persisted = null; }
    if (persisted === 'student') {
        // optionally auto-route, but we will show modal once by default
        // window.location.href = 'events.html';
        return;
    } else if (persisted === 'organizer') {
        // window.location.href = 'organizer.html';
        return;
    }

    // Show the modal on page load (small delay so layout is ready)
    window.addEventListener('load', function() {
        setTimeout(openRoleModal, 280);
    });
})();

// ================= ROLE SELECTOR ==================
(function() {
    // Only show on index.html
    let isIndex =
        location.pathname.endsWith("index.html") ||
        location.pathname === "/" ||
        location.pathname === "";

    if (!isIndex) return;

    const modal = document.getElementById("roleSelector");
    const btnStudent = document.getElementById("chooseStudent");
    const btnOrganizer = document.getElementById("chooseOrganizer");
    const remember = document.getElementById("persistRole");

    if (!modal) return;

    // Check localStorage for saved role
    let saved = localStorage.getItem("ceh_role");
    if (!saved) {
        // Show modal if no saved role
        setTimeout(() => {
            modal.style.display = "flex";
        }, 400);
    }

    function choose(role) {
        if (remember.checked) {
            localStorage.setItem("ceh_role", role);
        }
        sessionStorage.setItem("ceh_role_session", role);

        modal.style.display = "none";

        if (role === "student") {
            location.href = "events.html";
        } else {
            location.href = "organizer.html";
        }
    }

    btnStudent.onclick = () => choose("student");
    btnOrganizer.onclick = () => choose("organizer");
})();

// =============== Load organizer-created events into #eventsGrid (non-destructive) ===============
(function() {
    function escapeHtml(s) { if (!s) return ''; return String(s).replace(/[&<>"'`=\/]/g, function(ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[ch]; }); }

    try {
        var grid = document.getElementById('eventsGrid');
        if (!grid) return;
        var ce = JSON.parse(localStorage.getItem('ceh_events') || '{}');
        // iterate events
        for (var id in ce) {
            if (!ce.hasOwnProperty(id)) continue;
            // skip if already rendered (check for data-event-id)
            if (grid.querySelector('[data-event-id="' + id + '"]')) continue;
            (function(ev) {
                var card = document.createElement('div');
                card.className = 'event-card';
                card.setAttribute('data-category', (ev.category || '').toLowerCase());
                card.setAttribute('data-event-id', ev.id);

                var posterHtml = ev.poster ? '<div class="event-image"><img src="' + escapeHtml(ev.poster) + '" alt="" style="max-width:100%;border-radius:8px;"/></div>' : '<div class="event-image">●</div>';

                card.innerHTML = '' +
                    posterHtml +
                    '<div class="event-content">' +
                    '<h3 class="event-title">' + escapeHtml(ev.title) + '</h3>' +
                    '<p class="event-category">' + (ev.category || '') + '</p>' +
                    '<p class="event-date">📅 ' + escapeHtml(ev.when) + '</p>' +
                    '<p class="event-description">' + escapeHtml(ev.description || '') + '</p>' +
                    '<p class="event-meta" style="display:none">📍' + escapeHtml(ev.venue || '') + '</p>' +
                    '<p class="event-seats muted" style="margin-top:8px;font-size:0.95rem;">Seats ' + (ev.seatsTaken || 0) + ' / ' + (ev.seatsTotal || 0) + ' • Deadline: ' + (ev.deadline || '') + '</p>' +
                    '<div style="margin-top:12px;"><button class="event-btn register-btn">Register Now</button></div>' +
                    '</div>';

                grid.appendChild(card);
            })(ce[id]);
        }
    } catch (e) { console.warn('load ceh_events failed', e); }
})();

/* ======== FIX ROLE SELECTOR VISUALS WITHOUT CHANGING HTML ======== */
(function() {
    const modal = document.getElementById("roleSelector");
    if (!modal) return;

    // Remove dark overlay effect
    modal.style.background = "transparent";

    // Make sure modal stays centered but NOT block the background
    modal.style.pointerEvents = "none";

    // Fix child card (the box inside)
    const card = modal.children[0];
    if (card) {
        card.style.pointerEvents = "all";
        card.style.width = "260px";
        card.style.padding = "20px";
        card.style.borderRadius = "14px";
        card.style.background = "rgba(255,255,255,0.12)";
        card.style.border = "1px solid rgba(255,255,255,0.25)";
        card.style.backdropFilter = "blur(12px)";
        card.style.boxShadow = "0 6px 20px rgba(0,0,0,0.4)";
        card.style.color = "white";
    }

    // Make buttons prettier & visible
    const studentBtn = document.getElementById("chooseStudent");
    const organizerBtn = document.getElementById("chooseOrganizer");

    [studentBtn, organizerBtn].forEach(btn => {
        if (btn) {
            btn.style.background = "linear-gradient(135deg, #7f5af0, #ff6b6b)";
            btn.style.color = "white";
            btn.style.border = "none";
            btn.style.borderRadius = "10px";
            btn.style.padding = "10px";
            btn.style.fontSize = "0.95rem";
            btn.style.fontWeight = "600";
            btn.style.cursor = "pointer";
            btn.style.margin = "6px 0";
            btn.style.transition = "0.25s ease";
            btn.onmouseenter = () => btn.style.opacity = "0.85";
            btn.onmouseleave = () => btn.style.opacity = "1";
        }
    });
})();

/* ======= Safe loader for organizer-created events (append to end of script.js) =======
   - Safe: runs only on events page, idempotent, doesn't overwrite existing functions
   - Uses event delegation for register-button handling (no duplicate listeners)
==================================================================================== */
(function() {
    // Run only where the events grid exists
    var grid = document.getElementById('eventsGrid');
    if (!grid) return;

    function esc(s) { if (!s) return ''; return String(s).replace(/[&<>"'`=\/]/g, function(ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[ch]; }); }

    try {
        var eventsObj = JSON.parse(localStorage.getItem('ceh_events') || '{}');

        Object.keys(eventsObj).forEach(function(id) {
            var ev = eventsObj[id];
            if (!ev || !ev.id) return;

            // skip if already present
            if (grid.querySelector('[data-event-id="' + ev.id + '"]')) return;

            var card = document.createElement('div');
            card.className = 'event-card';
            card.setAttribute('data-category', (ev.category || '').toLowerCase());
            card.setAttribute('data-event-id', ev.id);

            var posterHTML = ev.poster ?
                '<div class="event-image"><img src="' + esc(ev.poster) + '" alt="" style="width:100%;height:140px;object-fit:cover;border-radius:8px;margin-bottom:10px;"></div>' :
                '<div class="event-image" style="font-size:2rem;">●</div>';

            card.innerHTML = '' +
                posterHTML +
                '<div class="event-content">' +
                '<h3 class="event-title">' + esc(ev.title) + '</h3>' +
                '<p class="event-category">' + esc(ev.category || '') + '</p>' +
                '<p class="event-date">📅 ' + esc(ev.when || '') + '</p>' +
                '<p class="event-description">' + esc(ev.description || '') + '</p>' +
                '<p class="event-meta" style="display:none">📍' + esc(ev.venue || '') + '</p>' +
                '<p class="event-seats muted" style="margin-top:8px;font-size:0.95rem;">Seats ' + (ev.seatsTaken || 0) + ' / ' + (ev.seatsTotal || 0) + (ev.deadline ? ' • Deadline: ' + esc(ev.deadline) : '') + '</p>' +
                '<div style="margin-top:12px;"><button class="event-btn register-btn">Register Now</button></div>' +
                '</div>';

            grid.appendChild(card);
        });
    } catch (err) {
        console.warn('ceh_events loader error', err);
    }

    // Use event delegation for register clicks (safe: will handle both static & dynamic buttons)
    document.addEventListener('click', function(e) {
        var btn = e.target.closest && e.target.closest('.register-btn, .event-btn');
        if (!btn) return;
        // Make sure the clicked button is inside an event-card (and on the events page)
        var card = btn.closest && btn.closest('.event-card');
        if (!card || !grid.contains(card)) return;

        // Prevent double handling — let other handlers run too (we only fill modal here)
        try {
            var titleEl = card.querySelector('.event-title');
            var dateEl = card.querySelector('.event-date');
            var venueEl = card.querySelector('.event-meta');

            var title = titleEl ? titleEl.textContent.trim() : 'Event';
            var date = dateEl ? dateEl.textContent.replace('📅', '').trim() : '';
            var venue = venueEl ? venueEl.textContent.replace('📍', '').trim() : '';

            var regTitle = document.getElementById('regEventTitle');
            var regWhen = document.getElementById('regEventWhen');
            var regId = document.getElementById('regEventId');

            if (regTitle) regTitle.textContent = title;
            if (regWhen) regWhen.textContent = date + (venue ? ' • ' + venue : '');
            if (regId) regId.value = (card.getAttribute('data-event-id') || (title + '_' + Date.now()));

            // Open modal if function exists (keeps original modal behavior intact)
            if (window.appOpenModal) window.appOpenModal('registerModal');
        } catch (err) {
            console.warn('register click handler error', err);
        }
    }, false);

})();
/* === AI Recommendations tab handler (append-only, non-destructive) === */
(function() {
    try {
        const aiBtn = document.getElementById('aiRecBtn');
        const aiInfo = document.getElementById('aiRecInfo');
        // helper to toggle inline info
        function toggleInfo(show) {
            if (!aiInfo) return;
            if (show) {
                aiInfo.classList.remove('hidden');
                aiInfo.setAttribute('aria-hidden', 'false');
            } else {
                aiInfo.classList.add('hidden');
                aiInfo.setAttribute('aria-hidden', 'true');
            }
        }

        if (aiBtn) {
            // click navigates to recommendations page (primary)
            aiBtn.addEventListener('click', function(e) {
                e.preventDefault();
                // Open recommendations page — keeps this file non-destructive
                window.location.href = 'recommendations.html';
            });

            // show inline explanation briefly on hover/focus (nice UX)
            aiBtn.addEventListener('mouseenter', function() { toggleInfo(true); });
            aiBtn.addEventListener('mouseleave', function() { setTimeout(() => toggleInfo(false), 900); });
            aiBtn.addEventListener('focus', function() { toggleInfo(true); });
            aiBtn.addEventListener('blur', function() { toggleInfo(false); });
        }
    } catch (err) {
        console.warn('AI tab handler failed', err);
    }
})();

// ===== Service Worker Registration (beginner safe) =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('service-worker.js')
            .then(function(reg) {
                console.log('Service Worker registered at:', reg.scope);
            })
            .catch(function(err) {
                console.warn('Service Worker registration failed:', err);
            });
    });
}

// ===== Ask Notification Permission =====
function requestNotifPermission() {
    if (!("Notification" in window)) {
        console.warn("This browser does not support notifications.");
        return;
    }

    if (Notification.permission === "default") {
        Notification.requestPermission().then(permission => {
            console.log("Notification permission:", permission);
        });
    }
}

requestNotifPermission();

// ===== Simple Notification Function =====
function showEventNotification(title, body) {
    if (Notification.permission === "granted") {
        new Notification(title, {
            body: body,
            icon: "images/bell.png" // optional
        });
    } else {
        console.warn("Notifications not granted.");
    }
}
/* ======= Demo: show native notifications (correct ceh_events key) + short beep =======
   Paste this at the very end of script.js. Sends up to 5 demo notifications (staggered).
   Uses service worker showNotification when available, falls back to new Notification.
   Plays a short beep with Web Audio when notification shows.
============================================================================= */

(function() {
    'use strict';

    // small beep using WebAudio (works without external file)
    function playBeep(durationMs, freq) {
        try {
            var ctx = new(window.AudioContext || window.webkitAudioContext)();
            var o = ctx.createOscillator();
            var g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = freq || 880;
            g.gain.value = 0.0001; // start nearly silent to avoid autoplay blocks
            o.connect(g);
            g.connect(ctx.destination);
            o.start();

            // ramp to audible quickly and then fade out
            g.gain.cancelScheduledValues(ctx.currentTime);
            g.gain.setValueAtTime(0.0001, ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
            var stopAt = (durationMs || 300) / 1000;
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + stopAt);
            setTimeout(function() {
                try {
                    o.stop();
                    ctx.close();
                } catch (e) {}
            }, durationMs + 60);
        } catch (e) {
            // ignore audio errors
            console.warn('beep error', e);
        }
    }

    // show notification via service worker or Notification API
    function notifyWithSound(title, body, tag) {
        tag = tag || ('ceh_demo_' + Date.now());
        // play the beep slightly AFTER showing notification so it feels linked
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
            navigator.serviceWorker.getRegistration().then(function(reg) {
                if (reg && reg.showNotification) {
                    // use service worker for system-level notification
                    reg.showNotification(title, { body: body, tag: tag, renotify: true }).then(function() {
                        // give tiny delay then beep
                        setTimeout(function() { playBeep(320, 880); }, 140);
                    }).catch(function(err) {
                        // fallback to in-page Notification
                        try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
                        setTimeout(function() { playBeep(320, 880); }, 140);
                    });
                } else {
                    try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
                    setTimeout(function() { playBeep(320, 880); }, 140);
                }
            }).catch(function(err) {
                try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
                setTimeout(function() { playBeep(320, 880); }, 140);
            });
        } else {
            try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
            setTimeout(function() { playBeep(320, 880); }, 140);
        }
    }

    // request permission if needed (safe)
    function ensureNotifPermission(cb) {
        if (!('Notification' in window)) { console.warn('No Notification support'); if (cb) cb(false); return; }
        if (Notification.permission === 'granted') return cb && cb(true);
        if (Notification.permission === 'denied') return cb && cb(false);
        Notification.requestPermission().then(function(p) { cb && cb(p === 'granted'); });
    }

    // send demo notifications from ceh_events
    function sendDemoNotificationsFromCehEvents() {
        var evObj = {};
        try { evObj = JSON.parse(localStorage.getItem('ceh_events') || '{}'); } catch (e) { evObj = {}; }
        var evs = Object.values(evObj || {});
        if (!evs || !evs.length) {
            console.warn('No events in ceh_events to demo notifications.');
            return;
        }

        // pick up to 5 items distributed across categories (try diversify)
        var picked = [];
        var byCat = {};
        evs.forEach(function(e) {
            var c = (e.category || 'other').toLowerCase();
            byCat[c] = byCat[c] || [];
            byCat[c].push(e);
        });
        var cats = Object.keys(byCat);
        var idx = 0;
        while (picked.length < 5 && idx < cats.length) {
            var cat = cats[idx % cats.length];
            var bucket = byCat[cat] || [];
            // take one from each category if available
            if (bucket.length) picked.push(bucket[(idx % bucket.length)]);
            idx++;
            if (idx > cats.length * 2) break;
        }
        // if still <5, fill from top events
        var i = 0;
        while (picked.length < 5 && i < evs.length) {
            picked.push(evs[i]);
            i++;
        }

        // show notifications staggered
        picked.forEach(function(ev, k) {
            setTimeout(function() {
                var title = 'Recommended: ' + (ev.title || 'Event');
                var body = (ev.category ? (ev.category + ' • ') : '') + (ev.when || 'Upcoming') + (ev.venue ? ' • ' + ev.venue : '');
                notifyWithSound(title, body, 'demo_' + k + '_' + (ev.id || Math.random()));
            }, 700 + k * 700);
        });
    }

    // Run demo on events page only (safe)
    try {
        if (location.pathname.includes('events.html')) {
            ensureNotifPermission(function(ok) {
                if (!ok) {
                    console.warn('Notifications permission not granted.');
                    return;
                }
                // small delay to allow SW to settle
                setTimeout(sendDemoNotificationsFromCehEvents, 900);
            });
        }
    } catch (e) { console.warn('demo notif error', e); }

})();

/* ===== scheduleTwoHourReminder (append-only) =====
   Usage: call scheduleTwoHourReminder({ id, title, when, deadline(optional), venue(optional) })
   The function saves a reminder under localStorage.ceh_notifications for current user (ceh_current)
   and schedules an in-page timer to fire it. When fired, it shows a dark glass popup + sound and
   tries service-worker/showNotification as a best-effort.
=========================================================================== */

(function() {
    'use strict';

    // helper to parse date-ish strings to timestamp (ms)
    function parseToTs(s) {
        if (!s) return null;
        var p = Date.parse(s);
        if (!isNaN(p)) return p;
        // try to match YYYY-MM-DD
        var m = (s.match(/(\d{4}-\d{2}-\d{2})/) || [])[1];
        if (m) return Date.parse(m + 'T09:00:00') || null;
        return null;
    }

    // small beep (simple)
    function _ceh_beep(ms, freq) {
        try {
            var ctx = new(window.AudioContext || window.webkitAudioContext)();
            var o = ctx.createOscillator();
            var g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = freq || 880;
            g.gain.value = 0.0001;
            o.connect(g);
            g.connect(ctx.destination);
            o.start();
            g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
            var stop = (ms || 260) / 1000;
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + stop);
            setTimeout(function() {
                try {
                    o.stop();
                    ctx.close();
                } catch (e) {}
            }, ms + 80);
        } catch (e) { console.warn('beep err', e); }
    }

    // dark glass-style popup (matches your request)
    function _ceh_show_dark_glass(title, body) {
        var existing = document.getElementById('__ceh_dark_glass_notif');
        if (existing) existing.remove();

        var el = document.createElement('div');
        el.id = '__ceh_dark_glass_notif';
        el.innerHTML = '<div class="dg-title">' + (title || '') + '</div><div class="dg-body">' + (body || '') + '</div><div class="dg-actions"><button id="__dg_ok">OK</button></div>';
        Object.assign(el.style, {
            position: 'fixed',
            right: '20px',
            bottom: '22px',
            width: '340px',
            zIndex: 999999,
            borderRadius: '12px',
            padding: '16px',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            background: 'linear-gradient(180deg, rgba(10,12,15,0.86), rgba(18,20,24,0.78))', // darker glass
            border: '1px solid rgba(255,255,255,0.04)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
            color: '#fff',
            fontFamily: 'Poppins, system-ui, sans-serif',
            transform: 'translateY(14px)',
            opacity: '0',
            transition: 'transform 260ms cubic-bezier(.2,.9,.3,1), opacity 220ms ease'
        });

        var styleEl = document.getElementById('__ceh_dg_style') || document.createElement('style');
        styleEl.id = '__ceh_dg_style';
        styleEl.textContent = '\
      #__ceh_dark_glass_notif .dg-title{font-weight:800;font-size:15px;margin-bottom:6px}\
      #__ceh_dark_glass_notif .dg-body{font-size:13px;opacity:0.95;color:rgba(255,255,255,0.92);margin-bottom:12px}\
      #__ceh_dark_glass_notif .dg-actions{display:flex;justify-content:flex-end}\
      #__ceh_dark_glass_notif button{background:linear-gradient(90deg,#222428,#3b3f46);border:none;padding:8px 12px;border-radius:8px;color:#fff;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.4)}\
    ';
        if (!document.getElementById('__ceh_dg_style')) document.head.appendChild(styleEl);
        document.body.appendChild(el);
        requestAnimationFrame(function() {
            el.style.transform = 'translateY(0)';
            el.style.opacity = '1';
        });

        document.getElementById('__dg_ok').addEventListener('click', function() { dismiss(); });

        function dismiss() {
            el.style.transform = 'translateY(14px)';
            el.style.opacity = '0';
            setTimeout(function() { try { el.remove(); } catch (e) {} }, 260);
        }
        setTimeout(dismiss, 7000);
    }

    // Try to show SW notification or fallback to Notification API
    function _ceh_notify_native(title, body, tag) {
        tag = tag || ('ceh_rem_' + Date.now());
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
            navigator.serviceWorker.getRegistration().then(function(reg) {
                if (reg && reg.showNotification) {
                    reg.showNotification(title, { body: body, tag: tag, renotify: true });
                } else {
                    try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
                }
            }).catch(function() {
                try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
            });
        } else {
            try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
        }
    }

    // Read & write notifications map
    function _ceh_load_notifs() { try { return JSON.parse(localStorage.getItem('ceh_notifications') || '{}'); } catch (e) { return {}; } }

    function _ceh_save_notifs(m) { try { localStorage.setItem('ceh_notifications', JSON.stringify(m)); } catch (e) {} }

    // schedule an in-page timer for a single reminder object (if due soon)
    function _ceh_schedule_timer_for_item(email, item) {
        if (!item || !item.whenTs) return;
        var now = Date.now();
        var ms = item.whenTs - now;
        // if already past due, fire immediately
        if (ms <= 1000) {
            _ceh_fire_item(email, item);
            return;
        }
        // limit scheduling to items within next 14 days (avoid huge timeout)
        if (ms > 14 * 24 * 3600 * 1000) return;
        setTimeout(function() {
            _ceh_fire_item(email, item);
        }, ms);
    }

    // fire: show native + dark glass + beep; mark fired in storage
    function _ceh_fire_item(email, item) {
        if (!item || item.fired) return;
        var title = item.title || 'Event Reminder';
        var body = item.body || '';
        // native
        _ceh_notify_native(title, body, item.id);
        // dark glass + beep
        _ceh_show_dark_glass(title, body);
        _ceh_beep(360, 820);
        // mark fired
        var map = _ceh_load_notifs();
        map[email] = map[email] || [];
        map[email] = map[email].map(function(x) {
            if (x.id === item.id) {
                x.fired = true;
                x.firedAt = Date.now();
            }
            return x;
        });
        _ceh_save_notifs(map);
    }

    // public function to call after registration success
    window.scheduleTwoHourReminder = function(eventObj) {
        if (!eventObj || !eventObj.id) {
            console.warn('scheduleTwoHourReminder requires eventObj with id');
            return;
        }
        var email = localStorage.getItem('ceh_current') || null;
        if (!email) {
            console.warn('No logged-in user (ceh_current) — cannot schedule reminder.');
            return;
        }

        var evTs = parseToTs(eventObj.when) || parseToTs(eventObj.deadline) || null;
        // compute reminder time = eventTs - 2 hours
        var reminderTs = evTs ? (evTs - 2 * 60 * 60 * 1000) : null;
        // if reminder time invalid or already past, fire immediate small confirmation instead
        if (!reminderTs || reminderTs < Date.now()) {
            // create immediate confirmation reminder (fired now)
            var immediate = {
                id: eventObj.id + '_rem_now',
                whenTs: Date.now() + 300,
                title: 'Registered for: ' + (eventObj.title || 'Event'),
                body: 'You are registered. Reminder time was in the past or not parseable.',
                fired: false
            };
            var map0 = _ceh_load_notifs();
            map0[email] = map0[email] || [];
            // avoid duplicates
            if (!map0[email].some(function(x) { return x.id === immediate.id; })) {
                map0[email].push(immediate);
                _ceh_save_notifs(map0);
                _ceh_schedule_timer_for_item(email, immediate);
            }
            return;
        }

        // build reminder object
        var rem = {
            id: eventObj.id + '_2h',
            whenTs: reminderTs,
            title: 'Upcoming in ~2 hours: ' + (eventObj.title || 'Event'),
            body: (eventObj.when ? (eventObj.when + ' • ') : '') + (eventObj.venue || ''),
            fired: false
        };

        // save under ceh_notifications
        var map = _ceh_load_notifs();
        map[email] = map[email] || [];
        // avoid duplicate
        if (!map[email].some(function(x) { return x.id === rem.id; })) {
            map[email].push(rem);
            _ceh_save_notifs(map);
            // schedule in-page timer if reasonable
            _ceh_schedule_timer_for_item(email, rem);
            console.log('Two-hour reminder scheduled for', eventObj.id, 'at', new Date(reminderTs).toString());
        } else {
            console.log('Two-hour reminder already exists for', eventObj.id);
        }
    };

    // on page load schedule pending reminders for current user (so reminders fire even if created earlier)
    window.addEventListener('load', function() {
        try {
            var email = localStorage.getItem('ceh_current') || null;
            if (!email) return;
            var map = _ceh_load_notifs();
            var list = map[email] || [];
            list.forEach(function(item) {
                if (!item.fired) _ceh_schedule_timer_for_item(email, item);
            });
        } catch (e) { console.warn('scheduleTwoHourReminder init error', e); }
    });

})();
/* ===== Demo runner: notifications every 20s for 2 hours (append-only) =====
   Usage:
     - After pasting & saving, refresh events.html.
     - In DevTools Console run: startDemoTwoHourNotifications(); 
     - To stop early: stopDemoNotifications();
   Default interval: 20s, duration: 2 hours (7200s).
   Non-destructive: only triggers notifications and in-page popups.
======================================================================== */

(function() {
    if (!location.pathname.includes('events.html')) return;

    // small beep (same style as earlier)
    function _demoBeep(ms, freq) {
        try {
            var ctx = new(window.AudioContext || window.webkitAudioContext)();
            var o = ctx.createOscillator();
            var g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = freq || 880;
            g.gain.value = 0.0001;
            o.connect(g);
            g.connect(ctx.destination);
            o.start();
            g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
            var stop = (ms || 260) / 1000;
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + stop);
            setTimeout(function() {
                try {
                    o.stop();
                    ctx.close();
                } catch (e) {}
            }, ms + 80);
        } catch (e) { console.warn('demo beep err', e); }
    }

    // dark glass popup (safe-local)
    function _demoDarkGlass(title, body) {
        var old = document.getElementById('__ceh_demo_glass');
        if (old) old.remove();
        var el = document.createElement('div');
        el.id = '__ceh_demo_glass';
        el.innerHTML = '<div class="dg-t">' + (title || '') + '</div><div class="dg-b">' + (body || '') + '</div><div style="text-align:right;margin-top:10px"><button id="__dg_demo_ok">OK</button></div>';
        Object.assign(el.style, {
            position: 'fixed',
            right: '20px',
            bottom: '22px',
            width: '360px',
            zIndex: 999999,
            padding: '14px',
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            background: 'linear-gradient(180deg, rgba(14,16,18,0.88), rgba(22,24,26,0.78))',
            border: '1px solid rgba(255,255,255,0.04)',
            color: '#fff',
            boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
            transform: 'translateY(12px)',
            opacity: '0',
            transition: 'transform .22s ease, opacity .18s ease',
            fontFamily: 'Poppins, sans-serif'
        });
        var style = document.getElementById('__ceh_demo_glass_style') || document.createElement('style');
        style.id = '__ceh_demo_glass_style';
        style.textContent = '\
      #__ceh_demo_glass .dg-t{font-weight:800;font-size:15px;margin-bottom:6px}\
      #__ceh_demo_glass .dg-b{font-size:13px;color:rgba(255,255,255,0.92)}\
      #__ceh_demo_glass button{background:linear-gradient(90deg,#2b2f36,#4b4f56);border:none;padding:8px 12px;border-radius:8px;color:#fff;font-weight:700;cursor:pointer}\
    ';
        if (!document.getElementById('__ceh_demo_glass_style')) document.head.appendChild(style);
        document.body.appendChild(el);
        requestAnimationFrame(function() {
            el.style.transform = 'translateY(0)';
            el.style.opacity = '1';
        });
        document.getElementById('__dg_demo_ok').addEventListener('click', function() { try { el.remove(); } catch (e) {} });
        setTimeout(function() { try { el.remove(); } catch (e) {} }, 6000);
    }

    // try SW notification, fallback to Notification API
    function _demoNotifyNative(title, body, tag) {
        tag = tag || ('ceh_demo_notif_' + Date.now());
        return navigator.serviceWorker && navigator.serviceWorker.getRegistration ?
            navigator.serviceWorker.getRegistration().then(function(reg) {
                if (reg && reg.showNotification) {
                    return reg.showNotification(title, { body: body, tag: tag, renotify: true }).then(function() { return true; }).catch(function() { return false; });
                }
                return false;
            }).catch(function() { return false; }) :
            Promise.resolve(false);
    }

    // pick one random event from ceh_events
    function _pickRandomEvent() {
        var evObj = {};
        try { evObj = JSON.parse(localStorage.getItem('ceh_events') || '{}'); } catch (e) { evObj = {}; }
        var arr = Object.values(evObj || {});
        if (!arr.length) return null;
        return arr[Math.floor(Math.random() * arr.length)];
    }

    // The running interval handle and state
    var _demoInterval = null;
    var _demoStartedAt = 0;
    var _demoDurationMs = 0;
    var _demoIntervalMs = 0;

    // start function (exposed)
    window.startDemoTwoHourNotifications = function(intervalSeconds, durationHours) {
        // default: interval 20s, duration 2 hours
        intervalSeconds = Number(intervalSeconds) || 20;
        durationHours = Number(durationHours) || 2;

        // safety guard: don't allow interval < 3s
        if (intervalSeconds < 3) intervalSeconds = 3;

        // warn if a demo already running, stop it first
        if (_demoInterval) {
            console.warn('Demo already running — stopping previous instance.');
            clearInterval(_demoInterval);
            _demoInterval = null;
        }

        _demoIntervalMs = intervalSeconds * 1000;
        _demoDurationMs = durationHours * 3600 * 1000;
        _demoStartedAt = Date.now();

        console.log('Demo notifications started — interval:', intervalSeconds, 's, duration:', durationHours, 'hr');

        // fire immediately once
        _runDemoTick();

        // then set interval
        _demoInterval = setInterval(function() {
            if (Date.now() - _demoStartedAt >= _demoDurationMs) {
                // stop after duration
                clearInterval(_demoInterval);
                _demoInterval = null;
                console.log('Demo notifications finished (duration elapsed).');
                return;
            }
            _runDemoTick();
        }, _demoIntervalMs);
    };

    // stop function (exposed)
    window.stopDemoNotifications = function() {
        if (_demoInterval) {
            clearInterval(_demoInterval);
            _demoInterval = null;
            console.log('Demo notifications stopped by user.');
        } else {
            console.log('Demo notifications not running.');
        }
    };

    // one tick: pick event, notify native (try), show glass + beep
    function _runDemoTick() {
        var ev = _pickRandomEvent();
        if (!ev) {
            console.warn('No events available for demo.');
            return;
        }
        var title = 'Reminder (demo): ' + (ev.title || 'Event');
        var body = (ev.category ? (ev.category + ' • ') : '') + (ev.when || 'Upcoming') + (ev.venue ? ' • ' + ev.venue : '');

        // try native (best-effort), but always show the dark glass and beep
        _demoNotifyNative(title, body, 'demo_' + (ev.id || Math.random())).then(function(ok) {
            // we don't care about ok; always show glass + sound
            _demoDarkGlass(title, body);
            setTimeout(function() { _demoBeep(320, 880); }, 130);
        }).catch(function() {
            _demoDarkGlass(title, body);
            setTimeout(function() { _demoBeep(320, 880); }, 130);
        });
    }

    // expose current state
    window.demoNotifsStatus = function() { return { running: !!_demoInterval, startedAt: _demoStartedAt, intervalMs: _demoIntervalMs, durationMs: _demoDurationMs }; };

})();

/* ===== Registered-events reminder cycle (append-only) =====
   - Cycles through the logged-in user's registered events and shows
     a 2-hour reminder style notification for a different event every N seconds.
   - Exposes startRegisteredReminders(intervalSec), stopRegisteredReminders(),
     muteReminderSound(), unmuteReminderSound().
   - Safe: reads localStorage.ceh_regs and localStorage.ceh_current only.
======================================================================= */

(function() {
    if (!location.pathname.includes('events.html') && !location.pathname.includes('recommendations.html')) {
        // Still safe to include site-wide; notification demo typically used on events page.
    }

    // internal state
    var _regReminderInterval = null;
    var _regReminderIntervalMs = 10000; // default 10s
    var _regReminderIndex = 0;
    var _regReminderStartAt = 0;
    var _regReminderDurationMs = 0;
    var _regSoundMuted = false;

    // small beep (used for reminders)
    function _reminderBeep(ms, freq) {
        if (_regSoundMuted) return;
        try {
            var ctx = new(window.AudioContext || window.webkitAudioContext)();
            var o = ctx.createOscillator();
            var g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = freq || 880;
            g.gain.value = 0.0001;
            o.connect(g);
            g.connect(ctx.destination);
            o.start();
            g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
            var stop = (ms || 260) / 1000;
            g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + stop);
            setTimeout(function() {
                try {
                    o.stop();
                    ctx.close();
                } catch (e) {}
            }, ms + 80);
        } catch (e) {
            console.warn('reminder beep error', e);
        }
    }

    // dark glass in-page notification (guaranteed visible)
    function _showDarkGlassNotification(title, body, ttlMs) {
        ttlMs = ttlMs || 6000;
        var existing = document.getElementById('__ceh_reg_reminder');
        if (existing) existing.remove();

        var el = document.createElement('div');
        el.id = '__ceh_reg_reminder';
        el.innerHTML = '<div class="rr-title">' + (title || '') + '</div><div class="rr-body">' + (body || '') + '</div><div style="text-align:right;margin-top:10px"><button id="__rr_ok">OK</button></div>';
        Object.assign(el.style, {
            position: 'fixed',
            right: '20px',
            bottom: '22px',
            width: '360px',
            zIndex: 999999,
            padding: '14px',
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            background: 'linear-gradient(180deg, rgba(12,14,16,0.88), rgba(20,22,24,0.78))',
            border: '1px solid rgba(255,255,255,0.04)',
            color: '#fff',
            boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
            transform: 'translateY(12px)',
            opacity: '0',
            transition: 'transform .22s ease, opacity .18s ease',
            fontFamily: 'Poppins, sans-serif'
        });

        var style = document.getElementById('__ceh_rr_style') || document.createElement('style');
        style.id = '__ceh_rr_style';
        style.textContent = '\
      #__ceh_reg_reminder .rr-title{font-weight:800;font-size:15px;margin-bottom:6px}\
      #__ceh_reg_reminder .rr-body{font-size:13px;color:rgba(255,255,255,0.92)}\
      #__ceh_reg_reminder button{background:linear-gradient(90deg,#2b2f36,#4b4f56);border:none;padding:8px 12px;border-radius:8px;color:#fff;font-weight:700;cursor:pointer}\
    ';
        if (!document.getElementById('__ceh_rr_style')) document.head.appendChild(style);
        document.body.appendChild(el);
        requestAnimationFrame(function() {
            el.style.transform = 'translateY(0)';
            el.style.opacity = '1';
        });

        document.getElementById('__rr_ok').addEventListener('click', function() { try { el.remove(); } catch (e) {} });
        setTimeout(function() { try { el.remove(); } catch (e) {} }, ttlMs);
    }

    // attempt native notification via SW, fallback to Notification API
    function _notifyNative(title, body, tag) {
        tag = tag || ('ceh_regrem_' + Date.now());
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
            return navigator.serviceWorker.getRegistration().then(function(reg) {
                if (reg && reg.showNotification) {
                    return reg.showNotification(title, { body: body, tag: tag, renotify: true }).then(function() { return true; }).catch(function() {
                        try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
                        return false;
                    });
                } else {
                    try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
                    return false;
                }
            }).catch(function(err) {
                try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
                return false;
            });
        } else {
            try { new Notification(title, { body: body, tag: tag }); } catch (e) {}
            return Promise.resolve(false);
        }
    }

    // read user's registered events from localStorage.ceh_regs
    function _getRegisteredEventsForCurrentUser() {
        try {
            var cur = localStorage.getItem('ceh_current') || null;
            if (!cur) return [];
            var regs = JSON.parse(localStorage.getItem('ceh_regs') || '{}');
            var list = regs[cur] || [];
            // normalize to objects containing eventTitle/eventId/when/venue
            var normalized = list.map(function(r) {
                if (!r) return null;
                if (r.eventId && r.eventTitle) {
                    return { id: r.eventId, title: r.eventTitle, when: r.when || r.eventWhen || r.event_when || '', venue: r.venue || '' };
                }
                // fallback if direct stored structure differs
                return { id: r.eventId || ('evt_' + Math.random()), title: r.eventTitle || r.title || r, when: r.when || '', venue: r.venue || '' };
            }).filter(Boolean);
            return normalized;
        } catch (e) {
            console.warn('Could not read registrations', e);
            return [];
        }
    }

    // single tick: show reminder for the current index event (if any)
    function _runReminderTick() {
        var evs = _getRegisteredEventsForCurrentUser();
        if (!evs || !evs.length) {
            console.log('No registered events for current user — reminders skipped.');
            return;
        }
        // wrap index
        if (_regReminderIndex >= evs.length) _regReminderIndex = 0;
        var ev = evs[_regReminderIndex];
        _regReminderIndex = (_regReminderIndex + 1) % evs.length;

        // message text (2-hour reminder wording)
        var title = 'Reminder — ~2 hours left';
        var body = 'Reminder: ~2 hours left for "' + (ev.title || 'your event') + '" to start. (' + (ev.when || 'time unknown') + ')';

        // show native (best-effort) and always show dark glass + beep
        _notifyNative(title, body, 'regrem_' + (ev.id || Math.random())).then(function() {
            _showDarkGlassNotification(title, body, 6000);
            _reminderBeep(300, 760);
        }).catch(function() {
            _showDarkGlassNotification(title, body, 6000);
            _reminderBeep(300, 760);
        });
    }

    // start cycling reminders: intervalSeconds default 10
    window.startRegisteredReminders = function(intervalSeconds) {
        intervalSeconds = Number(intervalSeconds) || 10;
        if (intervalSeconds < 3) intervalSeconds = 3;
        // stop existing if running
        if (_regReminderInterval) {
            clearInterval(_regReminderInterval);
            _regReminderInterval = null;
        }
        _regReminderIntervalMs = intervalSeconds * 1000;
        _regReminderIndex = 0;
        _regReminderStartAt = Date.now();
        // immediate first tick then interval
        _runReminderTick();
        _regReminderInterval = setInterval(_runReminderTick, _regReminderIntervalMs);
        console.log('Registered reminders started every', intervalSeconds, 's');
    };

    window.stopRegisteredReminders = function() {
        if (_regReminderInterval) {
            clearInterval(_regReminderInterval);
            _regReminderInterval = null;
            console.log('Registered reminders stopped.');
        } else {
            console.log('No registered reminder process running.');
        }
    };

    window.muteReminderSound = function() {
        _regSoundMuted = true;
        console.log('Reminder sound muted.');
    };
    window.unmuteReminderSound = function() {
        _regSoundMuted = false;
        console.log('Reminder sound unmuted.');
    };

    // expose quick status
    window.registeredRemindersStatus = function() {
        return { running: !!_regReminderInterval, intervalSec: _regReminderIntervalMs / 1000, index: _regReminderIndex };
    };

})();


// --------- Auto-start registered reminders on events.html ----------
window.addEventListener('DOMContentLoaded', function() {
    try {
        var path = (location.pathname || '').toLowerCase();
        if (!path.includes('events.html') && path !== '/' && !path.endsWith('index.html')) {
            // only auto-start on events page (or you can remove this guard if you want site-wide)
            return;
        }

        // If function exists and not already running, start with 10s interval
        if (typeof startRegisteredReminders === 'function') {
            try {
                // only start if not already running (some implementations expose status)
                var alreadyRunning = false;
                try {
                    var st = window.registeredRemindersStatus && window.registeredRemindersStatus();
                    alreadyRunning = st && st.running;
                } catch (e) { alreadyRunning = false; }

                if (!alreadyRunning) {
                    // start immediately with 10 second interval
                    startRegisteredReminders(20);
                    console.log('Auto-started registered reminders every 10s.');
                } else {
                    console.log('Registered reminders already running; auto-start skipped.');
                }
            } catch (err) {
                console.warn('Could not auto-start startRegisteredReminders:', err);
            }
        } else {
            console.warn('startRegisteredReminders not found — auto-start skipped.');
        }
    } catch (e) {
        console.warn('Auto-start init error', e);


    }
});
/* ===== Fix: close modal when clicking/tapping outside the centered panel =====
   Paste at the end of script.js (append-only). This will:
     - close modal when clicking backdrop OR anywhere outside the .modal-panel
     - support touch events
     - respect existing appCloseModal/appOpenModal functions
*/

(function() {
    // helper to close all open modals (uses existing helper if available)
    function closeModalById(id) {
        if (!id) return;
        if (window.appCloseModal && typeof window.appCloseModal === 'function') {
            try { window.appCloseModal(id); return; } catch (e) { /* fall back */ }
        }
        var m = document.getElementById(id);
        if (m) {
            m.classList.add('hidden');
            m.setAttribute('aria-hidden', 'true');
        }
    }

    // close all currently visible modals (safe)
    function closeAllVisibleModals() {
        var modals = document.querySelectorAll('.modal:not(.hidden)');
        modals.forEach(function(m) {
            var id = m.id || null;
            if (id) closeModalById(id);
            else {
                m.classList.add('hidden');
                m.setAttribute('aria-hidden', 'true');
            }
        });
    }

    // global click handler: if click target is the backdrop or outside the modal-panel, close
    document.addEventListener('click', function(e) {
        try {
            var target = e.target;
            if (!target) return;

            // if clicked explicitly on an element with data-close attribute, let existing handler run
            if (target.getAttribute && target.getAttribute('data-close')) return;

            // If clicked on a .modal-backdrop element => close the nearest modal
            if (target.classList && target.classList.contains('modal-backdrop')) {
                var modal = target.closest('.modal');
                if (modal && modal.id) closeModalById(modal.id);
                else if (modal) modal.classList.add('hidden');
                return;
            }

            // If clicked anywhere that is NOT inside a .modal-panel but some modal is open -> close those modals
            var insidePanel = !!target.closest('.modal-panel');
            var anyOpenModal = !!document.querySelector('.modal:not(.hidden)');
            if (!insidePanel && anyOpenModal) {
                // avoid closing if click was on a control like nav or dropdown that intentionally sits above modals
                // but for most cases we close
                closeAllVisibleModals();
            }
        } catch (err) {
            console.warn('modal outside-click handler error', err);
        }
    }, true); // use capture to catch clicks reliably after scroll

    // Touch support: tap outside closes modal
    document.addEventListener('touchstart', function(e) {
        try {
            var t = e.target;
            if (!t) return;
            var inside = !!t.closest('.modal-panel');
            var anyOpen = !!document.querySelector('.modal:not(.hidden)');
            if (!inside && anyOpen) closeAllVisibleModals();
        } catch (err) { /* ignore */ }
    }, { passive: true });

    // Also handle Esc to close (safe)
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeAllVisibleModals();
        }
    });

})();
/* ===== Organizer: trigger sheen sweep + staggered event animations =====
   Append this block to the end of script.js (safe, visual-only).
======================================================================= */

(function() {
    // safe helper: run fn when an element appears in DOM (MutationObserver fallback)
    function onElement(selector, cb, once) {
        var el = document.querySelector(selector);
        if (el) { cb(el); if (once) return; }
        var mo = new MutationObserver(function(muts, obs) {
            var e = document.querySelector(selector);
            if (e) {
                cb(e);
                if (once) obs.disconnect();
            }
        });
        mo.observe(document.documentElement, { childList: true, subtree: true });
        return mo;
    }

    // 1) sheen sweep when organizer panel opens or when heading exists on organizer page
    function triggerSheenOnce() {
        var heading = document.querySelector('.organizer-heading.heading-shine');
        if (!heading) return;
        // add data-sweep so CSS plays the sweepOnceFast animation once
        heading.setAttribute('data-sweep', 'true');
        // remove attribute after animation completes so future opens can re-trigger if needed
        setTimeout(function() { heading.removeAttribute('data-sweep'); }, 1500);
    }

    // Watch for organizer modal open: when a modal-panel with organizer content is shown, trigger sheen
    onElement('.modal-panel .organizer-heading.heading-shine', function(el) {
        // If modal is already visible, trigger once
        // We also hook clicks that open organizer modal (common pattern)
        triggerSheenOnce();
    }, true);

    // Additionally, if on organizer page (organizer.html) trigger on load
    try {
        var path = (location.pathname || '').toLowerCase();
        if (path.includes('organizer.html') || document.querySelector('.organizer-heading')) {
            // small delay so CSS and fonts load first
            setTimeout(triggerSheenOnce, 260);
        }
    } catch (e) { /* ignore */ }

    // 2) stagger organizer-event-card entrance (safe)
    function staggerOrganizerCards() {
        var cards = Array.prototype.slice.call(document.querySelectorAll('.organizer-event-card'));
        if (!cards.length) return;
        cards.forEach(function(card, i) {
            // if CSS already animates, we just set a small inline animation delay
            var delay = 120 + i * 90; // ms
            card.style.animationDelay = (delay / 1000) + 's';
            // also add a tiny transform origin reset to ensure smoothness
            card.style.transformOrigin = 'center';
        });
    }

    // run when organizer events container exists
    onElement('#organizerEventsList, .organizer-event-card', function() {
        // run after a brief pause to let DOM settle
        setTimeout(staggerOrganizerCards, 120);
    }, true);

    // If new organizer cards are appended later (e.g., after creating an event), observe and restagger
    var list = document.getElementById('organizerEventsList');
    if (list) {
        var obs = new MutationObserver(function(muts) {
            // reapply stagger when new nodes added
            var added = muts.some(m => m.addedNodes && m.addedNodes.length);
            if (added) setTimeout(staggerOrganizerCards, 80);
        });
        obs.observe(list, { childList: true, subtree: false });
    }
})();
// ========== GLOBAL FLOATING PARTICLES (ALL PAGES) ==========
(function() {
    for (let i = 0; i < 30; i++) {
        const p = document.createElement("div");
        p.className = "particle-global";
        p.style.left = Math.random() * 100 + "vw";
        p.style.top = Math.random() * 140 + "vh";
        p.style.animationDelay = (Math.random() * 12) + "s";
        document.body.appendChild(p);
    }
})();
/* ===== Auto-highlight & pulse "Personalized" / AI filter chips and make active nav pop =====
   Append this at the end of script.js (safe, minimal, non-destructive)
======================================================================= */
(function() {
    // small helper to find filter buttons by visible text
    function findFilterBtnByText(query) {
        var nodes = Array.from(document.querySelectorAll('.filter-btn'));
        query = (query || '').toLowerCase();
        return nodes.find(function(n) {
            return (n.textContent || '').toLowerCase().indexOf(query) !== -1;
        }) || null;
    }

    // add highlighted class to personalized tab (if present)
    function highlightPersonalTab() {
        var btn = findFilterBtnByText('personal') || findFilterBtnByText('ai') || document.querySelector('.filter-btn[data-filter="personalized"]');
        if (!btn) return;
        btn.classList.add('highlighted');
        // short pulse to draw attention (remove after)
        btn.classList.add('pulse');
        setTimeout(function() { btn.classList.remove('pulse'); }, 1400);
    }

    // small pop animation for nav active item (on load)
    function popActiveNav() {
        var nav = document.querySelector('.nav-link.active');
        if (!nav) return;
        nav.style.transition = 'transform 260ms cubic-bezier(.2,.9,.3,1), box-shadow 260ms ease';
        nav.style.transform = 'translateY(-6px) scale(1.03)';
        setTimeout(function() { nav.style.transform = ''; }, 380);
    }

    // run on DOM ready
    document.addEventListener('DOMContentLoaded', function() {
        try {
            highlightPersonalTab();
            popActiveNav();
        } catch (e) { console.warn('tab highlight err', e); }
    });

    // also re-apply if filter buttons change dynamically (e.g., generated later)
    var mo = new MutationObserver(function(muts) {
        if (document.querySelector('.filter-btn.highlighted')) return;
        highlightPersonalTab();
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });

})();
/* ===== Organizer auth + create-event glue (append-only) =====
   Paste this block at the END of script.js. Visual-only + storage.
   Keeps your theme and existing features untouched.
================================================================ */

(function() {
    /* ---------- helpers for storage ---------- */
    function getOrgUsers() {
        try { return JSON.parse(localStorage.getItem('ceh_org_users') || '{}'); } catch (e) { return {}; }
    }

    function saveOrgUsers(map) {
        localStorage.setItem('ceh_org_users', JSON.stringify(map));
    }

    function getOrgCurrent() {
        return localStorage.getItem('ceh_org_current') || null;
    }

    function setOrgCurrent(email) {
        if (email) localStorage.setItem('ceh_org_current', email);
        else localStorage.removeItem('ceh_org_current');
    }

    function getEventsArray() {
        try { return JSON.parse(localStorage.getItem('ceh_events') || '[]'); } catch (e) { return []; }
    }

    function saveEventsArray(arr) {
        localStorage.setItem('ceh_events', JSON.stringify(arr));
        // Try to notify other open tabs/pages by updating a fingerprint (helps refresh listeners)
        localStorage.setItem('ceh_events_last_update', Date.now().toString());
    }

    /* ---------- DOM references ---------- */
    var authSection = document.getElementById('orgAuthSection');
    var createSection = document.getElementById('orgCreateSection');
    var orgSignedName = document.getElementById('orgSignedName');
    var orgEventsContainer = document.getElementById('orgEventsContainer');

    var signupForm = document.getElementById('orgSignupForm');
    var loginForm = document.getElementById('orgLoginForm');
    var logoutBtn = document.getElementById('orgLogoutBtn');

    var createForm = document.getElementById('orgCreateForm');
    var evtCreateBtn = document.getElementById('evtCreateBtn');
    var evtClearBtn = document.getElementById('evtClearBtn');

    // quick safe guard: if elements not found, gracefully exit (no error)
    if (!authSection || !createSection) {
        // nothing to do if this page doesn't have the organizer layout
        return;
    }

    /* ---------- UI helpers ---------- */
    function showAuthSection() {
        authSection.classList.remove('hidden');
        authSection.setAttribute('aria-hidden', 'false');
        createSection.classList.add('hidden');
        createSection.setAttribute('aria-hidden', 'true');
    }

    function showCreateSection() {
        authSection.classList.add('hidden');
        authSection.setAttribute('aria-hidden', 'true');
        createSection.classList.remove('hidden');
        createSection.setAttribute('aria-hidden', 'false');
    }

    function updateSignedInUI() {
        var email = getOrgCurrent();
        var users = getOrgUsers();
        if (email && users[email]) {
            orgSignedName && (orgSignedName.textContent = users[email].name || email);
            showCreateSection();
            renderOrgCreatedEvents();
        } else {
            orgSignedName && (orgSignedName.textContent = '');
            showAuthSection();
        }
    }

    /* ---------- Signup handling ---------- */
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var name = (document.getElementById('orgSignupName') || {}).value || '';
            var email = (document.getElementById('orgSignupEmail') || {}).value || '';
            var password = (document.getElementById('orgSignupPassword') || {}).value || '';
            var org = (document.getElementById('orgSignupOrg') || {}).value || '';

            if (!name || !email || !password) {
                var msg = document.getElementById('orgSignupMsg');
                if (msg) msg.textContent = 'Please fill name, email and password.';
                return;
            }

            var users = getOrgUsers();
            if (users[email]) {
                var msg = document.getElementById('orgSignupMsg');
                if (msg) msg.textContent = 'Account already exists. Please login.';
                return;
            }

            users[email] = { name: name.trim(), email: email.trim(), password: password, org: org || '' };
            saveOrgUsers(users);
            setOrgCurrent(email);
            // clear messages and forms
            signupForm.reset();
            var msg = document.getElementById('orgSignupMsg');
            if (msg) msg.textContent = 'Account created — you are signed in.';
            // update UI
            updateSignedInUI();
        });
    }

    /* ---------- Login handling ---------- */
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var email = (document.getElementById('orgLoginEmail') || {}).value || '';
            var password = (document.getElementById('orgLoginPassword') || {}).value || '';

            if (!email || !password) {
                var msg = document.getElementById('orgLoginMsg');
                if (msg) msg.textContent = 'Please enter email and password.';
                return;
            }

            var users = getOrgUsers();
            if (!users[email]) {
                var msg = document.getElementById('orgLoginMsg');
                if (msg) msg.textContent = 'No account found. Please sign up.';
                return;
            }
            if (users[email].password !== password) {
                var msg = document.getElementById('orgLoginMsg');
                if (msg) msg.textContent = 'Incorrect password.';
                return;
            }

            setOrgCurrent(email);
            loginForm.reset();
            var msg = document.getElementById('orgLoginMsg');
            if (msg) msg.textContent = 'Signed in.';
            updateSignedInUI();
        });
    }

    /* ---------- Logout / switch account ---------- */
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            setOrgCurrent(null);
            updateSignedInUI();
            showToast && showToast('Signed out');
        });
    }

    // Switch buttons (if present in your layout to toggle auth forms)
    var switchToSignup = document.getElementById('orgSwitchToSignup');
    var switchToLogin = document.getElementById('orgSwitchToLogin');
    if (switchToSignup) switchToSignup.addEventListener('click', function() { /* focus signup */
        (document.getElementById('orgSignupName') || {}).focus();
    });
    if (switchToLogin) switchToLogin.addEventListener('click', function() { /* focus login */
        (document.getElementById('orgLoginEmail') || {}).focus();
    });

    /* ---------- Create event handling ---------- */
    if (createForm) {
        createForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var email = getOrgCurrent();
            if (!email) {
                alert('Please sign in as an organizer first.');
                updateSignedInUI();
                return;
            }

            var title = (document.getElementById('evtTitle') || {}).value || '';
            var category = (document.getElementById('evtCategory') || {}).value || '';
            var date = (document.getElementById('evtDate') || {}).value || '';
            var venue = (document.getElementById('evtVenue') || {}).value || '';
            var seats = parseInt((document.getElementById('evtSeats') || {}).value || '0', 10) || 0;
            var deadline = (document.getElementById('evtDeadline') || {}).value || '';
            var desc = (document.getElementById('evtDesc') || {}).value || '';

            if (!title || !category) { alert('Please provide at least title and category.'); return; }

            var events = getEventsArray();
            var id = 'evt_' + (Date.now()) + '_' + Math.round(Math.random() * 9999);
            var created = {
                id: id,
                title: title.trim(),
                category: category.trim().toLowerCase(),
                date: date,
                venue: venue,
                totalSeats: seats,
                seatsFilled: 0,
                deadline: deadline,
                description: desc,
                organizer: email,
                createdAt: Date.now()
            };

            events.unshift(created); // newest first
            saveEventsArray(events);

            // reset form & render list
            createForm.reset();
            renderOrgCreatedEvents();
            renderEventsToGrid(); // also push to students view if events.html loaded
            showToast && showToast('Event created');
        });
    }

    if (evtClearBtn) {
        evtClearBtn.addEventListener('click', function(e) {
            e.preventDefault();
            createForm.reset();
        });
    }

    /* ---------- Render organizer-created events in organizer.html ---------- */
    function renderOrgCreatedEvents() {
        if (!orgEventsContainer) return;
        orgEventsContainer.innerHTML = '';
        var email = getOrgCurrent();
        if (!email) {
            orgEventsContainer.innerHTML = '<div class="muted">You have not created any events yet.</div>';
            return;
        }
        var events = getEventsArray().filter(function(ev) { return ev.organizer === email; });
        if (!events.length) {
            orgEventsContainer.innerHTML = '<div class="muted">You have not created any events yet.</div>';
            return;
        }

        events.forEach(function(ev) {
            var card = document.createElement('div');
            card.className = 'organizer-event-card';
            card.innerHTML = '' +
                '<div style="display:flex; justify-content:space-between; align-items:start; gap:10px;">' +
                '<div style="flex:1"><strong style="font-size:1rem;">' + escapeHtml(ev.title) + '</strong><div style="color:var(--muted); margin-top:6px;">' + escapeHtml(ev.category) + ' • ' + escapeHtml(ev.date) + '</div></div>' +
                '<div style="text-align:right; min-width:110px;"><div style="font-weight:700;">Seats: ' + (ev.totalSeats || 0) + '</div><div style="color:var(--muted); font-size:0.85rem;">ID: ' + escapeHtml(ev.id) + '</div></div>' +
                '</div>' +
                '<div style="margin-top:8px; color:var(--muted)">' + escapeHtml(ev.description || '') + '</div>';
            orgEventsContainer.appendChild(card);
        });
    }

    /* ---------- Render saved events into #eventsGrid on events.html (if present) ---------- */
    function renderEventsToGrid() {
        var grid = document.getElementById('eventsGrid');
        if (!grid) return;
        // keep existing static cards if you want; here we append the stored events (non-destructive)
        // Remove any previously auto-rendered cards to prevent duplicates (mark them with data-auto="1")
        Array.from(grid.querySelectorAll('[data-auto-render="1"]')).forEach(function(n) { n.remove(); });

        var events = getEventsArray();
        // build cards (we'll show many — newest first)
        events.forEach(function(ev) {
            var card = document.createElement('div');
            card.className = 'event-card';
            card.setAttribute('data-category', ev.category || 'other');
            card.setAttribute('data-auto-render', '1');

            // optional symbol instead of emoji
            var symbol = '◆';
            var html = '' +
                '<div class="event-image">' + symbol + '</div>' +
                '<div class="event-content">' +
                '<h3 class="event-title">' + escapeHtml(ev.title) + '</h3>' +
                '<p class="event-category">' + escapeHtml(ev.category) + '</p>' +
                '<p class="event-date">' + escapeHtml(ev.date) + '</p>' +
                '<p class="event-description">' + escapeHtml(ev.description || '') + '</p>' +
                '<div style="display:flex; gap:10px; align-items:center; justify-content:center; margin-top:10px;">' +
                '<button class="event-btn">Register Now</button>' +
                '<button class="view-btn">View</button>' +
                '</div>' +
                '</div>';
            card.innerHTML = html;
            grid.prepend(card); // newest first at the top
        });

        // re-run filter logic (if you have it) by simulating a click on the active filter or calling applyFilters if present
        try {
            var applyFn = window.applyFilters || null;
            if (typeof applyFn === 'function') applyFn();
            else {
                // call existing code that adds active class, or trigger click on 'All'
                var active = document.querySelector('.filter-btn.active');
                if (active) active.click();
                else {
                    var allBtn = Array.from(document.querySelectorAll('.filter-btn')).find(b => (b.textContent || '').toLowerCase().trim() === 'all');
                    if (allBtn) allBtn.click();
                }
            }
        } catch (e) { /* ignore */ }
    }

    /* ---------- small escapeHtml helper ---------- */
    function escapeHtml(s) {
        if (s === null || s === undefined) return '';
        return String(s).replace(/[&<>"'`=\/]/g, function(ch) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[ch] || ch;
        });
    }

    /* ---------- Storage event listener: when events updated in another tab, refresh grids ---------- */
    window.addEventListener('storage', function(ev) {
        if (ev.key === 'ceh_events' || ev.key === 'ceh_events_last_update') {
            // re-render grids and organizer list
            renderEventsToGrid();
            renderOrgCreatedEvents();
        }
    });

    /* ---------- initial UI setup ---------- */
    // hide or show depending on current org login state
    updateSignedInUI();

    // also render events to events grid if user is on events page
    renderEventsToGrid();

})();
/* ================= Organizer auth + OTP + event creation (append-only) =================
   - Paste this at the very end of script.js
   - Relies on organizer.html having:
       #orgAuthSection   (login/signup area)
       #orgCreateSection (create area, initially hidden)
       #orgLoginForm, #orgSignupForm, #orgLoginMsg, #orgSignupMsg
       #orgSignedName, #orgLogoutBtn, #orgCreateForm, #orgEventsContainer
   - Uses localStorage.ceh_org_users, localStorage.ceh_org_current, localStorage.ceh_events
====================================================================================== */
(function() {
    // --- helpers for org users & events storage ---
    function getOrgUsers() {
        try { return JSON.parse(localStorage.getItem('ceh_org_users') || '{}'); } catch (e) { return {}; }
    }

    function saveOrgUsers(u) { localStorage.setItem('ceh_org_users', JSON.stringify(u || {})); }

    function setCurrentOrg(email) {
        if (email) localStorage.setItem('ceh_org_current', email);
        else localStorage.removeItem('ceh_org_current');
        refreshOrgUI();
    }

    function getCurrentOrg() { return localStorage.getItem('ceh_org_current') || null; }

    function getEvents() {
        try { return JSON.parse(localStorage.getItem('ceh_events') || '[]'); } catch (e) { return []; }
    }

    function saveEvents(ev) { localStorage.setItem('ceh_events', JSON.stringify(ev || [])); }

    // --- DOM elements (may be absent on other pages) ---
    const authSection = document.getElementById('orgAuthSection');
    const createSection = document.getElementById('orgCreateSection');
    const loginForm = document.getElementById('orgLoginForm');
    const signupForm = document.getElementById('orgSignupForm');
    const loginMsg = document.getElementById('orgLoginMsg');
    const signupMsg = document.getElementById('orgSignupMsg');
    const signedNameEl = document.getElementById('orgSignedName');
    const logoutBtn = document.getElementById('orgLogoutBtn');
    const createForm = document.getElementById('orgCreateForm');
    const eventsContainer = document.getElementById('orgEventsContainer');

    // safe guard: if this page doesn't have those elements, do nothing
    if (!authSection || !createSection || !loginForm || !signupForm || !createForm || !eventsContainer) {
        return;
    }

    // --- UI helpers ---
    function showAuthOnly() {
        authSection.classList.remove('hidden');
        authSection.setAttribute('aria-hidden', 'false');
        createSection.classList.add('hidden');
        createSection.setAttribute('aria-hidden', 'true');
    }

    function showCreateOnly() {
        authSection.classList.add('hidden');
        authSection.setAttribute('aria-hidden', 'true');
        createSection.classList.remove('hidden');
        createSection.setAttribute('aria-hidden', 'false');
    }

    function refreshOrgUI() {
        const current = getCurrentOrg();
        const users = getOrgUsers();
        if (current && users[current]) {
            // show create section
            showCreateOnly();
            const user = users[current];
            if (signedNameEl) signedNameEl.textContent = user.name || current;
            renderCreatedEvents();
        } else {
            // show auth
            showAuthOnly();
        }
    }

    // --- Signup flow with OTP (simulated) ---
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        signupMsg.textContent = '';
        const name = (document.getElementById('orgSignupName') || {}).value.trim();
        const email = (document.getElementById('orgSignupEmail') || {}).value.trim().toLowerCase();
        const password = (document.getElementById('orgSignupPassword') || {}).value || '';
        const org = (document.getElementById('orgSignupOrg') || {}).value || '';

        if (!name || !email || !password) {
            signupMsg.textContent = 'Please enter name, email and password.';
            return;
        }

        const users = getOrgUsers();
        if (users[email]) {
            signupMsg.textContent = 'Account already exists. Try logging in.';
            return;
        }

        // create user but mark verified: false, and store a temporary OTP
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        users[email] = {
            name: name,
            email: email,
            password: password,
            org: org || '',
            verified: false,
            otp: otp,
            otpGeneratedAt: Date.now()
        };
        saveOrgUsers(users);

        // show OTP input UI (simulate send)
        signupMsg.innerHTML = 'OTP sent (demo). Enter the 6-digit code to verify. Your OTP: <strong>' + otp + '</strong>';
        // create a small OTP input if not already present
        if (!document.getElementById('orgSignupOtp')) {
            const otpWrap = document.createElement('div');
            otpWrap.style.marginTop = '8px';
            otpWrap.innerHTML = '<input id="orgSignupOtp" placeholder="Enter OTP" style="padding:8px;border-radius:8px"/>' +
                '<button id="orgVerifyOtpBtn" class="event-btn" style="margin-left:8px">Verify OTP</button>';
            signupForm.appendChild(otpWrap);

            document.getElementById('orgVerifyOtpBtn').addEventListener('click', function() {
                const code = (document.getElementById('orgSignupOtp') || {}).value.trim();
                const users2 = getOrgUsers();
                const u = users2[email];
                if (!u) { signupMsg.textContent = 'User not found.'; return; }
                // OTP valid for 15 minutes (demo)
                const ageMin = (Date.now() - (u.otpGeneratedAt || 0)) / 60000;
                if (ageMin > 15) {
                    signupMsg.textContent = 'OTP expired. Please sign up again.';
                    delete users2[email];
                    saveOrgUsers(users2);
                    return;
                }
                if (code === u.otp) {
                    u.verified = true;
                    delete u.otp;
                    delete u.otpGeneratedAt;
                    users2[email] = u;
                    saveOrgUsers(users2);
                    setCurrentOrg(email);
                    signupMsg.textContent = 'Verified! You are now signed in.';
                    // cleanup OTP UI
                    const el = document.getElementById('orgSignupOtp');
                    if (el) el.parentElement.remove();
                    // show creation UI
                    refreshOrgUI();
                } else {
                    signupMsg.textContent = 'Invalid OTP. Try again.';
                }
            });
        }

        // don't auto-login until verified
        signupForm.reset();
    });

    // --- Login flow (if not verified prompt to request OTP verify) ---
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        loginMsg.textContent = '';
        const email = (document.getElementById('orgLoginEmail') || {}).value.trim().toLowerCase();
        const password = (document.getElementById('orgLoginPassword') || {}).value || '';
        if (!email || !password) { loginMsg.textContent = 'Please enter email and password.'; return; }
        const users = getOrgUsers();
        if (!users[email]) { loginMsg.innerHTML = 'No account found. <em>Create one on the right.</em>'; return; }
        const u = users[email];
        if (u.password !== password) { loginMsg.textContent = 'Incorrect password.'; return; }
        if (!u.verified) {
            // generate a new OTP and show verification UI
            const otp = String(Math.floor(100000 + Math.random() * 900000));
            u.otp = otp;
            u.otpGeneratedAt = Date.now();
            users[email] = u;
            saveOrgUsers(users);
            loginMsg.innerHTML = 'Account not verified. OTP sent (demo). Enter OTP: <strong>' + otp + '</strong>';
            if (!document.getElementById('orgLoginOtp')) {
                const node = document.createElement('div');
                node.style.marginTop = '8px';
                node.innerHTML = '<input id="orgLoginOtp" placeholder="Enter OTP" style="padding:8px;border-radius:8px"/>' +
                    '<button id="orgLoginVerifyBtn" class="event-btn" style="margin-left:8px">Verify</button>';
                loginForm.appendChild(node);
                document.getElementById('orgLoginVerifyBtn').addEventListener('click', function() {
                    const code = (document.getElementById('orgLoginOtp') || {}).value.trim();
                    const users2 = getOrgUsers();
                    const uu = users2[email];
                    if (!uu) { loginMsg.textContent = 'User not found.'; return; }
                    const ageMin = (Date.now() - (uu.otpGeneratedAt || 0)) / 60000;
                    if (ageMin > 15) {
                        loginMsg.textContent = 'OTP expired. Please log in again.';
                        delete users2[email].otp;
                        saveOrgUsers(users2);
                        return;
                    }
                    if (code === uu.otp) {
                        uu.verified = true;
                        delete uu.otp;
                        delete uu.otpGeneratedAt;
                        users2[email] = uu;
                        saveOrgUsers(users2);
                        setCurrentOrg(email);
                        loginMsg.textContent = 'Verified & signed in.';
                        // cleanup otp UI
                        const el = document.getElementById('orgLoginOtp');
                        if (el) el.parentElement.remove();
                        refreshOrgUI();
                    } else {
                        loginMsg.textContent = 'Invalid OTP.';
                    }
                });
            }
            return;
        }
        // success
        setCurrentOrg(email);
        loginMsg.textContent = 'Signed in.';
        loginForm.reset();
    });

    // small "switch to signup/login" helpers if your buttons exist
    const switchToSignup = document.getElementById('orgSwitchToSignup');
    const switchToLogin = document.getElementById('orgSwitchToLogin');
    if (switchToSignup) switchToSignup.addEventListener('click', function() { /* focus first signup field */ document.getElementById('orgSignupName').focus(); });
    if (switchToLogin) switchToLogin.addEventListener('click', function() { document.getElementById('orgLoginEmail').focus(); });

    // logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            setCurrentOrg(null);
            // show auth
            refreshOrgUI();
            // optional toast
            if (window.showToast) window.showToast('Organizer signed out');
        });
    }

    // --- Create event: save into ceh_events and show in organizer list ---
    createForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const current = getCurrentOrg();
        if (!current) { alert('Please sign in as an organizer first.'); return; }

        // read inputs
        const title = (document.getElementById('evtTitle') || {}).value.trim();
        const category = (document.getElementById('evtCategory') || {}).value.trim() || 'General';
        const date = (document.getElementById('evtDate') || {}).value.trim() || '';
        const venue = (document.getElementById('evtVenue') || {}).value.trim() || '';
        const seats = parseInt((document.getElementById('evtSeats') || {}).value, 10) || 0;
        const deadline = (document.getElementById('evtDeadline') || {}).value.trim() || '';
        const desc = (document.getElementById('evtDesc') || {}).value.trim() || '';

        if (!title) { alert('Please enter event title.'); return; }

        const events = getEvents();
        // create event object
        const id = 'evt_' + Date.now() + '_' + Math.floor(Math.random() * 9000);
        const item = {
            id: id,
            title: title,
            category: category.toLowerCase(),
            displayCategory: category,
            date: date,
            venue: venue,
            seatsTotal: seats,
            seatsFilled: 0,
            deadline: deadline,
            description: desc,
            organizer: current,
            createdAt: Date.now()
        };
        events.unshift(item); // newest first
        saveEvents(events);

        // render new item into organizer list
        renderCreatedEvents();

        // clear form
        createForm.reset();
        if (window.showToast) window.showToast('Event created');
    });

    // render created events for this organizer
    function renderCreatedEvents() {
        const current = getCurrentOrg();
        const all = getEvents();
        // filter to only events created by this organizer (email)
        const mine = all.filter(ev => ev.organizer === current);
        eventsContainer.innerHTML = '';
        if (!mine.length) {
            eventsContainer.innerHTML = '<div class="muted">You have not created any events yet.</div>';
            return;
        }
        mine.forEach(ev => {
            const card = document.createElement('div');
            card.className = 'organizer-event-card';
            card.style.padding = '12px';
            card.style.borderRadius = '10px';
            card.style.background = 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))';
            card.style.border = '1px solid rgba(255,255,255,0.03)';
            card.style.color = '#fff';
            card.innerHTML = '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                '<div style="font-weight:800; font-size:1rem;">' + escapeHtml(ev.title) + '</div>' +
                '<div style="font-size:0.9rem; color:rgba(255,255,255,0.8)">' + escapeHtml(ev.displayCategory || ev.category) + '</div>' +
                '</div>' +
                '<div style="margin-top:6px; color:rgba(255,255,255,0.85)">' + escapeHtml(ev.date || ev.venue || '') + '</div>' +
                '<div style="margin-top:8px; color:rgba(255,255,255,0.8); font-size:0.95rem;">' + escapeHtml(ev.description || '') + '</div>' +
                '<div style="margin-top:8px; display:flex; gap:8px;">' +
                '<button class="organizer-action-btn" data-evt-id="' + ev.id + '">Edit</button>' +
                '<button class="organizer-action-btn delete-evt" data-evt-id="' + ev.id + '">Delete</button>' +
                '</div>';
            eventsContainer.appendChild(card);
        });
    }

    // delete event action (delegated)
    eventsContainer.addEventListener('click', function(e) {
        const t = e.target;
        if (!t) return;
        if (t.classList && t.classList.contains('delete-evt')) {
            const id = t.getAttribute('data-evt-id');
            if (!id) return;
            if (!confirm('Delete this event?')) return;
            let events = getEvents();
            events = events.filter(ev => ev.id !== id);
            saveEvents(events);
            renderCreatedEvents();
            if (window.showToast) window.showToast('Event deleted');
        }
        // future: handle edit button
    });

    // small HTML-escape helper
    function escapeHtml(s) {
        if (!s) return '';
        return String(s).replace(/[&<>"'`=\/]/g, function(c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[c];
        });
    }

    // initial UI state when page loads
    document.addEventListener('DOMContentLoaded', function() {
        // if an organizer is already logged in, show create section
        refreshOrgUI();
    });
})();