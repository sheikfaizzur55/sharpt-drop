/* Sharpt Home string: the rules for what hangs there today, and for the Read later card. Pure; used by home-string.js and the tests.
 * item = { id, kind: 'app' | 'thing', key: drawing, name, url, time: 'HH:MM', repeat: 'once' | 'daily' | 'weekdays', from: first day, doneOn: last day it was done }
 * Days are 'YYYY-MM-DD' in the person's own time. */
(function (root, factory) {
    'use strict';
    var api = factory();
    if (typeof module === 'object' && module && module.exports) module.exports = api;
    if (root && typeof root === 'object') root.SharptStringLogic = api;
})(typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
    'use strict';
    var MAX = 20, NAME = 24, REPEATS = [['weekdays', 'Weekdays'], ['daily', 'Every day'], ['once', 'Just once']], CARDS = ['due', 'read'];
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var dayOf = function (ms) { var d = new Date(ms); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); };
    var isTime = function (s) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(s); };
    var isDay = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s); };
    var repeatName = function (id) { return REPEATS.filter(function (r) { return r[0] === id; })[0][1]; };
    function webUrl(raw) { try { var u = new URL(String(raw || '')); return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; } }
    // The moment this time falls on, `plus` days after the day of `ms`
    function at(ms, time, plus) { var d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (plus || 0), +time.slice(0, 2), +time.slice(3)).getTime(); }

    function cleanItem(o) {
        if (!o || typeof o !== 'object') return null;
        var url = webUrl(o.url), kind = o.kind === 'app' ? 'app' : 'thing', name = String(o.name || '').replace(/\s+/g, ' ').trim().slice(0, NAME);
        if (!o.id || !name || !isTime(o.time) || (kind === 'app' && !url)) return null;
        return { id: String(o.id), kind: kind, key: String(o.key || ''), name: name, url: kind === 'app' ? url : '', time: o.time,
            repeat: REPEATS.some(function (r) { return r[0] === o.repeat; }) ? o.repeat : 'daily', from: isDay(o.from) ? o.from : '', doneOn: isDay(o.doneOn) ? o.doneOn : '' };
    }
    function clean(raw) {
        var o = raw && typeof raw === 'object' ? raw : {}, c = o.cards || {}, k = o.known || {}, seen = {};
        return {
            items: (Array.isArray(o.items) ? o.items : []).map(cleanItem).filter(function (i) { if (!i || seen[i.id]) return false; return (seen[i.id] = true); }).slice(0, MAX),
            cards: { due: c.due !== false, read: c.read !== false },
            known: { string: k.string === true || (Array.isArray(o.items) && o.items.length > 0), due: k.due === true, read: k.read === true }
        };
    }
    // The same state with other items on the string
    var withItems = function (state, items) { return { items: items, cards: state.cards, known: state.known }; };

    // First-time users see examples. A card is known, for good, once it held something real or the person chose "Got it"
    var EXAMPLES = [
        { id: 'example-keys', kind: 'thing', key: 'keys', name: 'Keys', url: '', time: '08:30', repeat: 'weekdays' },
        { id: 'example-gmail', kind: 'app', key: 'gmail', name: 'Gmail', url: 'https://mail.google.com/', time: '09:00', repeat: 'weekdays' },
        { id: 'example-lunch', kind: 'thing', key: 'lunch', name: 'Lunch', url: '', time: '12:30', repeat: 'weekdays' }
    ];
    var EXAMPLE_DUE = { title: 'Pay the phone bill', time: '17:00', hint: 'Library reminders for today show here.' };
    var EXAMPLE_READ = { title: 'An article you saved for later', hint: 'Saved links you haven\u2019t opened show here.' };
    // The state to keep when the Library shows that a card is known, or null when nothing changed
    function learn(state, items) {
        var k = state.known, list = items || [];
        var due = k.due || list.some(function (i) { return i && i.later; }), read = k.read || list.some(function (i) { return i && i.type === 'page'; });
        return due === k.due && read === k.read ? null : { items: state.items, cards: state.cards, known: { string: k.string, due: due, read: read } };
    }
    var gotIt = function (state) { return { items: state.items, cards: state.cards, known: { string: true, due: true, read: true } }; };

    // The next time it is due, so something added after its time starts on the next day instead of being late at once
    function nextAt(time, repeat, now) {
        for (var i = 0; i < 8; i++) {
            var t = at(now, time, i), wd = new Date(t).getDay();
            if (t > now && (repeat !== 'weekdays' || (wd > 0 && wd < 6))) return t;
        }
        return 0;
    }
    function showsOn(item, now) {
        var day = dayOf(now), wd = new Date(now).getDay();
        if (item.from > day) return false;
        if (item.repeat === 'once') return true; // stays until it is done
        return item.doneOn !== day && (item.repeat === 'daily' || (wd > 0 && wd < 6));
    }
    var today = function (state, now) { return state.items.filter(function (i) { return showsOn(i, now); }).sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; }); };
    var isDue = function (item, now) { return (item.repeat === 'once' && item.from < dayOf(now)) || at(now, item.time) <= now; };

    // Adds an item, or changes the one with the same id -> { state, item, at } or { error }
    function hang(state, input, now) {
        var old = state.items.filter(function (i) { return i.id === input.id; })[0];
        if (!old && state.items.length >= MAX) return { error: 'The string holds ' + MAX + ' things. Take one off first.' };
        if (!String(input.name || '').trim()) return { error: 'Give it a name.' };
        if (!isTime(input.time)) return { error: 'Choose a time.' };
        var same = old && old.time === input.time && old.repeat === input.repeat; // a new name alone does not move it to another day
        var next = nextAt(input.time, input.repeat, now);
        var item = cleanItem(Object.assign({}, input, same ? { from: old.from, doneOn: old.doneOn } : { from: dayOf(next), doneOn: '' }));
        if (!item) return { error: 'That page can\u2019t be opened from here.' };
        var items = old ? state.items.map(function (i) { return i === old ? item : i; }) : state.items.concat(item);
        return { state: { items: items, cards: state.cards, known: { string: true, due: state.known.due, read: state.known.read } }, item: item, at: next };
    }
    var takeOff = function (state, id) { return withItems(state, state.items.filter(function (i) { return i.id !== id; })); };
    // Done: a repeating item comes back on its next day, a one-time item is gone
    function done(state, id, now) {
        var it = state.items.filter(function (i) { return i.id === id; })[0];
        if (!it || it.repeat === 'once') return takeOff(state, id);
        return withItems(state, state.items.map(function (i) { return i === it ? Object.assign({}, i, { doneOn: dayOf(now) }) : i; }));
    }
    // Undo: puts the item back exactly as it was
    var putBack = function (state, item) { return withItems(state, takeOff(state, item.id).items.concat(item)); };

    function clock(ms) {
        var d = new Date(ms), full = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        return d.getMinutes() || !/[ap]\.?m/i.test(full) ? full : d.toLocaleTimeString([], { hour: 'numeric' });
    }
    var timeLabel = function (time) { return clock(at(Date.now(), time)); };
    // "tomorrow at 9 AM"
    function whenLabel(ms, now) {
        var days = Math.round((at(ms, '12:00') - at(now, '12:00')) / 86400000);
        return (days === 0 ? 'today' : days === 1 ? 'tomorrow' : 'on ' + new Date(ms).toLocaleDateString([], { weekday: 'long' })) + ' at ' + clock(ms);
    }
    // The next full hour, for the time field
    function suggestTime(now) { var h = new Date(now).getHours() + 1; return h > 22 || h < 6 ? '09:00' : two(h) + ':00'; }

    // Saved links that were never opened, newest first. Ones due today are on the other card; finished ones are gone.
    function readLater(items, now) {
        var end = at(now, '00:00', 1);
        return (items || []).filter(function (i) {
            if (!i || i.type !== 'page' || !i.url || i.usedAt) return false;
            return !i.later || (!i.later.done && !(i.later.at && i.later.at < end));
        }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    }
    function dueLabel(ms, now) { return ms > now ? clock(ms) : dayOf(ms) === dayOf(now) ? 'Due now' : 'Overdue'; }

    return { MAX: MAX, NAME: NAME, REPEATS: REPEATS, CARDS: CARDS, EXAMPLES: EXAMPLES, EXAMPLE_DUE: EXAMPLE_DUE, EXAMPLE_READ: EXAMPLE_READ, learn: learn, gotIt: gotIt, clean: clean, dayOf: dayOf, nextAt: nextAt, showsOn: showsOn, today: today, isDue: isDue, hang: hang, takeOff: takeOff, done: done, putBack: putBack,
        repeatName: repeatName, timeLabel: timeLabel, whenLabel: whenLabel, suggestTime: suggestTime, readLater: readLater, dueLabel: dueLabel };
});
