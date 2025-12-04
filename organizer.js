/* organizer.js — organizer portal full implementation
   - Sign up / Login (email/password)
   - Demo OTP flow (OTP shown in UI for prototype)
   - Must be verified to create events
   - Events stored in localStorage.ceh_events
   - Organizers stored in localStorage.ceh_orgs
   - Safe, self-contained, non-destructive
*/

(function() {
    /* ------- Helpers (storage + HTML) ------- */
    function safeGet(key, def) { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(def)); } catch (e) { return def; } }

    function safeSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { console.warn('save fail', key, e); } }

    function normEmail(s) { return s ? String(s).trim().toLowerCase() : ''; }

    function uid(prefix) { return (prefix || 'id') + '_' + Date.now() + '_' + Math.floor(Math.random() * 9000); }

    /* DOM */
    var signupName = document.getElementById('orgSignupName');
    var signupEmail = document.getElementById('orgSignupEmail');
    var signupPassword = document.getElementById('orgSignupPassword');
    var signupBtn = document.getElementById('orgSignupBtn');
    var loginBtn = document.getElementById('orgLoginBtn');
    var authMsg = document.getElementById('orgAuthMsg');
    var otpContainer = document.getElementById('orgOtpContainer');
    var otpNote = document.getElementById('orgOtpNote');
    var otpInput = document.getElementById('orgOtpInput');
    var verifyBtn = document.getElementById('orgVerifyOtpBtn');
    var resendBtn = document.getElementById('orgResendOtpBtn');

    var createForm = document.getElementById('orgCreateForm');
    var titleIn = document.getElementById('orgTitle');
    var categoryIn = document.getElementById('orgCategory');
    var dateIn = document.getElementById('orgDate');
    var timeIn = document.getElementById('orgTime');
    var venueIn = document.getElementById('orgVenue');
    var seatsIn = document.getElementById('orgSeats');
    var deadlineIn = document.getElementById('orgDeadline');
    var posterIn = document.getElementById('orgPoster');
    var descIn = document.getElementById('orgDesc');
    var createMsg = document.getElementById('orgCreateMsg');
    var eventsList = document.getElementById('orgEventsList');
    var logoutBtn = document.getElementById('logoutOrganizer');

    /* Storage keys
       ceh_orgs = { email: { name, email, password, events: [], verified: bool } }
       ceh_events = { eventId: { id, title, category, when, venue, description, seatsTotal, seatsTaken, deadline, poster, organizerEmail, createdAt } }
       ceh_org_otps = { email: { code, ts } }  (demo)
       ceh_org_current = email (string)
    */

    /* OTP helpers (demo) */
    function genOTP() { return String(Math.floor(100000 + Math.random() * 900000)); }

    function saveOtp(email, code) {
        var otps = safeGet('ceh_org_otps', {});
        otps[email] = { code: code, ts: Date.now() };
        safeSet('ceh_org_otps', otps);
    }

    function readOtp(email) { var otps = safeGet('ceh_org_otps', {}); return otps[email] || null; }

    function clearOtp(email) {
        var otps = safeGet('ceh_org_otps', {});
        if (otps[email]) {
            delete otps[email];
            safeSet('ceh_org_otps', otps);
        }
    }

    function otpValid(email, code) { var rec = readOtp(email); if (!rec) return false; if (String(rec.code) !== String(code)) return false; if (Date.now() - (rec.ts || 0) > 5 * 60 * 1000) return false; return true; }

    /* UI helpers */
    function setAuthMsg(txt) { if (authMsg) authMsg.textContent = txt || ''; }

    function showOtpUI(email, code) {
        if (!otpContainer) return;
        otpContainer.style.display = '';
        otpNote.textContent = 'OTP (demo): ' + code + ' — valid for 5 minutes.';
    }

    function hideOtpUI() {
        if (!otpContainer) return;
        otpContainer.style.display = 'none';
        otpInput.value = '';
        otpNote.textContent = '';
    }

    /* Current organizer */
    function getCurrentOrg() { return localStorage.getItem('ceh_org_current') || null; }

    function setCurrentOrg(email) {
        if (email) localStorage.setItem('ceh_org_current', email);
        else localStorage.removeItem('ceh_org_current');
        renderOrgState();
    }

    /* Render organizer UI state and events list */
    function renderOrgState() {
        var nav = getCurrentOrg();
        var orgs = safeGet('ceh_orgs', {});
        var curObj = nav && orgs[nav] ? orgs[nav] : null;

        // show/hide logout
        if (logoutBtn) logoutBtn.style.display = curObj ? 'inline-block' : 'none';

        // hide signup fields when signed in
        if (curObj) {
            if (signupName) signupName.style.display = 'none';
            if (signupEmail) signupEmail.style.display = 'none';
            if (signupPassword) signupPassword.style.display = 'none';
            if (signupBtn) signupBtn.style.display = 'none';
            if (loginBtn) loginBtn.textContent = 'Switch Account';
            setAuthMsg('Signed in as ' + (curObj.name || curObj.email));
            hideOtpUI();
        } else {
            if (signupName) signupName.style.display = '';
            if (signupEmail) signupEmail.style.display = '';
            if (signupPassword) signupPassword.style.display = '';
            if (signupBtn) signupBtn.style.display = '';
            if (loginBtn) loginBtn.textContent = 'Login';
            setAuthMsg('');
            hideOtpUI();
        }

        renderOrgEventsList();
        refreshCreateGuard(); // lock/unlock create form based on verification
    }

    function renderOrgEventsList() {
        eventsList.innerHTML = '';
        var orgs = safeGet('ceh_orgs', {});
        var events = safeGet('ceh_events', {});
        var cur = getCurrentOrg();
        if (!cur || !orgs[cur]) {
            eventsList.innerHTML = '<div class="muted">Log in to see your created events.</div>';
            return;
        }
        var my = orgs[cur].events || [];
        if (!my.length) {
            eventsList.innerHTML = '<div class="muted">You have not created any events yet.</div>';
            return;
        }
        my.forEach(function(eid) {
            var ev = events[eid];
            if (!ev) return;
            var div = document.createElement('div');
            div.className = 'event-item';
            div.innerHTML = '' +
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                '<div style="font-weight:800;">' + escapeHtml(ev.title) + '</div>' +
                '<div style="font-size:0.85rem;color:rgba(255,255,255,0.7)">' + (ev.category || '') + '</div>' +
                '</div>' +
                '<div style="margin-top:6px;color:rgba(255,255,255,0.8)">' + escapeHtml(ev.when) + ' • ' + escapeHtml(ev.venue) + '</div>' +
                '<div style="margin-top:8px;display:flex;gap:8px;">' +
                '<button class="small-btn" data-eid="' + escapeHtml(ev.id) + '" data-act="edit">Edit</button>' +
                '<button class="small-btn" data-eid="' + escapeHtml(ev.id) + '" data-act="delete" style="background:#ff6b6b">Delete</button>' +
                '</div>';
            eventsList.appendChild(div);
        });
    }

    function escapeHtml(s) { if (!s) return ''; return String(s).replace(/[&<>"'`=\/]/g, function(ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;' })[ch]; }); }

    /* Signup / Login / OTP flows */
    if (signupBtn) {
        signupBtn.addEventListener('click', function(e) {
            e && e.preventDefault();
            var name = signupName && signupName.value ? signupName.value.trim() : '';
            var emailRaw = signupEmail && signupEmail.value ? signupEmail.value : '';
            var email = normEmail(emailRaw);
            var pw = signupPassword && signupPassword.value ? signupPassword.value : '';
            if (!name || !email || !pw) { setAuthMsg('Please fill name, email and password.'); return; }
            var orgs = safeGet('ceh_orgs', {});
            if (orgs[email]) {
                if (orgs[email] && !orgs[email].verified) {
                    setAuthMsg('Account exists but not verified. Please login and verify OTP (demo).');
                    // send OTP for verification
                    var code = genOTP();
                    saveOtp(email, code);
                    showOtpUI(email, code);
                    sessionStorage.setItem('ceh_org_pending', email);
                } else {
                    setAuthMsg('An organizer with this email already exists. Try login.');
                }
                return;
            }
            orgs[email] = { name: name, email: email, password: pw, events: [], verified: false };
            safeSet('ceh_orgs', orgs);
            // send demo OTP & prompt verification
            var code = genOTP();
            saveOtp(email, code);
            showOtpUI(email, code);
            sessionStorage.setItem('ceh_org_pending', email);
            setAuthMsg('Account created (pending verification). Enter OTP shown below.');
            renderOrgState();
        });
    }

    if (loginBtn) {
        loginBtn.addEventListener('click', function(e) {
            e && e.preventDefault();
            var cur = getCurrentOrg();
            if (cur) {
                // switch account action: sign out
                setCurrentOrg(null);
                setAuthMsg('Signed out. Enter credentials to login as another organizer.');
                return;
            }
            var emailRaw = signupEmail && signupEmail.value ? signupEmail.value : '';
            var email = normEmail(emailRaw);
            var pw = signupPassword && signupPassword.value ? signupPassword.value : '';
            if (!email || !pw) { setAuthMsg('Enter email & password to login.'); return; }
            var orgs = safeGet('ceh_orgs', {});
            if (!orgs[email] || orgs[email].password !== pw) { setAuthMsg('Invalid organizer credentials.'); return; }
            if (orgs[email].verified) {
                localStorage.setItem('ceh_org_current', email);
                setAuthMsg('Signed in.');
                hideOtpUI();
                renderOrgState();
                return;
            }
            // not verified: send OTP & prompt
            var code = genOTP();
            saveOtp(email, code);
            showOtpUI(email, code);
            sessionStorage.setItem('ceh_org_pending', email);
            setAuthMsg('OTP sent (demo). Enter OTP below to verify and sign in.');
            renderOrgState();
        });
    }

    if (resendBtn) {
        resendBtn.addEventListener('click', function(e) {
            e && e.preventDefault();
            var pending = sessionStorage.getItem('ceh_org_pending');
            if (!pending) { setAuthMsg('No pending verification. Sign up or login first.'); return; }
            var code = genOTP();
            saveOtp(pending, code);
            showOtpUI(pending, code);
            setAuthMsg('New OTP sent (demo).');
        });
    }

    if (verifyBtn) {
        verifyBtn.addEventListener('click', function(e) {
            e && e.preventDefault();
            var code = otpInput && otpInput.value ? otpInput.value.trim() : '';
            var pending = sessionStorage.getItem('ceh_org_pending');
            if (!pending) { setAuthMsg('No pending verification.'); return; }
            if (!code) { setAuthMsg('Enter the OTP.'); return; }
            if (!otpValid(pending, code)) { setAuthMsg('Invalid or expired OTP. Click Resend.'); return; }
            // success -> mark verified
            var orgs = safeGet('ceh_orgs', {});
            if (orgs[pending]) {
                orgs[pending].verified = true;
                safeSet('ceh_orgs', orgs);
            }
            clearOtp(pending);
            sessionStorage.removeItem('ceh_org_pending');
            localStorage.setItem('ceh_org_current', pending);
            setAuthMsg('OTP verified. Signed in as ' + pending);
            hideOtpUI();
            renderOrgState();
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e && e.preventDefault();
            setCurrentOrg(null);
            setAuthMsg('Signed out.');
        });
    }

    /* Create event logic (only allowed when verified) */
    function canCreate() {
        var cur = getCurrentOrg();
        if (!cur) return false;
        var orgs = safeGet('ceh_orgs', {});
        return !!(orgs[cur] && orgs[cur].verified);
    }

    function refreshCreateGuard() {
        var form = createForm;
        if (!form) return;
        var els = Array.prototype.slice.call(form.querySelectorAll('input,textarea,select,button'));
        var allowed = canCreate();
        els.forEach(function(el) {
            if (el.id === 'logoutOrganizer') return;
            el.disabled = !allowed;
        });
        var notice = document.getElementById('orgAuthNotice');
        if (!allowed) {
            if (!notice) {
                notice = document.createElement('div');
                notice.id = 'orgAuthNotice';
                notice.className = 'muted';
                notice.style.margin = '10px 0';
                notice.style.padding = '10px';
                notice.style.borderRadius = '8px';
                notice.style.color = '#fff';
                notice.style.fontWeight = '600';
                notice.textContent = 'You must be signed in and OTP-verified as an Organizer before creating events.';
                form.parentNode.insertBefore(notice, form);
            } else {
                notice.textContent = 'You must be signed in and OTP-verified as an Organizer before creating events.';
            }
        } else {
            if (notice) notice.remove();
        }
    }

    // original create form submit handler
    if (createForm) {
        createForm.addEventListener('submit', function(e) {
            e && e.preventDefault();
            if (!canCreate()) {
                createMsg.textContent = 'You must sign in & verify first.';
                return;
            }
            // read fields
            var title = titleIn.value.trim();
            var category = categoryIn.value.trim();
            var date = dateIn.value.trim();
            var time = timeIn.value.trim();
            var venue = venueIn.value.trim();
            var seats = parseInt(seatsIn.value, 10) || 0;
            var deadline = deadlineIn.value.trim();
            var poster = posterIn.value.trim();
            var desc = descIn.value.trim();
            if (!title || !category || !date || !time || !venue || !seats || !deadline) { createMsg.textContent = 'Please fill required fields.'; return; }

            var id = uid('evt');
            var when = date + ' • ' + time;
            var ev = {
                id: id,
                title: title,
                category: category,
                when: when,
                venue: venue,
                description: desc,
                seatsTotal: seats,
                seatsTaken: 0,
                deadline: deadline,
                poster: poster,
                organizerEmail: getCurrentOrg(),
                createdAt: Date.now()
            };

            var events = safeGet('ceh_events', {});
            events[id] = ev;
            safeSet('ceh_events', events);

            // add to organizer record
            var orgs = safeGet('ceh_orgs', {});
            var cur = getCurrentOrg();
            if (!orgs[cur]) orgs[cur] = { name: cur, email: cur, password: '', events: [], verified: true };
            orgs[cur].events = orgs[cur].events || [];
            orgs[cur].events.push(id);
            safeSet('ceh_orgs', orgs);

            createMsg.textContent = 'Event created.';
            createForm.reset();
            renderOrgEventsList();
        });
    }

    /* Edit / Delete via delegation */
    if (eventsList) {
        eventsList.addEventListener('click', function(e) {
            var t = e.target;
            var act = t && t.getAttribute && t.getAttribute('data-act');
            var eid = t && t.getAttribute && t.getAttribute('data-eid');
            if (!act || !eid) return;
            var events = safeGet('ceh_events', {});
            var orgs = safeGet('ceh_orgs', {});
            var cur = getCurrentOrg();

            if (act === 'delete') {
                if (!confirm('Delete this event?')) return;
                if (events[eid]) delete events[eid];
                safeSet('ceh_events', events);
                if (orgs[cur] && orgs[cur].events) orgs[cur].events = orgs[cur].events.filter(function(x) { return x !== eid; });
                safeSet('ceh_orgs', orgs);
                renderOrgEventsList();
            } else if (act === 'edit') {
                var ev = events[eid];
                if (!ev) return;
                // load into create form for edit; we will create a NEW event on submit (simple approach)
                titleIn.value = ev.title || '';
                categoryIn.value = ev.category || '';
                var parts = (ev.when || '').split('•');
                if (parts[0]) dateIn.value = parts[0].trim();
                if (parts[1]) timeIn.value = parts[1].trim();
                venueIn.value = ev.venue || '';
                seatsIn.value = ev.seatsTotal || '';
                deadlineIn.value = ev.deadline || '';
                posterIn.value = ev.poster || '';
                descIn.value = ev.description || '';
                if (confirm('Loaded event into the create form. Edit and click Create to add an updated event. Delete original if you want to remove it.')) {
                    // no further action
                }
            }
        });
    }

    /* Initialize UI on load & listen for storage changes */
    function init() {
        renderOrgState();
        // guard initial create form state
        setTimeout(refreshCreateGuard, 120);
    }

    // Listen for external changes (other tabs) and refresh UI
    window.addEventListener('storage', function(e) {
        if (e.key === 'ceh_orgs' || e.key === 'ceh_org_current' || e.key === 'ceh_events') {
            renderOrgState();
        }
    });

    // run init
    document.addEventListener('DOMContentLoaded', init);

})();