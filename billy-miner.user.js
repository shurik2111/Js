// ==UserScript==
// @name         Billy → Miner
// @namespace    billy-miner
// @version      1.3
// @description  Чёрная кнопка 
// @match        https://billy-partners.kontur.ru/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/shurik2111/Js/main/billy-miner.user.js
// @downloadURL  https://raw.githubusercontent.com/shurik2111/Js/main/billy-miner.user.js
// ==/UserScript==

(function () {
    'use strict';

    const MINER_BASE = 'https://n8n-ursp-webhooks.testkontur.ru/webhook/miner/app/main?inn=';

    const MINER_SVG = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18"
             fill="#ffffff" aria-hidden="true" focusable="false">
            <g transform="rotate(45 12 12)">
                <path d="M2.5 8.5 Q12 0 21.5 8.5 Q12 5 2.5 8.5 Z"/>
                <rect x="10.7" y="6" width="2.6" height="15.5" rx="1.3"/>
            </g>
        </svg>`;

    const style = document.createElement('style');
    style.textContent = `
        a.miner-btn, a.miner-btn:visited, a.miner-btn:hover {
            color: #fff !important;
            text-decoration: none !important;
        }
        a.miner-btn {
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            width: 24px !important;
            height: 24px !important;
            flex: 0 0 auto;
            margin: 0 !important;
            padding: 0;
            border: none;
            border-radius: 6px;
            background: #000;
            cursor: pointer;
            transition: background .15s ease;
        }
        a.miner-btn:hover { background: #333; }
        a.miner-btn svg { display: block; width: 18px; height: 18px; }
        [data-tid="requisites"].miner-requisites {
            display: flex;
            align-items: center;
            gap: 6px;
        }
    `;
    (document.head || document.documentElement).appendChild(style);


    function extractInn(text) {
        if (!text) return null;
        const t = text.replace(/\s+/g, ' ');
        let m = t.match(/ИНН\D{0,10}(\d{12}|\d{10})(?!\d)/i);
        if (m) return m[1];
        m = t.match(/(?<!\d)(\d{12}|\d{10})(?!\d)/);
        return m ? m[1] : null;
    }

    function process(el) {
        const inn = extractInn(el.textContent);
        if (!inn) return;

        let btn = el.querySelector('a.miner-btn');
        if (btn) {
            if (btn.dataset.inn !== inn) {
                btn.dataset.inn = inn;
                btn.href = MINER_BASE + inn;
                btn.title = 'Открыть в Miner (ИНН ' + inn + ')';
            }
            return;
        }

        btn = document.createElement('a');
        btn.className = 'miner-btn kontur-helper-billy-icon';
        btn.dataset.inn = inn;
        btn.href = MINER_BASE + inn;
        btn.target = '_blank';
        btn.rel = 'noopener noreferrer';
        btn.title = 'Открыть в Miner (ИНН ' + inn + ')';
        btn.setAttribute('aria-label', 'Открыть в Miner');
        btn.innerHTML = MINER_SVG;
        // чтобы клик по кнопке не вызывал клик по карточке/строке
        btn.addEventListener('click', (e) => e.stopPropagation());

        el.classList.add('miner-requisites');
        el.insertBefore(btn, el.firstChild);
    }

    function scan() {
        document.querySelectorAll('[data-tid="requisites"]').forEach(process);
    }

    let pending = false;
    new MutationObserver(() => {
        if (pending) return;
        pending = true;
        setTimeout(() => { pending = false; scan(); }, 150);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });

    scan();
})();
