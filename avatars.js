/* Sharpt: six built-in profile avatars, drawn here as SVG so nothing is downloaded. */
(function (root) {
    'use strict';
    var eyes = '<circle cx="26" cy="28" r="2" fill="#23232b"/><circle cx="38" cy="28" r="2" fill="#23232b"/>';
    var line = function (d, color, w) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
    var fill = function (d, color) { return '<path d="' + d + '" fill="' + color + '"/>'; };

    // background, clothing, skin, then hair and the one detail that sets each apart
    function draw(bg, clothes, skin, back, front) {
        return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="32" fill="' + bg + '"/>' + (back || '') +
            fill('M11 57c2-11 10-16 21-16s19 5 21 16c-6 5-13 7-21 7s-15-2-21-7z', clothes) +
            '<circle cx="32" cy="28" r="14" fill="' + skin + '"/>' + eyes + front + '</svg>';
    }

    var list = [
        { id: 'strategist', name: 'Strategist', svg: draw('#1E3A5F', '#E8EEF5', '#C98E68', '', fill('M18 27c0-10 6-15 14-15s14 5 14 15c-4-6-9-8-15-8-5 0-9 3-13 8z', '#23232b') + line('M20.5 28a5.5 5.5 0 1 0 11 0 5.5 5.5 0 1 0-11 0M32.5 28a5.5 5.5 0 1 0 11 0 5.5 5.5 0 1 0-11 0', '#F2B134', 2) + line('M28 36q4 2 8-1', '#23232b', 2)) },
        { id: 'creator', name: 'Creator', svg: draw('#FF6B57', '#FFF1E6', '#F1C7A3', '', fill('M17 29c-2-12 6-19 16-18 9-1 15 7 14 17l-6-8-6 4-5-6-7 7z', '#6A3D9A') + '<circle cx="45" cy="17" r="3.5" fill="#FFD166"/>' + fill('M26 34q6 8 12 0z', '#7a2430')) },
        { id: 'explorer', name: 'Explorer', svg: draw('#1F7A5C', '#F4E2C1', '#8D5B3E', '', fill('M18 25c1-9 7-13 14-13s13 4 14 13c-9-4-19-4-28 0z', '#2b1c14') + fill('M21 41c6 5 16 5 22 0l-5 11z', '#E8743B') + line('M35 23q3-3 6-1', '#2b1c14', 2) + line('M27 34q5 4 10 0', '#2b1c14', 2)) },
        { id: 'mentor', name: 'Mentor', svg: draw('#F3C969', '#7A3E2E', '#E0AC84', '', fill('M18 28c-1-11 6-16 14-16s15 5 14 16c-2-7-6-9-10-10-5 4-11 6-18 10z', '#8d8d93') + line('M27 35q5 3 10 0', '#4a2a20', 2) + line('M22 50l10 13 10-13', '#FFF8EC')) },
        { id: 'maker', name: 'Maker', svg: draw('#2B2D33', '#4FD1C5', '#B77B55', '', fill('M18 26c0-10 7-15 14-15 9 0 15 6 14 15-3-5-7-6-14-6s-11 1-14 6z', '#111114') + line('M28 36h8l2-1.5', '#23232b', 2) + line('M19 44c3 9 23 9 26 0', '#FFD166', 3) + '<rect x="14" y="38" width="7" height="10" rx="3" fill="#FFD166"/><rect x="43" y="38" width="7" height="10" rx="3" fill="#FFD166"/>') },
        { id: 'dreamer', name: 'Dreamer', svg: draw('#B9A7F0', '#2E2A5E', '#F6D2B8', fill('M16 46V27c0-10 7-16 16-16s16 6 16 16v19z', '#5B3A6E'), fill('M18 27c1-10 7-13 14-13s13 3 14 13c-7-1-13-4-16-9-2 5-6 8-12 9z', '#5B3A6E') + line('M28 35q4 3 8 0', '#4a2a3a', 2) + fill('M44 49l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z', '#FFB3C7')) }
    ];
    root.SharptAvatars = { list: list, get: function (id) { return list.filter(function (a) { return a.id === id; })[0] || null; } };
    if (typeof module === 'object' && module && module.exports) module.exports = root.SharptAvatars;
})(typeof self !== 'undefined' ? self : globalThis);
