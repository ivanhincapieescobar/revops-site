/* ============================================================
   RevOps Pro — script.js
   - Meteor shower (Magic UI: Meteors)
   - Animated counters (Stats bar)
   - Reveal on scroll
   - Lead form submission → Flask backend
   - RevOps Diagnostic Engine
   ============================================================ */

/* ============================================================
   REVOPS DIAGNOSTIC ENGINE
   ============================================================ */

// Answers store: { 0: 3, 1: 2, ... }
const diagAnswers = {};
const TOTAL_STEPS = 3;
const QUESTIONS_PER_STEP = 3;

// Called from dq-opt buttons (delegated)
function diagGoBack(step) {
    diagShowStep(step - 1);
}

function diagShowStep(step) {
    document.querySelectorAll('.diag-step').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById(`step-${step}`);
    if (target) target.classList.remove('hidden');
    updateProgress(step);
    window.scrollTo({ top: document.getElementById('diagnose').offsetTop - 80, behavior: 'smooth' });
}

function updateProgress(step) {
    const pct = (step / TOTAL_STEPS) * 100;
    const bar = document.getElementById('diagProgressBar');
    const wrap = document.getElementById('diagProgress');
    if (bar) bar.style.width = pct + '%';
    if (wrap) wrap.setAttribute('aria-valuenow', pct);
}

function diagReset() {
    Object.keys(diagAnswers).forEach(k => delete diagAnswers[k]);
    // Unselect all
    document.querySelectorAll('.dq-opt.selected').forEach(b => b.classList.remove('selected'));
    // Disable all next buttons
    for (let i = 0; i < TOTAL_STEPS; i++) {
        const btn = document.getElementById(`nextBtn${i}`);
        if (btn) btn.disabled = true;
    }
    document.getElementById('diagResults').classList.add('hidden');
    document.getElementById('diagQuiz').classList.remove('hidden');
    diagShowStep(0);
    updateProgress(0);
}

function checkStepComplete(step) {
    const qStart = step * QUESTIONS_PER_STEP;
    for (let q = qStart; q < qStart + QUESTIONS_PER_STEP; q++) {
        if (diagAnswers[q] === undefined) return false;
    }
    return true;
}

function gradeInfo(score) {
    // score out of 15
    if (score <= 5) return { label: 'Critical', cls: 'critical', barCls: 'rc-bar-critical', color: '#f87171' };
    if (score <= 8) return { label: 'Needs Work', cls: 'fair', barCls: 'rc-bar-fair', color: '#fbbf24' };
    if (score <= 12) return { label: 'Good', cls: 'good', barCls: 'rc-bar-good', color: '#34d399' };
    return { label: 'Elite', cls: 'elite', barCls: 'rc-bar-elite', color: '#d4af37' };
}

const TIPS = {
    sales: {
        critical: 'Your pipeline has zero predictability. Start with basic CRM hygiene and a lead follow-up SLA.',
        fair: 'Your sales process is reactive. Focus on standardising deal stages and adding a weekly forecast review.',
        good: 'Solid foundation. Now introduce velocity metrics and AI-assisted forecasting to punch through.',
        elite: 'Your sales engine is firing. Consider advanced deal intelligence to squeeze out remaining friction.'
    },
    mkt: {
        critical: 'Attribution is a blind spot. Begin with UTM tracking and connect your MAP to your CRM immediately.',
        fair: 'You have the basics. Invest in first-touch + last-touch attribution and automated lead routing now.',
        good: 'Good alignment. Move to a full multi-touch model to fund your highest-ROI channels with precision.',
        elite: 'Excellent. Explore AI-driven intent signals to reach buyers before they even raise their hand.'
    },
    cs: {
        critical: 'You are flying blind on churn. Build a health score with login frequency and support-ticket volume today.',
        fair: 'You react but don\'t predict. Automate churn alerts 60‑90 days early using usage + payment signals.',
        good: 'Great instincts. Now systematise expansion with automated playbooks tied to health-score thresholds.',
        elite: 'You\'re ahead of most. Explore real-time NRR waterfall analytics to pinpoint micro-churn faster.'
    }
};

