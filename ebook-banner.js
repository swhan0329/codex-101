// 개정일을 바꾸면 이전 공지를 닫은 독자에게도 새 배너가 표시됩니다.
// A new revision date shows the banner again after a previous dismissal.
(() => {
    const EBOOK_BANNER = {
        date: '2026.12.14',
        edition: 7,
        paidUrl: 'https://www.latpeed.com/products/Ltt8l?utm_source=codex101&utm_medium=banner&utm_campaign=paid_launch',
        freeUrl: 'https://www.latpeed.com/products/W6f-t?utm_source=codex101&utm_medium=banner&utm_campaign=free',
        copy: {
            ko: {
                title: '『Codex로 내 업무 맡기기』 유료판',
                revision: '제{edition}판 · {date} 개정',
                free: '무료판',
                label: '전자책 안내',
                close: '전자책 안내 닫기',
            },
            en: {
                title: 'Let Codex Handle My Work',
                revision: 'Paid · Edition {edition} · Revised {date}',
                free: 'Free',
                label: 'Ebook announcement',
                close: 'Dismiss ebook announcement',
            },
        },
    };
    const storageKey = `codex101_ebook_dismissed_${EBOOK_BANNER.date}`;
    let lang = document.documentElement.lang;
    try {
        if (localStorage.getItem(storageKey) === '1') return;
        lang = localStorage.getItem('codex101_lang') || lang;
    } catch {
        // Storage may be blocked; the announcement must still render.
    }

    const banner = document.createElement('aside');
    banner.className = 'ebook-banner';
    const inner = document.createElement('div');
    inner.className = 'ebook-banner-inner';
    const paid = document.createElement('a');
    paid.className = 'ebook-banner-paid';
    paid.href = EBOOK_BANNER.paidUrl;
    const title = document.createElement('strong');
    const revision = document.createElement('span');
    paid.append(title, ' ', revision);
    const free = document.createElement('a');
    free.className = 'ebook-banner-free';
    free.href = EBOOK_BANNER.freeUrl;
    for (const link of [paid, free]) {
        link.target = '_blank';
        link.rel = 'noopener';
    }
    const close = document.createElement('button');
    close.className = 'ebook-banner-close';
    close.type = 'button';
    close.textContent = '×';

    function renderCopy(language) {
        const copy = EBOOK_BANNER.copy[language] || EBOOK_BANNER.copy.ko;
        banner.setAttribute('aria-label', copy.label);
        title.textContent = copy.title;
        revision.textContent = copy.revision.replace('{edition}', EBOOK_BANNER.edition).replace('{date}', EBOOK_BANNER.date);
        free.textContent = copy.free;
        close.setAttribute('aria-label', copy.close);
    }

    renderCopy(lang);
    document.addEventListener('codex101:langchange', (event) => {
        renderCopy(event.detail.lang);
    });
    close.addEventListener('click', () => {
        try {
            localStorage.setItem(storageKey, '1');
        } catch {
            // Dismiss for this page view even when storage is unavailable.
        }
        banner.remove();
        document.querySelector('.top-bar .logo')?.focus({ preventScroll: true });
    });
    inner.append(paid, free, close);
    banner.append(inner);
    document.body.prepend(banner);
})();
