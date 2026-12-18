'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initAutoHideHeader();
    initNavDrawer();
    initActiveToc();
    initShareButton();
    initCareerLedger();
    initFilters();
    initLightbox();
    initQrToggle();
    initScrollReveal();
});

function initAutoHideHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    let lastY = window.scrollY;
    window.addEventListener(
        'scroll',
        () => {
            const currentY = window.scrollY;
            const drawerOpen = document.body.classList.contains('modal-open');
            if (!drawerOpen && currentY > 120 && currentY > lastY + 6) {
                header.classList.add('is-hidden');
            } else if (currentY < lastY - 6 || currentY <= 80) {
                header.classList.remove('is-hidden');
            }
            lastY = currentY;
        },
        { passive: true }
    );
}

function initNavDrawer() {
    const openBtn = document.getElementById('menu-toggle');
    const closeBtn = document.getElementById('drawer-close');
    const drawer = document.getElementById('nav-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (!openBtn || !drawer || !backdrop) return;

    const openDrawer = () => {
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        backdrop.removeAttribute('hidden');
        openBtn.setAttribute('aria-expanded', 'true');
        document.body.classList.add('modal-open');
        if (closeBtn) closeBtn.focus();
    };

    const closeDrawer = () => {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        backdrop.setAttribute('hidden', '');
        openBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('modal-open');
    };

    openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);

    drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
            closeDrawer();
            openBtn.focus();
        }
    });
}

function initActiveToc() {
    const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
    const sections = tocLinks
        .map((link) => {
            const href = link.getAttribute('href');
            return href && href.startsWith('#') ? document.querySelector(href) : null;
        })
        .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const activeHref = `#${entry.target.id}`;
                tocLinks.forEach((link) => {
                    link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
                });
            });
        },
        { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
}

function initShareButton() {
    const btn = document.getElementById('share-btn');
    const label = document.getElementById('share-label');
    if (!btn || !label) return;

    btn.addEventListener('click', async () => {
        const shareUrl = 'https://www.luiscarlosparraraffan.com/';
        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'Luis Carlos Parra Raffán',
                    url: shareUrl
                });
                return;
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(shareUrl);
                label.textContent = 'Enlace copiado';
                window.setTimeout(() => {
                    label.textContent = 'Compartir';
                }, 2200);
            }
        } catch (_err) {
            // User canceled share dialog
        }
    });
}

function initCareerLedger() {
    const items = document.querySelectorAll('#trajectory-list .ledger-item');
    items.forEach((item) => {
        const head = item.querySelector('.ledger-head');
        const body = item.querySelector('.ledger-body');
        const icon = item.querySelector('.ledger-toggle');
        if (!head || !body || !icon) return;

        head.addEventListener('click', () => {
            const expanded = head.getAttribute('aria-expanded') === 'true';
            head.setAttribute('aria-expanded', String(!expanded));
            item.classList.toggle('is-open', !expanded);
            icon.textContent = expanded ? '+' : '−';
            if (expanded) {
                body.setAttribute('hidden', '');
            } else {
                body.removeAttribute('hidden');
            }
        });
    });
}

function initFilters() {
    const trajBtns = document.querySelectorAll('[data-filter-group="trajectory"]');
    const trajItems = document.querySelectorAll('#trajectory-list .ledger-item');

    trajBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            trajBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
            trajItems.forEach((item) => {
                const match = filter === 'all' || item.dataset.category === filter;
                item.classList.toggle('is-hidden', !match);
            });
        });
    });

    const studyBtns = document.querySelectorAll('[data-study-filter]');
    const studyRows = document.querySelectorAll('#studies-grid .study-row');

    studyBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const topic = btn.dataset.studyFilter;
            studyBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
            studyRows.forEach((row) => {
                const match = topic === 'all' || row.dataset.studyTopic === topic;
                row.classList.toggle('is-hidden', !match);
            });
        });
    });
}

function initLightbox() {
    const modal = document.getElementById('lightbox');
    const closeBtn = document.getElementById('lightbox-close');
    const imgEl = document.getElementById('lightbox-img');
    const captionEl = document.getElementById('lightbox-caption');
    const triggers = document.querySelectorAll('.lightbox-trigger');
    if (!modal || !imgEl || !captionEl || !triggers.length) return;

    let lastTrigger = null;

    const closeModal = () => {
        modal.setAttribute('hidden', '');
        document.body.classList.remove('modal-open');
        imgEl.setAttribute('src', '');
        if (lastTrigger) lastTrigger.focus();
    };

    triggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            lastTrigger = trigger;
            imgEl.setAttribute('src', trigger.dataset.lightboxSrc || '');
            imgEl.setAttribute('alt', trigger.dataset.lightboxCaption || '');
            captionEl.textContent = trigger.dataset.lightboxCaption || '';
            modal.removeAttribute('hidden');
            document.body.classList.add('modal-open');
            if (closeBtn) closeBtn.focus();
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modal.hasAttribute('hidden')) {
            closeModal();
        }
    });
}

function initQrToggle() {
    const toggle = document.getElementById('qr-toggle');
    const panel = document.getElementById('qr-panel');
    if (!toggle || !panel) return;

    toggle.addEventListener('click', () => {
        const isHidden = panel.hasAttribute('hidden');
        if (isHidden) {
            panel.removeAttribute('hidden');
            toggle.setAttribute('aria-expanded', 'true');
            toggle.textContent = 'Ocultar código QR';
        } else {
            panel.setAttribute('hidden', '');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.textContent = 'Ver código QR para WhatsApp';
        }
    });
}

function initScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    const vh = window.innerHeight || document.documentElement.clientHeight;
    els.forEach((el) => {
        if (el.getBoundingClientRect().top < vh * 0.96) {
            el.classList.add('is-visible');
        }
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );

    els.forEach((el) => {
        if (!el.classList.contains('is-visible')) {
            observer.observe(el);
        }
    });
}
