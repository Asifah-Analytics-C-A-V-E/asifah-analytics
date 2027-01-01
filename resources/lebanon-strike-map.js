// lebanon-strike-map.js, v1.0.0 (Jan 1 2027)
// Strikes and explosions in Lebanon by area and day: a map of four areas, and the list behind it.
//   <div id="lebanonStrikes"></div>
//   LebanonStrikes.render(element, card)                 the full card (rhetoric page, from its own data)
//   <div data-lebanon-strikes hidden></div>              the map and the newest five (stability page; it reads
//                                                        /api/rhetoric/lebanon/strikes, which starts no scan)
// The text, the labels and the days come from lebanon_strike_map.py on the Middle East server. The card sets no
// level. An area is colored, never a spot, because headlines rarely give one. An area with no report says "none
// read", not zero: that is no proof of quiet. With no card in the data, the box stays hidden.
// Shapes: Natural Earth (public domain).
(function () {
    'use strict';
    const API = 'https://asifah-backend.onrender.com/api/rhetoric/lebanon/strikes';
    const AREAS = {"south":"M154.8 491L149.8 483.1L148.2 481.1L144.9 481.5L143.3 484.4L141.6 489.1L139.1 493.7L137 500.9L136.4 517.1L134.8 525.7L132.6 531L127.4 540.2L126 545.5L117.5 546.2L104.6 551.8L89 555.7L85.5 555.4L83 552.1L81.1 548.1L78.3 544.8L75.3 542.2L73.7 541.5L72.3 540.9L68.7 540.9L58.6 544.2L56.7 544.2L52.9 543.2L51.2 542.9L49.6 543.5L46.6 545.8L45.2 546.5L23.3 544.8L23.6 542.9L22.5 543.2L21.9 542.5L21.9 540.9L23.6 537.2L26 533.3L28.8 530.3L35.1 528L37 524.7L38.6 520.7L40.5 518.1L38.9 515.8L40.5 515.5L41.4 515.8L42.5 518.1L50.7 500L51.8 490L46 481.8L52 477.5L56.2 471.2L61.4 456.7L61.9 452.4L62.2 443.5L63 438.9L68.2 431.3L69.8 427.4L68.7 423.1L83 412.2L90.1 404.6L93.1 395L93.7 390.7L97.8 379.8L99.2 380.2L107.4 380.5L114.2 384.1L121.1 385.4L124.1 385.4L125.2 385.4L125.7 384.4L127.1 384.1L129.6 384.4L131.7 383.8L134.8 382.8L136.4 382.1L137 381.8L138.6 382.1L140.2 381.5L141.6 381.5L142.2 381.2L143.5 380.2L144.3 378.8L146 378.2L146.8 377.5L147.4 376.5L148.5 376.2L149.8 376.2L152.3 375.9L153.7 375.5L155 374.6L155.9 374.2L156.7 373.9L157.8 374.2L158.9 375.9L159.7 378.2L159.7 385.1L159.4 387.8L158.9 389.7L158.9 390.7L159.1 391.7L160.5 393L161.3 393.7L162.7 394L163.8 394.7L164.1 395.7L164.3 396.7L162.7 405.9L163.2 413.8L164.3 418.1L164.9 419.4L166.3 422.4L167.4 424.1L168.5 431.3L173.7 433L175.8 432.3L178.3 428.7L180.8 425L183.8 421.4L187.4 417.5L189.3 416.1L190.6 415.5L196.1 417.5L201.6 420.7L203.2 422.7L204.1 425L206.5 431L207.9 432.3L208.7 433L221.3 434.6L225.7 435.9L219.4 439.9L215.3 445.2L209.8 456.1L205.2 461L202.1 463.3L198.3 465L194.2 466L190.6 466.3L186 467.6L175.3 478.8L173.1 482.8L167.4 483.5L164.3 485.1L163.8 489.7L160.2 493.7L160 495L158.3 493.7L154.8 491Z","bekaa":"M226 435.9L221.3 434.6L208.7 433L207.9 432.3L206.5 431L204.1 425L203.2 422.7L201.6 420.7L196.1 417.5L190.6 415.5L189.3 416.1L187.4 417.5L183.8 421.4L180.8 425L178.3 428.7L175.8 432.3L173.7 433L168.5 431.3L167.4 424.1L166.3 422.4L164.9 419.4L164.3 418.1L163.2 413.8L162.7 405.9L164.9 403.9L166 402.6L168.2 400L169 398.3L169.5 396.3L173.4 380.5L176.7 371.9L178.3 368.6L194.2 344.5L196.9 342.9L198 342.2L199.4 340.2L201.6 337.6L201.9 336.9L201.9 335.9L197.5 331.7L204.9 320.8L207.1 320.8L210.1 321.1L211.7 321.1L212.5 320.8L213.4 320.1L213.9 319.4L215.8 316.5L214.5 314.2L205.4 307.6L223.2 286.1L227.9 278.2L229 275.6L229.3 274.6L232.3 270.9L244.9 259.7L247.9 258.1L255.6 246.5L267.9 221.8L269 201.6L269.2 199.3L271.4 194L277.7 193.4L278.6 193.4L279.4 192.7L280.2 191.7L286 182.2L286.8 179.2L287.9 170.6L298 157.7L306.5 148.8L309.5 138.3L310.1 137.3L310.9 135.6L313.3 133.3L318.8 129L321.3 126.7L322.7 125.1L330.1 109.6L329.2 104.6L334.4 98L334.7 97.4L335 96.4L335 95L335.3 93.7L336.6 91.7L349 82.5L349.5 81.8L352.8 80.5L358.5 79.5L359.6 81.2L361 81.5L362.6 81.2L367.9 79.5L375.8 79.2L383.5 79.9L387 81.2L388.9 86.8L391.7 90.7L395.2 94.1L399.9 96L404 101L405.9 102.3L407.8 101.6L412.2 104.6L413.9 107.6L413.6 111.2L412.5 116.5L412 118.8L410.9 120.5L410 122.1L409.8 124.7L410.6 127.4L412 130L417.7 138.3L420.7 141.6L422.6 142.2L424.6 142.2L426.5 142.6L427.8 145.2L427.3 149.5L424.6 153.1L422.6 157.4L424 163.7L425.6 168.3L432.2 174.9L433.9 178.2L426.2 187.1L419.9 197.7L407.6 208.2L402.1 214.8L400.7 219.4L400.2 223.4L398.5 226.4L394.1 228.7L390.3 229L384.6 226.7L381.3 226.4L375.5 229.4L366.5 240.9L355.5 250.5L351.1 256.1L347.6 261.7L341.6 273.9L342.1 274.9L343.7 278.2L345.7 280.2L353.6 286.4L364.3 288.4L369.2 291.1L369.8 298L366.5 302.3L361 303.3L350.9 300.6L336.6 293.7L332 292.7L327.9 294.4L324 297.7L319.6 300.3L313.9 300.3L311.7 299L308.1 294.7L306.2 293.4L296.4 299.6L291.7 301.6L286.5 302.9L282.1 304.9L279.7 308.2L275.8 315.5L266.8 323.1L262.9 328.7L261.3 332.6L256.4 337.3L254.2 340.2L253.9 342.9L254.7 348.8L253.9 352.1L252.5 353.4L249 354.8L247.9 355.7L247.1 363L250.6 365.3L256.6 366.3L262.9 369.9L267.1 370.9L272 373.6L276.6 376.9L278.8 380.8L278 386.8L273.9 391.7L268.2 395.7L262.9 398L256.6 398L250.1 400L247.1 404.3L250.6 411.2L246.2 421.7L237.7 429L232.8 432L226 435.9Z","north":"M353.1 17.2L347.3 21.1L346.5 23.8L346.2 30.4L345.4 33.3L342.9 36L340.2 37.3L323.5 38.3L321.8 37.6L318.6 35.3L317.2 34.7L315.5 35L312.3 37L311.2 37.3L299.1 36.3L292.3 36L285.1 37L278.8 37L272.8 35L268.2 31.3L266 30.4L263.8 29.7L260.2 29.7L263.2 33.7L264.9 39.3L265.7 46.2L265.4 61.7L263.8 66.3L261 69.3L256.6 72.6L241.9 86.5L220.2 92.1L215 90.7L215 92.7L220.2 100.6L215.3 107.3L200.2 115.5L196.4 122.4L192.3 133L187.9 139.6L183.2 136L176.7 141.6L173.4 150.2L172 160.4L172 170.9L171.2 172.3L178.6 173.2L196.7 182.5L201.9 183.1L206.5 182.2L213.4 182.5L214.7 182.2L216.7 181.5L219.9 180.8L223.8 180.5L225.7 180.5L227.3 180.8L230.6 183.5L232.8 184.5L238.3 188.1L239.9 188.4L241.9 188.4L243.5 189.1L245.4 189.8L247.1 189.8L247.6 189.1L248.7 187.1L249.5 186.1L250.9 186.1L252.3 186.5L254.5 188.1L263.5 192.7L265.4 193.1L267.1 193.1L269 192.7L271.4 194L277.7 193.4L278.6 193.4L279.4 192.7L280.2 191.7L286 182.2L286.8 179.2L287.9 170.6L298 157.7L306.5 148.8L309.5 138.3L310.1 137.3L310.9 135.6L313.3 133.3L318.8 129L321.3 126.7L322.7 125.1L330.1 109.6L329.2 104.6L334.4 98L334.7 97.4L335 96.4L335 95L335.3 93.7L336.6 91.7L349 82.5L349.5 81.8L352.8 80.5L358.5 79.5L356.1 74.6L360.7 69.6L368.1 65.7L373.6 61.4L374.7 56.1L374.4 51.5L375 47.5L379.1 44.9L382.9 46.2L385.9 48.5L387.8 46.9L388.9 36.6L382.4 38.6L375.5 38.9L369.2 36.6L363.5 31.7L357.2 20.1L353.1 17.2Z","beirut":"M144.6 275.2L140.8 274.9L138 276.2L136.1 276.2L134.5 274.9L131.5 273.6L127.9 272.9L124.9 273.9L123.3 276.5L124.4 279.2L126 282.5L126.8 286.4L126.8 288.8L126.3 302.3L125.2 308.9L114.5 335.6L114.5 339.6L110.1 342.5L106.8 356.1L102.4 359.7L104.4 362L97.8 379.8L99.2 380.2L107.4 380.5L114.2 384.1L121.1 385.4L124.1 385.4L125.2 385.4L125.7 384.4L127.1 384.1L129.6 384.4L131.7 383.8L134.8 382.8L136.4 382.1L137 381.8L138.6 382.1L140.2 381.5L141.6 381.5L142.2 381.2L143.5 380.2L144.3 378.8L146 378.2L146.8 377.5L147.4 376.5L148.5 376.2L149.8 376.2L152.3 375.9L153.7 375.5L155 374.6L155.9 374.2L156.7 373.9L157.8 374.2L158.9 375.9L159.7 378.2L159.7 385.1L159.4 387.8L158.9 389.7L158.9 390.7L159.1 391.7L160.5 393L161.3 393.7L162.7 394L163.8 394.7L164.1 395.7L164.3 396.7L162.7 405.9L164.9 403.9L166 402.6L168.2 400L169 398.3L169.5 396.3L173.4 380.5L176.7 371.9L178.3 368.6L194.2 344.5L196.9 342.9L198 342.2L199.4 340.2L201.6 337.6L201.9 336.9L201.9 335.9L197.5 331.7L204.9 320.8L207.1 320.8L210.1 321.1L211.7 321.1L212.5 320.8L213.4 320.1L213.9 319.4L215.8 316.5L214.5 314.2L205.4 307.6L223.2 286.1L227.9 278.2L229 275.6L229.3 274.6L232.3 270.9L244.9 259.7L247.9 258.1L255.6 246.5L267.9 221.8L269 201.6L269.2 199.3L271.4 194L269 192.7L267.1 193.1L265.4 193.1L263.5 192.7L254.5 188.1L252.8 186.8L250.9 186.1L250.1 185.8L248.7 187.1L248.2 188.8L247.1 189.8L246.2 189.8L243.5 189.1L241.9 188.4L239.9 188.4L238.3 188.1L232.8 184.5L230.6 183.5L227.3 180.8L225.7 180.5L223.8 180.5L219.9 180.8L216.7 181.5L214.7 182.2L213.4 182.5L206.5 182.2L202.7 183.1L196.7 182.5L178.6 173.2L171.5 172.6L167.1 175.6L166.3 177.9L166.3 189.1L167.1 193.7L171.2 201L172 204.9L170.6 215.2L166.3 229.7L166.3 237.6L167.1 238.9L168.7 239.9L169.8 241.2L170.1 244.5L169 245.9L164.3 245.9L162.7 246.5L160.5 249.8L157.2 257.7L155 260.4L156.7 260.7L156.9 262.4L155.6 265L152.8 271.6L151.2 273.9L147.1 275.2L144.6 275.2Z"};
    const LAND = ["M-20 594.2L-17.6 594.2L-13.6 594.2L-10.1 594.2L-4.5 594.2L-0.3 594.2L2.1 594.2L11.7 594.2L12.9 594.2L15.2 594.2L12.4 594.2L14.1 594.2L16 574.6L19.7 563.9L20.9 557.6L19.8 551.9L20.9 550.7L22.4 548.6L23.7 547.6L21.8 545.3L23.1 545L45.3 546.5L46.5 546L49.5 543.6L51.3 542.9L52.9 543L56.8 544L58.7 544.2L68.9 540.8L72.2 540.8L73.6 541.5L75.2 542.2L78.3 544.7L81 548.1L82.9 552L85.4 555.3L89.1 555.9L104.5 551.8L117.6 546.1L126 545.4L127.4 540.3L132.5 531.1L134.8 525.6L136.3 517.1L137 500.9L139.1 493.6L141.6 489.1L143.2 484.6L145 481.5L148.2 481.1L149.8 483.1L154.8 491L158.2 493.6L159.9 495L160.1 493.6L163.8 489.7L164.4 485.3L167.4 483.6L173.1 482.9L175.4 478.7L185.9 467.7L190.7 466.4L194.3 466L198.2 464.9L202 463.2L205.3 461.1L209.7 456.1L215.2 445.1L219.4 440L219.8 441.7L218.3 443.8L217.9 449.2L217 451L216.4 455.4L211.9 458.7L209.7 461.1L203.7 463.8L214.2 471.1L205 484.2L207 486.8L214.6 492.2L215.7 507.6L221.9 511.5L222.8 521L219.8 527.5L216.8 532.4L216.8 537.3L227 541.6L226.2 546L229.8 577.4L231.3 581.5L237.8 592.4L233.9 594.2L232 594.2L227.3 594.2L224.1 594.2L209.3 594.2L202 594.2L197.3 594.2L182.2 594.2L173.1 594.2L169.9 594.2L168.7 594.2L162.2 594.2L157.2 594.2L153 594.2L150.6 594.2L148.7 594.2L151.3 594.2L149.4 594.2L151 594.2L153.4 594.2L152.2 594.2L150.7 594.2L149.4 594.2L147.7 594.2L149.4 594.2L145.7 594.2L147.2 594.2L150.2 594.2L153.4 594.2L150.9 594.2L149.3 594.2L147.7 594.2L149.4 594.2L151.3 594.2L149.6 594.2L147.7 594.2L149.4 594.2L145.7 594.2L146.9 594.2L145.7 594.2L147.4 594.2L143.8 594.2L145.1 594.2L147 594.2L126 594.2L119.6 594.2L113.1 594.2L106 594.2L104.5 594.2L102.1 594.2L94 594.2L85.8 594.2L68.6 594.2L63.6 594.2L55.8 594.2L52.1 594.2L46.8 594.2L42.9 594.2L36.1 594.2L27.6 594.2L19.4 594.2L12.1 594.2L6.8 594.2L3.5 594.2L0.4 594.2L-4.2 594.2L-6.4 594.2L-8.2 594.2L-4.8 594.2L-2.9 594.2L-5.4 594.2L-16 594.2L-11.8 594.2L-9.1 594.2L-3.5 594.2L-6.4 594.2L-9.1 594.2L-5.1 594.2L-3.4 594.2L-1 594.2L2.7 594.2L5.2 594.2L3.9 594.2L-3.7 594.2L-5.9 594.2L-8.3 594.2L-11.3 594.2L-5.1 594.2L-1.9 594.2L2.1 594.2L7 594.2L9.9 594.2L12.2 594.2L15.4 594.2L18.7 594.2L21.3 594.2L25.3 594.2L27.8 594.2L32 594.2L42.2 594.2L45.5 594.2L48.4 594.2L52.9 594.2L50.6 594.2L52.6 594.2L55.3 594.2L56.6 594.2L58.4 594.2L61.6 594.2L63 594.2L65 594.2L63.4 594.2L65.8 594.2L67.1 594.2L64.6 594.2L66.5 594.2L65.2 594.2L63.7 594.2L65.7 594.2L63.7 594.2L61.4 594.2L59.7 594.2L57.9 594.2L55.9 594.2L54.6 594.2L50.7 594.2L43.7 594.2L40.2 594.2L36.8 594.2L35.3 594.2L29 594.2L25.8 594.2L20.1 594.2L10.7 594.2L-12.7 594.2L-17.7 594.2L-20 594.2L-17.8 594.2L-10.9 594.2L5.5 594.2L39.7 594.2L55.7 594.2L85.6 594.2L101.4 594.2L120 594.2L118.6 594.2L113.7 594.2L108.6 594.2L110.6 594.2L106.3 594.2L102.9 594.2L104.4 594.2L107 594.2L109.9 594.2L114 594.2L115.9 594.2L114.6 594.2L101.8 594.2L100 594.2L97 594.2L89.6 594.2L86.3 594.2L82.8 594.2L81.2 594.2L79.7 594.2L75 594.2L72.9 594.2L71.1 594.2L68.9 594.2L66.8 594.2L50.8 594.2L38.9 594.2L37.6 594.2L32.9 594.2L34.2 594.2L38.2 594.2L36.8 594.2L35 594.2L33.4 594.2L30.8 594.2L28.8 594.2L34.3 594.2L29.9 594.2L18.1 594.2L15 594.2L12.4 594.2L9.3 594.2L7.9 594.2L-4.8 594.2L-6.8 594.2L-8.3 594.2L-10.9 594.2L-14.5 594.2L-16.5 594.2L-18.8 594.2Z","M202 594.2L209.3 594.2L223 594.2L225.1 594.2L227.3 594.2L232 594.2L233.9 594.2L237.8 592.4L231.3 581.5L229.8 577.4L226.2 546L227 541.6L216.8 537.3L216.8 532.4L219.8 527.5L222.8 521L221.9 511.5L215.7 507.6L214.6 492.2L207 486.8L205 484.2L214.2 471.1L203.7 463.8L209.7 461.1L211.9 458.7L216.4 455.4L217 451L217.9 449.2L218.3 443.8L219.8 441.7L219.4 440L226 436L232.8 431.9L237.9 428.9L246.4 421.6L250.7 411.1L247 404.4L250.1 400L256.6 397.9L263 398L268.2 395.6L273.9 391.8L278.1 386.8L279 380.7L276.6 377L272 373.6L266.9 371L263 369.9L256.6 366.3L250.6 365.2L246.9 362.9L248 355.8L249.1 354.7L252.7 353.4L254 352.1L254.7 348.9L253.9 342.9L254.3 340.2L256.3 337.2L261.3 332.6L263 328.8L266.8 323.2L275.8 315.4L279.5 308.3L282.2 304.8L286.6 302.9L291.7 301.6L296.5 299.5L306.3 293.5L308.1 294.6L311.6 299L313.8 300.4L319.5 300.2L323.9 297.6L327.8 294.4L331.9 292.9L336.7 293.8L350.7 300.7L361.1 303.2L366.3 302.4L369.7 298L369.1 291.2L364.4 288.3L353.6 286.4L345.6 280.1L343.8 278.1L342.1 275L341.6 273.8L347.5 261.9L351.2 256L355.5 250.6L366.4 241L375.5 229.4L381.3 226.5L384.5 226.8L390.4 229L394.1 228.8L398.6 226.5L400.1 223.5L400.6 219.6L402.2 214.9L407.6 208.2L419.8 197.7L426.2 187L433.9 178.5L432.3 174.9L425.7 168.4L423.9 163.6L422.6 157.4L424.6 153.2L427.3 149.5L427.8 145.2L426.4 142.7L424.6 142.2L422.6 142.4L420.7 141.5L417.8 138.4L411.8 130.1L410.5 127.5L409.7 124.9L410 122.1L410.8 120.4L411.8 118.9L412.6 116.6L413.5 111.2L413.8 107.5L412.3 104.6L407.9 101.5L405.9 102.2L403.9 100.9L399.9 96L395.3 94L391.6 90.9L388.9 86.6L387.2 81.1L383.4 79.7L375.9 79.2L367.9 79.5L362.6 81.1L361.1 81.4L359.6 81.1L358.8 79.7L356 74.5L360.6 69.7L368.1 65.6L373.5 61.4L374.7 56.3L374.4 51.4L375 47.4L379 44.9L383 46.1L386 48.4L387.9 46.9L389 36.5L382.4 38.6L375.6 38.8L369.1 36.6L363.6 31.6L357.1 20L353 17.3L347.4 21.3L346.4 23.8L346.3 30.3L345.3 33.3L342.8 36L340.1 37.2L323.5 38.1L321.9 37.6L318.6 35.1L317.3 34.6L315.6 35L312.3 36.9L311.1 37.3L299.1 36.5L292.3 36L285.1 37L278.8 36.8L272.9 35.1L268.1 31.2L266.1 30.3L263.7 29.6L260.2 29.7L259 23.6L254 13.4L252.2 4.5L249.6 -0.3L249 -3.2L249 -16.7L248.2 -18.8L243.4 -20L240.8 -20L232 -20L233.6 -20L235.4 -20L233.8 -20L235.2 -20L233.8 -20L236 -20L237.6 -20L239.8 -20L241.2 -20L238.7 -20L252.3 -20L258.1 -20L255.6 -20L245.2 -20L249 -20L247.6 -20L245.6 -20L243.5 -20L230.2 -20L224.6 -20L221.9 -20L220.7 -20L218.7 -20L214.3 -20L210 -20L208.5 -20L205.6 -20L207.4 -20L206 -20L196.4 -20L198.1 -20L196.4 -20L192.7 -20L198.1 -20L203.6 -20L207.8 -20L209.4 -20L206.3 -20L213.7 -20L224.2 -20L220.6 -20L216.9 -20L213.3 -20L226.5 -20L233.1 -20L235.8 -20L244.1 -20L246.7 -20L252.1 -20L257.7 -20L263 -20L266.4 -20L269.5 -20L273.7 -20L282.3 -20L290.4 -20L306.4 -20L311 -20L314.7 -20L316.3 -20L322.4 -20L331.2 -20L337.8 -20L342.1 -20L344.4 -20L349.9 -20L360.7 -20L366.5 -20L368.8 -20L371 -20L367.4 -20L370.6 -20L374 -20L377.5 -20L381.2 -20L388.7 -20L390.4 -20L391.9 -20L394.2 -20L395.5 -20L396.9 -20L399.9 -20L405 -20L425.8 -20L431 -20L450.4 -20L452 -20L450.7 -20L448.8 -20L446.1 -20L442.9 -20L438.4 -20L429.4 -20L426.6 -20L427.9 -20L429.4 -20L431.2 -20L428.9 -20L427.5 -20L423.2 -20L421.3 -20L419.8 -20L414.6 -20L423.3 -20L428.1 -20L431.3 -20L433.7 -20L437.1 -20L441.5 -20L444.6 -20L446.2 -20L448.8 -20L480.2 -20L480.2 -17.5L480.2 -9.4L480.2 81.1L480.2 102.8L480.2 111.6L480.2 116.8L480.2 134.8L480.2 159.1L480.2 177.4L480.2 195.6L480.2 213.9L480.2 220.3L480.2 232.2L480.2 250.5L480.2 268.8L480.2 287L480.2 305.3L480.2 323.6L480.2 341.8L480.2 360.1L480.2 378.4L480.2 396.7L480.2 415L480.2 433.3L480.2 451.5L480.2 493.6L480.2 530.9L480.2 545.7L480.2 576.1L480.2 594.2L468 594.2L462.1 594.2L457.3 594.2L447.4 594.2L409.9 594.2L399.9 594.2L395.5 594.2L380.1 594.2L374.7 594.2L370.6 594.2L346.6 594.2L328.9 594.2L320 594.2L317 594.2L315.6 594.2L312.5 594.2L311.1 594.2L309.5 594.2L306.6 594.2L304.9 594.2L294.8 594.2L290.9 594.2L287.6 594.2L285 594.2L272.6 594.2L270.1 594.2L263 594.2L259.1 594.2L256.2 594.2L253.8 594.2L251.3 594.2L253.2 594.2L248.6 594.2L247.2 594.2L242.5 594.2L239.9 594.2L210.4 594.2L207.9 594.2L205.4 594.2L203.7 594.2L202 594.2Z"];
    const BADGE = { north: [269, 99], beirut: [212, 211], bekaa: [316, 237], south: [105, 449] };
    const SHORT = { north: ['The north'], beirut: ['Beirut and', 'Mount Lebanon'], bekaa: ['The Bekaa'], south: ['The south'] };
    const PILL = { north: 'The north', beirut: 'Beirut', bekaa: 'The Bekaa', south: 'The south' };
    const CITY = [['Tripoli', 227.3, 100.1, -7, 'end'], ['Beirut', 132, 279.2, -7, 'end'], ['Sidon', 97.5, 388.4, -7, 'end'], ['Tyre', 50.3, 484.9, -7, 'end'], ['Baalbek', 326.2, 217.5, 7, 'start']];
    const AIRPORT = [['Qlayaat airport', 271.4, 49.8, -8, 'end'], ['Beirut airport', 128.2, 303.3, -8, 'end']];
    const CSS = `
.lsm{--lsm-tx:#0f172a;--lsm-mu:#475569;--lsm-ln:#cbd5e1;--lsm-bg:#f8fafc;--lsm-1:#fde0c5;--lsm-2:#f5a46c;--lsm-3:#c2410c;--lsm-0:#f1f5f9;--lsm-sea:#dbeafe;--lsm-land:#e2e5ea;--lsm-link:#1d4ed8;color:var(--lsm-tx);font-size:1rem;line-height:1.5}
[data-theme="dark"] .lsm{--lsm-tx:#e2e8f0;--lsm-mu:#a9b8cc;--lsm-ln:#33445c;--lsm-bg:#111c2e;--lsm-1:#5b3a26;--lsm-2:#a4552a;--lsm-3:#ea580c;--lsm-0:#26344a;--lsm-sea:#0f2540;--lsm-land:#1a2638;--lsm-link:#67e8f9}
.lsm *{box-sizing:border-box}
.lsm-answer{margin:0 0 4px;font-size:1.3rem;line-height:1.3;font-weight:700;color:var(--lsm-tx)}
.lsm-detail{margin:0 0 14px;max-width:820px}
.lsm-pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.lsm-pills button{font:inherit;font-size:.88rem;line-height:1.3;color:var(--lsm-tx);background:transparent;border:1px solid var(--lsm-mu);border-radius:16px;padding:6px 13px;cursor:pointer}
.lsm-pills button[aria-pressed="true"]{background:var(--lsm-tx);color:var(--lsm-bg);border-color:var(--lsm-tx);font-weight:700}
.lsm button:focus-visible,.lsm a:focus-visible,.lsm-area:focus-visible{outline:3px solid #0ea5e9;outline-offset:2px}
.lsm-gap{flex-basis:0;width:6px}
.lsm-wrap{container-type:inline-size}
.lsm-grid{display:grid;grid-template-columns:minmax(0,430px) minmax(0,1fr);gap:26px;align-items:start}
@container (max-width:860px){.lsm-grid{grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:20px}}
@container (max-width:620px){.lsm-grid{grid-template-columns:minmax(0,1fr)}}
.lsm svg{width:100%;height:auto;display:block;background:var(--lsm-sea);border-radius:10px}
.lsm-area{cursor:pointer}
.lsm-area path{stroke:var(--lsm-bg);stroke-width:2.2;stroke-linejoin:round}
.lsm-area:hover path,.lsm-area[aria-pressed="true"] path{stroke:var(--lsm-tx);stroke-width:3}
.lsm-dim{opacity:.45}
.lsm-land{fill:var(--lsm-land);stroke:var(--lsm-bg);stroke-width:1}
.lsm-nb{font-style:italic;font-size:13px;fill:var(--lsm-mu);text-anchor:middle}
.lsm-pt{fill:var(--lsm-tx)}.lsm-pn{font-size:12px;fill:var(--lsm-tx);paint-order:stroke;stroke:var(--lsm-halo,transparent)}
.lsm-badge circle{fill:var(--lsm-tx);stroke:var(--lsm-bg);stroke-width:2}
.lsm-n{font-weight:800;font-size:17px;fill:var(--lsm-bg);text-anchor:middle}
.lsm-an,.lsm-al{text-anchor:middle;fill:var(--lsm-tx);paint-order:stroke;stroke:var(--lsm-bg);stroke-width:3.5px;stroke-linejoin:round}
.lsm-an{font-weight:700;font-size:14px}.lsm-al{font-size:12.5px}
.lsm-small .lsm-pn{font-size:16px}.lsm-small .lsm-an{font-size:20px}.lsm-small .lsm-al{font-size:17px}.lsm-small .lsm-nb{font-size:16px}.lsm-small .lsm-n{font-size:20px}
.lsm-none path{stroke:var(--lsm-mu);stroke-width:1}
.lsm-hot .lsm-an,.lsm-hot .lsm-al{fill:#fff;stroke:var(--lsm-3)}
.lsm-key{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:9px;font-size:.84rem;color:var(--lsm-mu)}
.lsm-key i{display:inline-block;width:15px;height:12px;border-radius:2px;margin-right:5px;vertical-align:-1px;border:1px solid var(--lsm-mu)}
.lsm-note{margin:8px 0 0;font-size:.84rem;color:var(--lsm-mu)}
.lsm-ev{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;padding:11px 0;border-top:1px solid var(--lsm-ln)}
.lsm-ev:first-child{border-top:0;padding-top:0}
.lsm-day{font-weight:700;font-size:.9rem;line-height:1.75}
.lsm-ev p{margin:2px 0 0;font-size:.94rem}.lsm-ev .lsm-who,.lsm-ev .lsm-src{color:var(--lsm-mu)}.lsm-ev .lsm-src{font-size:.84rem}
.lsm a{color:var(--lsm-link);text-decoration:underline;overflow-wrap:anywhere}
.lsm-lb{display:inline-block;font:800 .68rem/1.5 'Courier New',monospace;letter-spacing:.4px;text-transform:uppercase;padding:2px 7px;border-radius:4px;margin-left:5px;vertical-align:1px;white-space:nowrap}
.lsm-lb.ok{background:#065f46;color:#fff}.lsm-lb.one{background:#1e3a5f;color:#fff;box-shadow:inset 0 0 0 1px #64748b}.lsm-lb.open{color:#92400e;box-shadow:inset 0 0 0 1.5px #b45309}[data-theme="dark"] .lsm-lb.open{color:#fbbf24}
.lsm-more{font:inherit;font-size:.94rem;color:var(--lsm-link);background:none;border:0;border-top:1px solid var(--lsm-ln);width:100%;text-align:left;padding:11px 0 4px;text-decoration:underline;cursor:pointer}
.lsm-foot{margin:14px 0 0;border-top:1px solid var(--lsm-ln);padding-top:10px;font-size:.84rem;color:var(--lsm-mu)}
.lsm-warn{margin:0 0 12px;border-left:4px solid #b45309;padding:4px 11px;font-size:.94rem}
@media (max-width:760px){.lsm-ev{grid-template-columns:50px minmax(0,1fr)}.lsm-pills button{padding:8px 13px}}`;

    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const sv = (tag, at, text) => { const n = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(k => n.setAttribute(k, at[k])); if (text) n.textContent = text; return n; };
    const tone = n => n >= 4 ? 3 : n >= 2 ? 2 : n === 1 ? 1 : 0;
    const daysOf = (events, area) => new Set(events.filter(e => e.area === area).map(e => e.day)).size;

    function css() {
        if (document.getElementById('lsm-css')) return;
        const s = el('style'); s.id = 'lsm-css'; s.textContent = CSS; document.head.append(s);
    }
    function since(card, days) {
        const d = new Date((card.today || '') + 'T00:00:00Z');
        if (isNaN(d)) return card.since || '';
        d.setUTCDate(d.getUTCDate() - days + 1);
        return d.toISOString().slice(0, 10);
    }
    function links(list) {
        const p = el('p', 'lsm-src');
        (list || []).forEach((s, i) => {
            if (i) p.append(', ');
            if (/^https:\/\//.test(s.url || '')) {
                const a = el('a', '', s.source || 'Source'); a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (s.title) a.title = s.title; p.append(a);
            } else p.append(s.source || '');
        });
        return p;
    }
    function row(e, jump) {
        const r = el('div', 'lsm-ev'), b = el('div'), t = el('div');
        t.append(el('strong', '', e.place), ' ', el('span', 'lsm-lb ' + (e.label === 'confirmed' ? 'ok' : e.label === 'one source' ? 'one' : 'open'), e.label));
        b.append(t, el('p', '', `${e.type}: ${e.what}`));
        if (e.who) b.append(el('p', 'lsm-who', e.who));
        b.append(links(e.sources));
        if (e.more && jump) { const p = el('p'), a = el('a', '', 'More about this explosion: who says what, and what to watch'); a.href = jump; p.append(a); b.append(p); }
        r.append(el('div', 'lsm-day', e.date), b);
        return r;
    }
    function map(card, events, state, pick, small) {
        const s = sv('svg', { class: small ? 'lsm-small' : '', viewBox: '0 0 460 574', role: 'group', 'aria-label': 'Map of Lebanon in four areas' });
        LAND.forEach(d => s.append(sv('path', { class: 'lsm-land', d })));
        [['Mediterranean Sea', 62, 172], ['Syria', 410, 337], ['Israel', 110, 564]].forEach(([t, x, y]) => s.append(sv('text', { class: 'lsm-nb', x, y }, t)));
        card.areas.forEach(a => {
            const n = daysOf(events, a.key), last = (events.find(e => e.area === a.key) || {}).date, hot = tone(n) === 3;
            const on = state.area === a.key;
            const g = sv('g', { class: 'lsm-area' + (n ? '' : ' lsm-none') + (state.area && !on ? ' lsm-dim' : ''), role: 'button', tabindex: 0, 'aria-pressed': String(on),
                'aria-label': `${a.name}: ${n ? `reports on ${n} day${n > 1 ? 's' : ''}, latest ${last}` : 'no report read'}. Show only this area.` });
            g.append(sv('path', { d: AREAS[a.key], style: `fill:var(--lsm-${tone(n)})` }));
            g.addEventListener('click', () => pick(on ? '' : a.key));
            g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(on ? '' : a.key, true); } });
            s.append(g);
            a._ = { n, last, hot };
        });
        AIRPORT.forEach(([t, x, y, dx, an]) => s.append(sv('rect', { class: 'lsm-pt', x: x - 3.5, y: y - 3.5, width: 7, height: 7, transform: `rotate(45 ${x} ${y})`, 'pointer-events': 'none' }), sv('text', { class: 'lsm-pn', x: x + dx, y: y + 4, 'text-anchor': an, 'pointer-events': 'none' }, t)));
        (small ? [] : CITY).forEach(([t, x, y, dx, an]) => s.append(sv('circle', { class: 'lsm-pt', cx: x, cy: y, r: 2.6, 'pointer-events': 'none' }), sv('text', { class: 'lsm-pn', x: x + dx, y: y + 4, 'text-anchor': an, 'pointer-events': 'none' }, t)));
        card.areas.forEach(a => {
            const [x, y] = BADGE[a.key], { n, last, hot } = a._;
            const g = sv('g', { class: 'lsm-badge' + (hot ? ' lsm-hot' : ''), 'pointer-events': 'none', 'aria-hidden': 'true' });
            const step = small ? 20 : 14; let at = y + (small ? 39 : 32);
            if (n) g.append(sv('circle', { cx: x, cy: y, r: small ? 20 : 17 }), sv('text', { class: 'lsm-n', x, y: y + (small ? 7 : 6) }, String(n)));
            else at = y + 6;
            (small && a.key === 'beirut' ? ['Beirut area'] : SHORT[a.key]).forEach(t => { g.append(sv('text', { class: 'lsm-an', x, y: at }, t)); at += step; });
            g.append(sv('text', { class: 'lsm-al', x, y: at }, n ? 'latest ' + last : 'none read'));
            s.append(g);
        });
        return s;
    }
    function draw(box, card, o, state) {
        const from = since(card, state.days), events = card.events.filter(e => e.day >= from);
        const text = (card.text || {})[state.days] || {};
        const list = events.filter(e => !state.area || e.area === state.area);
        const pick = (area, key) => { state.area = area; state.all = false; draw(box, card, o, state); if (key) { const g = box.querySelectorAll('.lsm-area')[card.areas.findIndex(a => a.key === (area || state.last))]; if (g) g.focus(); } state.last = area; };
        box.replaceChildren();
        box.classList.add('lsm');
        box.append(el(o.short ? 'p' : 'h3', 'lsm-answer', text.answer), el('p', 'lsm-detail', text.detail));
        if (card.warning) box.append(el('p', 'lsm-warn', card.warning));
        const pills = el('div', 'lsm-pills');
        const pill = (label, on, go) => { const b = el('button', '', label); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => { const i = [...pills.querySelectorAll('button')].indexOf(b); go(); const again = box.querySelectorAll('.lsm-pills button')[i]; if (again) again.focus(); }); pills.append(b); };
        pill('7 days', state.days === 7, () => { state.days = 7; state.all = false; draw(box, card, o, state); });
        pill('30 days', state.days === 30, () => { state.days = 30; state.all = false; draw(box, card, o, state); });
        pills.append(el('span', 'lsm-gap'));
        pill('All areas', !state.area, () => pick(''));
        card.areas.forEach(a => pill(PILL[a.key], state.area === a.key, () => pick(a.key)));
        box.append(pills);
        const grid = el('div', 'lsm-grid'), left = el('div'), right = el('div');
        const wide = box.clientWidth || 900;
        left.append(map(card, events, state, pick, wide < 440));
        const key = el('div', 'lsm-key');
        [['1 day', 1], ['2 or 3 days', 2], ['4 days or more', 3], ['none read', 0]].forEach(([t, n]) => { const s = el('span'), i = el('i'); i.style.background = `var(--lsm-${n})`; s.append(i, t); key.append(s); });
        left.append(key, el('p', 'lsm-note', card.note));
        const most = o.short ? 5 : 6;
        if (!list.length) right.append(el('p', '', state.area ? `No report on ${({ north: 'the north', beirut: 'the Beirut area', bekaa: 'the Bekaa', south: 'the south' })[state.area]} was read in the last ${state.days} days. That is no proof of quiet.` : 'No report was read for this time.'));
        list.slice(0, state.all ? list.length : most).forEach(e => right.append(row(e, o.jump)));
        if (o.short && o.page) { const p = el('p'), a = el('a', '', list.length > most ? `See all ${list.length}, with who says what` : 'See the full rhetoric page'); a.href = o.page; p.append(a); p.style.margin = '10px 0 0'; right.append(p); }
        else if (list.length > most) {
            const b = el('button', 'lsm-more', state.all ? 'Show fewer' : `Show ${list.length - most} more, back to ${list[list.length - 1].date}`); b.type = 'button';
            b.addEventListener('click', () => { state.all = !state.all; draw(box, card, o, state); const m = box.querySelector('.lsm-more'); if (m) m.focus({ preventScroll: state.all }); });
            right.append(b);
        }
        grid.append(left, right);
        const wrap = el('div', 'lsm-wrap'); wrap.append(grid); box.append(wrap);
        const at = new Date(card.as_of);
        box.append(el('p', 'lsm-foot', [card.labels, card.by_hand, isNaN(at) ? '' : 'Last read: ' + at.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' your time.'].filter(Boolean).join(' ')));
    }
    const LebanonStrikes = {
        // Returns false, and leaves the box empty, when there is no card.
        render(box, card, options) {
            if (!box) return false;
            if (!card || !card.on || !Array.isArray(card.events) || !Array.isArray(card.areas)) { box.replaceChildren(); return false; }
            css();
            const data = { ...card, areas: card.areas.filter(a => AREAS[a.key]).map(a => ({ ...a })) }, state = { days: 30, area: '', all: false }, o = options || {};
            draw(box, data, o, state);
            // The labels on the map are larger in a narrow box. The box can still be hidden now, or turn with the phone.
            if (box._lsm) box._lsm.disconnect();
            if (window.ResizeObserver) {
                let small = null;
                box._lsm = new ResizeObserver(() => { const now = box.clientWidth > 0 && box.clientWidth < 440; if (box.clientWidth && now !== small) { if (small !== null || now !== !!box.querySelector('.lsm-small')) draw(box, data, o, state); small = now; } });
                box._lsm.observe(box);
            }
            return true;
        },
        async load(box) {
            let card = null;
            try { const r = await fetch(API); if (r.ok) card = (await r.json()).strike_map; } catch (e) { console.warn('[Lebanon] strike map not loaded:', e.message); }
            const on = this.render(box, card, { short: true, page: box.dataset.page || 'rhetoric-lebanon.html#strikes' });
            box.hidden = !on;
            const wait = document.querySelector('[data-lebanon-strikes-wait]');
            if (wait) { wait.hidden = on; if (!on) wait.textContent = 'The map could not load. No strike is shown, and that is no proof of quiet. Please try again later.'; }
        }
    };
    window.LebanonStrikes = LebanonStrikes;
    const start = () => document.querySelectorAll('[data-lebanon-strikes]').forEach(b => LebanonStrikes.load(b));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
