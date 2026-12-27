// china-gulf.js, v1.0.0 (Dec 27 2026)
// "China and <country>" on the Saudi Arabia, Yemen, UAE, Iraq and Oman rhetoric pages:
//     <div data-china-line="oman"></div>
// The first line is live. It comes from China's wheel in the GPI payload, the same record that
// draws the line in the wheel above it (china_gulf_lines.py on the Middle East server). The rest
// is background with a date and a source on each point. Read it again when the date gets old.
(function () {
    'use strict';
    const GPI = 'https://asifah-backend.onrender.com/api/gpi';
    const AS_OF = 'December 27, 2026';
    const WORD = ['Monitoring', 'Rhetoric', 'Warning', 'Confrontation', 'Coercion', 'Active Conflict'];
    const TEXT = {
        saudi_arabia: {
            name: 'Saudi Arabia',
            answer: 'China and Saudi Arabia need each other more than they did a year ago. China needs the oil. Riyadh wants a second supplier of weapons.',
            points: [
                ['Oil', 'Saudi Arabia was China’s top oil supplier in November 2026, with 12 million tonnes. That is 60% more than a year before.', 'https://finance.yahoo.com/energy/articles/saudi-arabia-overtakes-russia-china-230000283.html', 'Oilprice'],
                ['Weapons', 'On December 24 the two defense ministers met in Beijing. China asked for stronger military ties. No arms deal was announced.', 'https://english.aawsat.com/gulf/5356306-saudi-defense-minister-discusses-de-escalation-efforts-beijing', 'Asharq Al-Awsat'],
                ['Both sides of the war', 'Researchers say that the Houthis also look for Chinese parts, for the missiles and drones that they fire at Saudi Arabia.', 'https://www.newsweek.com/chinas-military-tech-emerges-on-both-sides-of-saudi-houthi-war-12677448', 'Newsweek']],
            why: 'For the kingdom, a second supplier means less room with Washington. For the region, the main US partner in the Gulf leans less on the US. For the world, a break would move oil and weapons at the same time.',
            up: 'L3 if one side blames the other in public, Washington holds back jets or chips over China, or a major Chinese weapon is confirmed. L4 if China cuts its oil purchases to force a change, or Riyadh orders Chinese firms out.'
        },
        yemen: {
            name: 'the Houthis',
            answer: 'China may be the only big oil buyer that can bargain with the Houthis. Beijing wants its tankers to pass the Red Sea. The Houthis want parts and standing.',
            points: [
                ['The report', 'On December 17 Bloomberg reported that China let more arms parts reach the Houthis, and that they agreed to spare tankers that take Saudi oil to China. Some of its sources knew of no formal agreement. Beijing rejects the report.', 'https://gcaptain.com/china-and-houthis-traded-red-sea-safe-passage-for-arms-parts/', 'Bloomberg, in gCaptain'],
                ['Direct talks', 'In July Reuters reported direct talks between China and the Houthis on safe passage for tankers.', 'https://gvwire.com/2026/07/28/china-in-touch-with-yemens-houthis-to-allow-ships-to-sail-through-red-sea-sources-say/', 'Reuters, in GV Wire'],
                ['In public', 'On December 11 Beijing spoke against attacks on civilians, after a Houthi strike hurt 13 people in a Riyadh tower.', 'https://www.aa.com.tr/en/asia-pacific/china-speaks-out-against-houthi-attacks-on-civilian-nonmilitary-targets-in-saudi-arabia/4156163', 'Anadolu']],
            why: 'For Yemen, the Houthis gain parts and standing. For the region, the threat to shipping spares one buyer and hits the rest. For the world, safe passage becomes something that a country can buy.',
            up: 'L3 if a government or a UN panel says that the trade is real, or the Houthis hit a Chinese ship. L4 if Chinese warships escort tankers against the Houthis, China cuts them off, or an attack kills Chinese crew.'
        },
        uae: {
            name: 'the UAE',
            answer: 'The UAE uses US technology and Chinese technology side by side, and Washington wants it to choose.',
            points: [
                ['Chips', 'A new US rule makes data centers, also in the Gulf, ask before they sell large amounts of AI computing power to Chinese firms.', 'https://alhurra.com/en/61340', 'Alhurra'],
                ['Technology', 'The UAE removed Huawei from its government cloud. US officials say that other Chinese risks remain.', 'https://jinsa.org/wp-content/uploads/2026/12/Gulf-Trip-Report-December-2026.pdf', 'JINSA'],
                ['Ports', 'China’s COSCO runs a terminal at Khalifa Port. Work on a reported Chinese military site there stopped in 2021, after US pressure.', 'https://www.ui.se/globalassets/ui.se-eng/publications/ui-publications/2026/china-and-the-gulf-states-beyond-the-iran-war.pdf', 'Swedish Institute of International Affairs']],
            why: 'For the UAE, the question is whose chips and jets it keeps. For the region, its choice sets the price for the other Gulf states. For the world, it tests whether US technology rules hold abroad.',
            up: 'L3 if a Chinese military site is confirmed, Washington holds back chips or jets over it, or Abu Dhabi prices state oil in yuan. L4 if a Chinese base opens, or the UAE takes over sites that Chinese firms run.'
        },
        iraq: {
            name: 'Iraq',
            answer: 'China pumps most of Iraq’s oil, and Washington controls Iraq’s access to dollars. Baghdad needs both.',
            points: [
                ['Oil fields', 'Chinese state firms produce two thirds to three quarters of Iraq’s oil. Huawei equips all of its main phone networks.', 'https://www.atlanticcouncil.org/in-depth-research-reports/report/in-iraq-chinas-long-game-unfolds/', 'Atlantic Council, January 2026'],
                ['Sales', 'China bought 6.7 million tonnes of Iraqi oil in November 2026, 51% more than a year before.', 'https://en.hathalyoum.net/articles/312821', 'Al-Hathalyoum'],
                ['Washington comes back', 'In December Baghdad signed outline terms with ExxonMobil for the Majnoon field and with Chevron for West Qurna 2.', 'https://www.thenationalnews.com/news/mena/2026/12/16/iraq-signs-agreements-with-chevron-and-exxonmobil-to-develop-major-oilfields/', 'The National']],
            why: 'For Iraq, who pumps the oil decides who has a say in Baghdad. For the region, Iran keeps or loses a path for its own oil. For the world, a loss of Iraqi oil hits China first, and then prices everywhere.',
            up: 'L3 if a major Chinese contract is cancelled, Washington ties dollars to it, or an attack kills Chinese workers. L4 if Baghdad takes over a field that Chinese firms run, or those firms pull out.'
        },
        oman: {
            name: 'Oman',
            answer: 'Oman shares the Strait of Hormuz with Iran and has ports outside it. China, Iran and the United States all need its goodwill.',
            points: [
                ['Visit', 'The sultan made his first state visit to Beijing on November 1 and 2, 2026.', 'https://www.aljazeera.com/news/2026/11/2/china-steps-up-middle-east-diplomacy-with-iran-and-oman-meetings', 'Al Jazeera'],
                ['Money', 'In November Oman signed a currency swap of $4.7 billion with Beijing.', 'https://alhurra.com/en/53420', 'Alhurra'],
                ['Ports', 'China’s navy has taken on supplies at Salalah since 2009. US forces have access there too. There is no public evidence of a Chinese base.', 'https://www.al-monitor.com/originals/2026/07/us-ties-fray-top-oman-official-visits-china-what-know', 'Al-Monitor']],
            why: 'For Oman, a choice of sides would cost it its quiet. For the region, the other shore of the strait would no longer be neutral. For the world, a Chinese foothold outside Hormuz would change who guards the oil route.',
            up: 'L3 if China gets military rights, or Washington objects in public. L4 if a Chinese base opens, or the US punishes Oman over it.'
        }
    };
    const el = (tag, text, css) => { const n = document.createElement(tag); if (text) n.textContent = text; if (css) n.style.cssText = css; return n; };
    const P = 'margin:0 0 10px;line-height:1.6;font-size:0.9rem;';
    function link(url, text) {
        const a = el('a', text, 'color:inherit;text-decoration:underline;');
        a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        return a;
    }
    function para(label, text) {
        const p = el('p', '', P);
        p.append(el('strong', label + ': '), document.createTextNode(text));
        return p;
    }
    function draw(box) {
        const t = TEXT[box.dataset.chinaLine];
        if (!t) return null;
        const now = el('p', '', P);
        const ul = el('ul', '', 'margin:0 0 10px;padding-left:20px;line-height:1.6;font-size:0.9rem;');
        t.points.forEach(([label, text, url, source]) => {
            const li = el('li', '', 'margin-bottom:4px;');
            li.append(el('strong', label + ': '), document.createTextNode(text + ' ('), link(url, source), document.createTextNode(')'));
            ul.append(li);
        });
        box.append(el('p', t.answer, P + 'font-weight:700;'), now, ul, para('Why it matters', t.why), para('What would raise the line, on two separate outlets', t.up),
            el('p', 'This line reads what Beijing gives, holds back or bargains for. It does not read trade totals, and it never moves the country’s own level. Background as of ' + AS_OF + '.', 'margin:0;line-height:1.6;font-size:0.8rem;opacity:0.8;'));
        return now;
    }
    function live(box, now, gpi) {
        const t = TEXT[box.dataset.chinaLine];
        const wheel = ((gpi && gpi.convergence_panel && gpi.convergence_panel.resident_wheels) || []).find(w => w.hub === 'china');
        const sp = wheel && (wheel.spokes || []).find(s => s.country === box.dataset.chinaLine);
        if (!sp || (sp.state !== 'lit' && sp.state !== 'dark')) { now.remove(); return; }      // no reading: say nothing about today
        const level = Math.max(0, Math.min(5, Math.round(+sp.level || 0)));
        now.append(el('strong', 'Now: '));
        if (sp.state !== 'lit') { now.append('The line between China and ' + t.name + ' is quiet.'); return; }
        now.append('The line is at L' + level + ' (' + WORD[level] + '). ' + (sp.plain || '') + ' ');
        const head = String(sp.top_signal || '').replace(/^[^:"“]{1,30}:\s*(?=["“])/, '');
        if (head) now.append(/^https:\/\//.test(sp.signal_url || '') ? link(sp.signal_url, head) : document.createTextNode(head));
    }
    function start() {
        const boxes = Array.from(document.querySelectorAll('[data-china-line]')).map(b => [b, draw(b)]).filter(x => x[1]);
        if (!boxes.length) return;
        // country-wheel.js has already asked for the same payload on these pages.
        const p = window.AsifahCountryGpi || fetch(GPI).then(r => (r.ok ? r.json() : null));
        p.then(gpi => boxes.forEach(([b, now]) => live(b, now, gpi))).catch(() => boxes.forEach(x => x[1].remove()));
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