function diagnoseResults() {
    const salesScore = diagAnswers[0] + diagAnswers[1] + diagAnswers[2];
    const mktScore = diagAnswers[3] + diagAnswers[4] + diagAnswers[5];
    const csScore = diagAnswers[6] + diagAnswers[7] + diagAnswers[8];
    const total = salesScore + mktScore + csScore;

    const salesGrade = gradeInfo(salesScore);
    const mktGrade = gradeInfo(mktScore);
    const csGrade = gradeInfo(csScore);

    const pcts = {
        sales: Math.round((salesScore / 15) * 100),
        mkt: Math.round((mktScore / 15) * 100),
        cs: Math.round((csScore / 15) * 100),
    };

    // Helper
    function setCard(id, score, grade, tipKey) {
        document.getElementById(`rs-${id}`).textContent = score;
        document.getElementById(`rc-${id}`).className = `result-card grade-${grade.cls}`;
        document.getElementById(`rg-${id}`).textContent = grade.label;
        document.getElementById(`rb-${id}`).className = `rc-bar ${grade.barCls}`;
        const tipKey2 = grade.label === 'Needs Work' ? 'fair' : grade.label.toLowerCase();
        document.getElementById(`rt-${id}`).textContent = TIPS[id][tipKey2] || '';
        // Animate bar
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.getElementById(`rb-${id}`).style.width = pcts[id] + '%';
            });
        });
    }

    setCard('sales', salesScore, salesGrade, 'sales');
    setCard('mkt', mktScore, mktGrade, 'mkt');
    setCard('cs', csScore, csGrade, 'cs');

    // Overall
    const osNum = document.getElementById('osNum');
    const osGrade = document.getElementById('osGrade');
    const osDesc = document.getElementById('osDesc');
    const osRing = document.getElementById('osRing');
    osNum.textContent = total;

    const overallPct = total / 45;
    let ovLabel, ovDesc, ovColor;
    if (overallPct <= 0.33) {
        ovLabel = '🔴 Critical — Revenue at Risk';
        ovDesc = 'Major inefficiencies are costing you pipeline and NRR. A targeted RevOps intervention could unlock 100–200% pipeline growth within 90 days.';
        ovColor = '#f87171';
    } else if (overallPct <= 0.55) {
        ovLabel = '🟡 Developing — Strong Upside';
        ovDesc = 'You have good instincts but gaps in process and tooling. Fixing your weakest pillar first could 2x your revenue velocity.';
        ovColor = '#fbbf24';
    } else if (overallPct <= 0.78) {
        ovLabel = '🟢 Good — Optimisation Mode';
        ovDesc = 'Your RevOps is solid. A focused audit will surface the 20% of changes that drive 80% of the remaining gains.';
        ovColor = '#34d399';
    } else {
        ovLabel = '⭐ Elite — Fine-Tuning';
        ovDesc = 'You\'re operating at an elite level. Our experts can help you maintain your edge and build an AI-driven revenue intelligence layer.';
        ovColor = '#d4af37';
    }

    osGrade.textContent = ovLabel;
    osGrade.style.color = ovColor;
    osDesc.textContent = ovDesc;
    osRing.style.borderColor = ovColor;

    // Tagline
    const weakest = [
        { name: 'Sales Ops', score: salesScore },
        { name: 'Marketing Ops', score: mktScore },
        { name: 'CS Ops', score: csScore }
    ].sort((a, b) => a.score - b.score)[0];
    document.getElementById('resultsTagline').textContent =
        `Your biggest gap: ${weakest.name} (${weakest.score}/15). Here's what we found:`;

    // Store for prefill
    window._diagWeakest = weakest.name;
    window._diagTotal = total;

    // Show results
    document.getElementById('diagQuiz').classList.add('hidden');
    document.getElementById('diagResults').classList.remove('hidden');
    updateProgress(3);
    setTimeout(() => {
        document.getElementById('diagResults').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function prefillForm() {
    const msg = document.getElementById('message');
    if (msg && window._diagWeakest) {
        msg.value = `RevOps Diagnostic Score: ${window._diagTotal}/45\nBiggest gap identified: ${window._diagWeakest}\n\nI'd like a deep-dive audit focused on this area.`;
    }
}

/* Attach diagnostic listeners once DOM is ready */
function initDiagnostic() {
    // Delegated click on all .dq-opt buttons
    document.querySelectorAll('.dq').forEach(dqEl => {
        const q = parseInt(dqEl.getAttribute('data-q'), 10);
        const step = Math.floor(q / QUESTIONS_PER_STEP);
        dqEl.querySelectorAll('.dq-opt').forEach(btn => {
            btn.addEventListener('click', () => {
                // Deselect siblings
                dqEl.querySelectorAll('.dq-opt').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                diagAnswers[q] = parseInt(btn.getAttribute('data-val'), 10);
                // Check if step is fully answered
                if (checkStepComplete(step)) {
                    const nextBtn = document.getElementById(`nextBtn${step}`);
                    if (nextBtn) nextBtn.disabled = false;
                }
            });
        });
    });

    // Next button handlers
    for (let i = 0; i < TOTAL_STEPS; i++) {
        const btn = document.getElementById(`nextBtn${i}`);
        if (!btn) continue;
        const capturedStep = i;
        btn.addEventListener('click', () => {
            if (capturedStep < TOTAL_STEPS - 1) {
                diagShowStep(capturedStep + 1);
            } else {
                diagnoseResults();
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {

    /* ─────────────────────────────────────────────
       1. MAGIC UI: METEORS
       Creates random meteors that fall diagonally
    ───────────────────────────────────────────── */
    const meteorContainer = document.getElementById('meteorsContainer');
    const METEOR_COUNT = 16;

    function createMeteor() {
        const meteor = document.createElement('div');
        meteor.classList.add('meteor');

        // Random horizontal start position across full viewport
        const startX = Math.random() * window.innerWidth;
        const duration = 2.5 + Math.random() * 4;       // 2.5s – 6.5s
        const delay = Math.random() * 8;               // up to 8s delay
        const size = 60 + Math.random() * 60;         // 60px – 120px height

        meteor.style.cssText = `
            left: ${startX}px;
            height: ${size}px;
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
        `;

        meteorContainer.appendChild(meteor);
    }

    for (let i = 0; i < METEOR_COUNT; i++) createMeteor();


    /* ─────────────────────────────────────────────
       2. ANIMATED COUNTERS (Stats Bar)
    ───────────────────────────────────────────── */
    function animateCounter(el) {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duration = 1800; // ms
        const start = performance.now();

        function step(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out quart
            const eased = 1 - Math.pow(1 - progress, 4);
            el.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    const counterEls = document.querySelectorAll('.stat-num[data-target]');
    let countersStarted = false;

    const statsBar = document.querySelector('.stats-bar');
    if (statsBar) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    counterEls.forEach(animateCounter);
                }
            });
        }, { threshold: 0.4 });
        counterObserver.observe(statsBar);
    }


    /* ─────────────────────────────────────────────
       3. REVEAL ON SCROLL
       Adds 'reveal' class to target elements and
       triggers 'visible' when they enter viewport
    ───────────────────────────────────────────── */
    const revealTargets = [
        '.hero-sub', '.shiny-badge', '.hero-actions', '.stats-bar',
        '.section-header', '.magic-card', '.testimonial', '.form-wrapper'
    ];

    const allReveal = [];
    revealTargets.forEach(sel => {
        document.querySelectorAll(sel).forEach((el, i) => {
            el.classList.add('reveal');
            // Stagger cards
            if (el.classList.contains('magic-card') || el.classList.contains('testimonial')) {
                el.style.transitionDelay = `${i * 0.08}s`;
            }
            allReveal.push(el);
        });
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                revealObserver.unobserve(e.target);
            }
        });
    }, { threshold: 0.12 });

    allReveal.forEach(el => revealObserver.observe(el));


    /* ─────────────────────────────────────────────
       4. LEAD FORM → FLASK BACKEND
    ───────────────────────────────────────────── */
    const leadForm = document.getElementById('leadForm');
    const statusMsg = document.getElementById('statusMsg');
    const submitBtn = document.getElementById('submitBtn');

    if (!leadForm) return;

    leadForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Client-side validation
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        if (!name || !email) {
            showStatus('Please fill in your name and email.', 'error');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            showStatus('Please enter a valid email address.', 'error');
            return;
        }

        // Update button state
        const btnText = submitBtn.querySelector('.btn-text');
        btnText.textContent = '⏳ Sending...';
        submitBtn.disabled = true;
        statusMsg.textContent = '';

        const formData = {
            name,
            email,
            company: document.getElementById('company').value.trim(),
            crm: document.getElementById('crm').value,
            message: document.getElementById('message').value.trim()
        };

        try {
            const response = await fetch('http://localhost:5000/api/leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                showStatus('✅ Request received! We\'ll be in touch within 48 hours.', 'success');
                leadForm.reset();
            } else {
                throw new Error(result.error || 'Server error. Please try again.');
            }

        } catch (err) {
            console.error('Submission error:', err);
            // Network error — likely backend not running
            if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
                showStatus('⚠️ Backend not reachable. Start app.py and try again.', 'warn');
            } else {
                showStatus(`❌ ${err.message}`, 'error');
            }
        } finally {
            btnText.textContent = '🚀 Send My Audit Request';
            submitBtn.disabled = false;
        }
    });

    function showStatus(msg, type) {
        statusMsg.textContent = msg;
        statusMsg.style.color = type === 'success' ? '#4ade80'
            : type === 'warn' ? '#facc15'
                : '#f87171';
        statusMsg.style.background = type === 'success' ? 'rgba(74,222,128,0.06)'
            : type === 'warn' ? 'rgba(250,204,21,0.06)'
                : 'rgba(248,113,113,0.06)';
    }

    // 5. INIT DIAGNOSTIC
    initDiagnostic();

});
