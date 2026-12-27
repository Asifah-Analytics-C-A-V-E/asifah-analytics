/* Asifah Analytics -- country view of the Spoke & Wheel graph  v1.0.0  (Dec 21 2026)
 *
 * Rachel, Dec 21: "I like what you said about country view". One shared piece
 * instead of a hand-built wheel card per country page. Put this where the
 * graph should go:
 *
 *     <div data-asifah-country-wheel="bolivia"></div>
 *
 * and load resources/constellation.js and this file (both defer). Dec 23: moved from
 * spoke-wheel-graph.js to the Constellation graph the GPI and regional pages use. It reads
 * the same GPI payload as the GPI's own Spoke & Wheel tab, so a country page and
 * the GPI always show the same links, levels and sourced lines. Nothing is
 * listed here by hand: a new hub or spoke appears the cycle its tracker reports.
 *
 * On a hub's own page add data-own-wheel, and the hub's own spokes show as well:
 *
 *     <div data-asifah-country-wheel="dprk" data-own-wheel></div>
 *
 * The house rules it shows (Rachel, Dec 21): converged = two or more spokes lit
 * on one hub; every lit line carries its sourcing; quiet links stay visible.
 */
(function () {
  'use strict';
  var GPI = 'https://asifah-backend.onrender.com/api/gpi';

  function mount() {
    var host = document.querySelector('[data-asifah-country-wheel]');
    if (!host || !window.AsifahWheelGraph) return;
    var country = host.getAttribute('data-asifah-country-wheel');
    var own = host.hasAttribute('data-own-wheel');       // Dec 24 2026: China and North Korea are hubs themselves
    host.innerHTML = '<div style="padding:14px;font-size:.8rem;opacity:.7">Loading the hubs\u2019 wheels\u2026</div>';
    var p = (window.AsifahRegionGlance && window.AsifahRegionGlance.gpi) ||
      fetch(GPI).then(function (r) { return r.ok ? r.json() : null; });
    window.AsifahCountryGpi = p;                         // Dec 27 2026: china-gulf.js reads the same answer
    p.then(function (gpi) {
      var cp = gpi && gpi.convergence_panel;
      var onWheel = cp && (cp.resident_wheels || []).some(function (w) {
        return (own && w.hub === country) || (w.spokes || []).some(function (sp) { return sp.country === country; });
      });
      if (!cp) {
        host.innerHTML = '<div style="padding:14px;font-size:.8rem;opacity:.7">The global read did not load this time. Try again in a minute.</div>';
        return;
      }
      if (!onWheel) {
        host.innerHTML = '<div style="padding:14px;font-size:.8rem;opacity:.7">No hub has this country on its wheel in the current global read.</div>';
        return;
      }
      host.innerHTML = '';
      window.AsifahWheelGraph.render(gpi, { host: host, country: country, own: own });
    }).catch(function () {
      host.innerHTML = '<div style="padding:14px;font-size:.8rem;opacity:.7">The global read did not load this time. Try again in a minute.</div>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
