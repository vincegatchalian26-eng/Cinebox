/* Cinebox onboarding. Load this file from your index.html with a script tag (defer).
   Shows once per device. Add ?onboarding to the address to see it again. */
(function () {
  var KEY = 'cinebox_onboarding_done';
  var force = /[?&]onboarding\b/.test(location.search);
  try { if (!force && localStorage.getItem(KEY)) return; } catch (e) {}

  var ART = {"illustration": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 390 400\" preserveAspectRatio=\"xMidYMax meet\">\n<rect width=\"390\" height=\"400\" fill=\"#e50914\"/>\n<g stroke=\"#0a0a0b\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n\n<!-- spotlights -->\n<path d=\"M62 0V30\" fill=\"none\"/>\n<path d=\"M40 56L52 30H72L84 56Z\" fill=\"#fff\"/>\n<path d=\"M51 57a11 11 0 0 0 22 0Z\" fill=\"#8F0E1C\"/>\n<path d=\"M342 0V52\" fill=\"none\"/>\n<path d=\"M320 78L332 52H352L364 78Z\" fill=\"#fff\"/>\n<path d=\"M331 79a11 11 0 0 0 22 0Z\" fill=\"#8F0E1C\"/>\n\n<!-- play bubble -->\n<path d=\"M226 30H296V82H252L238 98V82H226Z\" fill=\"#fff\"/>\n<path d=\"M251 42L277 56L251 70Z\" fill=\"#e50914\"/>\n\n<!-- floor -->\n<path d=\"M0 374H390\" fill=\"none\"/>\n\n<!-- side table with drink -->\n<path d=\"M22 292H86\" fill=\"none\" stroke-width=\"7\"/>\n<path d=\"M54 296V370M36 373H72\" fill=\"none\" stroke-width=\"5\"/>\n<path d=\"M38 246H68L63 289H43Z\" fill=\"#fff\"/>\n<path d=\"M40 260H66L64 275H42Z\" fill=\"#e50914\"/>\n<path d=\"M35 240H71V247H35Z\" fill=\"#fff\"/>\n<path d=\"M54 240L60 218L72 214\" fill=\"none\" stroke=\"#fff\" stroke-width=\"4\"/>\n\n<!-- plant -->\n<g fill=\"#fff\">\n<path d=\"M346 318C330 290 306 270 282 270C300 290 318 312 340 326Z\"/>\n<path d=\"M348 318C330 270 332 232 346 210C360 240 360 282 354 318Z\"/>\n<path d=\"M354 320C362 282 374 258 394 248C392 280 378 308 360 326Z\"/>\n<path d=\"M324 320H374L366 373H332Z\"/>\n</g>\n<path d=\"M328 340H370\" fill=\"none\"/>\n\n<!-- armchair -->\n<path d=\"M96 186C96 156 160 156 162 186L168 286H104Z\" fill=\"#8F0E1C\"/>\n<path d=\"M98 256H252C272 256 272 306 252 306H112C96 306 94 280 98 256Z\" fill=\"#8F0E1C\"/>\n<path d=\"M116 306L108 373M238 306L246 373\" fill=\"none\" stroke-width=\"6\"/>\n\n<!-- back leg -->\n<path d=\"M168 240L254 240C266 240 270 250 268 262L282 348L260 352L238 272L168 274Z\" fill=\"#0a0a0b\"/>\n<path d=\"M260 351L282 347C292 358 308 360 308 372H262Z\" fill=\"#fff\"/>\n\n<!-- torso -->\n<path d=\"M146 134C160 122 190 122 204 136L208 192L204 250H142L140 184Z\" fill=\"#fff\"/>\n<path d=\"M146 134L162 129C166 160 186 160 188 129L204 136L208 192L204 250H142L140 184Z\" fill=\"#B3121F\"/>\n\n<!-- front leg -->\n<path d=\"M144 240H214C232 242 236 262 230 278L214 354L190 350L200 282H156C140 276 138 254 144 240Z\" fill=\"#0a0a0b\"/>\n<path d=\"M190 349L214 353C218 362 238 362 238 373H188Z\" fill=\"#fff\"/>\n\n<!-- neck and head -->\n<path d=\"M166 108V131C170 140 182 140 186 131V108Z\" fill=\"#fff\"/>\n<circle cx=\"139\" cy=\"68\" r=\"15\" fill=\"#0a0a0b\"/>\n<path d=\"M150 90C148 60 204 56 204 90C206 114 192 122 178 122C160 122 152 108 150 90Z\" fill=\"#fff\"/>\n<path d=\"M149 102C136 62 164 52 182 54C204 56 214 74 208 90C194 90 182 80 178 70C172 84 162 90 160 92L160 108Z\" fill=\"#0a0a0b\"/>\n<circle cx=\"157\" cy=\"98\" r=\"6\" fill=\"#fff\"/>\n<path d=\"M181 94v3M196 94v3M190 96l3 9h-4\" fill=\"none\"/>\n<path d=\"M179 111Q187 117 194 110\" fill=\"none\"/>\n\n<!-- arm with remote -->\n<path d=\"M194 136C208 140 218 162 228 176C244 174 262 166 278 158L288 176C268 190 244 202 224 202C208 196 194 172 188 156Z\" fill=\"#fff\"/>\n<g transform=\"rotate(-28 292 158)\">\n<rect x=\"284\" y=\"134\" width=\"17\" height=\"44\" rx=\"6\" fill=\"#0a0a0b\"/>\n<circle cx=\"292.5\" cy=\"143\" r=\"3.5\" fill=\"#e50914\" stroke=\"none\"/>\n<path d=\"M289 153h7M289 160h7\" stroke=\"#fff\" fill=\"none\"/>\n</g>\n<path d=\"M276 158C280 150 292 150 298 156C304 160 300 170 292 172C286 178 280 178 276 174Z\" fill=\"#fff\"/>\n\n<!-- popcorn -->\n<g fill=\"#fff\">\n<circle cx=\"140\" cy=\"190\" r=\"9\"/><circle cx=\"154\" cy=\"183\" r=\"11\"/><circle cx=\"170\" cy=\"186\" r=\"10\"/><circle cx=\"181\" cy=\"193\" r=\"8\"/>\n<path d=\"M130 195H190L180 248H140Z\"/>\n</g>\n<path d=\"M142 196H154L156 247H148ZM166 196H178L172 247H164Z\" fill=\"#e50914\"/>\n\n<!-- arm holding popcorn -->\n<path d=\"M148 136C132 140 124 164 118 196C114 214 118 228 130 232L172 234L174 214L140 210C142 196 148 180 156 166Z\" fill=\"#fff\"/>\n<path d=\"M170 214C180 208 190 214 188 222C190 230 180 238 171 234Z\" fill=\"#fff\"/>\n\n<!-- popped kernels -->\n<g fill=\"#fff\">\n<circle cx=\"112\" cy=\"128\" r=\"6\"/><circle cx=\"96\" cy=\"104\" r=\"4.5\"/><circle cx=\"118\" cy=\"92\" r=\"3.5\"/>\n</g>\n</g>\n</svg>\n", "movies": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 390 400\" preserveAspectRatio=\"xMidYMax meet\">\n<rect width=\"390\" height=\"400\" fill=\"#e50914\"/>\n<g stroke=\"#0a0a0b\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n<!-- projector beam -->\n<path d=\"M88 72L390 10V190Z\" fill=\"#fff\" fill-opacity=\".18\" stroke=\"none\"/>\n<!-- film reels and projector -->\n<g fill=\"#fff\">\n<circle cx=\"40\" cy=\"40\" r=\"26\"/><circle cx=\"92\" cy=\"34\" r=\"20\"/>\n<rect x=\"24\" y=\"60\" width=\"66\" height=\"38\" rx=\"8\"/>\n<path d=\"M90 70L106 64V92L90 86Z\"/>\n</g>\n<g fill=\"#8F0E1C\">\n<circle cx=\"40\" cy=\"28\" r=\"6\"/><circle cx=\"29\" cy=\"47\" r=\"6\"/><circle cx=\"51\" cy=\"47\" r=\"6\"/>\n<circle cx=\"92\" cy=\"25\" r=\"4.5\"/><circle cx=\"84\" cy=\"39\" r=\"4.5\"/><circle cx=\"100\" cy=\"39\" r=\"4.5\"/>\n</g>\n<!-- clapperboard -->\n<g transform=\"rotate(10 318 112)\">\n<rect x=\"280\" y=\"102\" width=\"76\" height=\"52\" rx=\"4\" fill=\"#fff\"/>\n<rect x=\"280\" y=\"84\" width=\"76\" height=\"16\" fill=\"#0a0a0b\"/>\n<path d=\"M290 100L302 84M314 100L326 84M338 100L350 84\" stroke=\"#fff\" stroke-width=\"6\" fill=\"none\"/>\n<path d=\"M292 120H344M292 136H324\" fill=\"none\"/>\n</g>\n<!-- back row seats -->\n<g fill=\"#8F0E1C\">\n<path d=\"M6 250Q6 222 44 222T82 250V330H6Z\"/>\n<path d=\"M308 250Q308 222 346 222T384 250V330H308Z\"/>\n</g>\n<!-- main seat -->\n<path d=\"M112 196Q112 160 195 160T278 196V330H112Z\" fill=\"#8F0E1C\"/>\n<!-- torso -->\n<path d=\"M156 190C170 176 220 176 234 190L244 306H146Z\" fill=\"#fff\"/>\n<path d=\"M180 182L195 208L210 182\" fill=\"none\"/>\n<!-- neck and head -->\n<path d=\"M183 156V182C188 190 202 190 207 182V156Z\" fill=\"#fff\"/>\n<path d=\"M164 130C160 92 230 92 226 130C228 160 214 172 195 172S162 160 164 130Z\" fill=\"#fff\"/>\n<path d=\"M162 138C148 96 180 80 204 86C232 86 240 112 228 138C222 122 222 112 214 106C200 118 178 116 170 112Z\" fill=\"#0a0a0b\"/>\n<!-- 3D glasses -->\n<path d=\"M168 128H222V142H201L198 136H192L189 142H168Z\" fill=\"#0a0a0b\"/>\n<path d=\"M173 131H187V138H173Z\" fill=\"#e50914\" stroke=\"none\"/>\n<path d=\"M203 131H217V138H203Z\" fill=\"#fff\" stroke=\"none\"/>\n<path d=\"M185 154Q195 164 206 154Z\" fill=\"#0a0a0b\"/>\n<!-- popcorn -->\n<g fill=\"#fff\">\n<circle cx=\"177\" cy=\"240\" r=\"10\"/><circle cx=\"193\" cy=\"233\" r=\"12\"/><circle cx=\"211\" cy=\"239\" r=\"11\"/>\n<path d=\"M164 244H226L214 306H176Z\"/>\n</g>\n<path d=\"M177 245H190L191 305H184ZM201 245H214L206 305H199Z\" fill=\"#e50914\"/>\n<!-- arms -->\n<path d=\"M158 192C136 206 128 246 134 272C140 286 160 284 180 278L174 256L156 260C156 240 162 224 172 214Z\" fill=\"#fff\"/>\n<path d=\"M174 256C186 250 194 260 190 268C192 278 182 282 176 278Z\" fill=\"#fff\"/>\n<path d=\"M232 192C256 204 270 224 262 244C254 250 236 222 222 204Z\" fill=\"#fff\"/>\n<path d=\"M262 244C262 226 252 200 236 176L220 186C230 204 236 226 242 244Z\" fill=\"#fff\"/>\n<circle cx=\"221\" cy=\"172\" r=\"11\" fill=\"#fff\"/>\n<circle cx=\"214\" cy=\"160\" r=\"7\" fill=\"#fff\"/>\n<!-- arm rests -->\n<g fill=\"#B3121F\">\n<rect x=\"96\" y=\"286\" width=\"40\" height=\"66\" rx=\"14\"/>\n<rect x=\"254\" y=\"286\" width=\"40\" height=\"66\" rx=\"14\"/>\n</g>\n<!-- front row -->\n<g fill=\"#8F0E1C\">\n<path d=\"M-12 374V338Q-12 308 46 308T104 338V374Z\"/>\n<path d=\"M104 374V338Q104 308 195 308T286 338V374Z\"/>\n<path d=\"M286 374V338Q286 308 344 308T402 338V374Z\"/>\n</g>\n<path d=\"M0 374H390\" fill=\"none\"/>\n</g>\n</svg>\n", "shows": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 390 400\" preserveAspectRatio=\"xMidYMax meet\">\n<rect width=\"390\" height=\"400\" fill=\"#e50914\"/>\n<g stroke=\"#0a0a0b\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n<!-- episode cards -->\n<g fill=\"#fff\">\n<rect x=\"78\" y=\"30\" width=\"68\" height=\"48\" rx=\"8\"/>\n<rect x=\"160\" y=\"18\" width=\"78\" height=\"56\" rx=\"8\"/>\n<rect x=\"252\" y=\"30\" width=\"68\" height=\"48\" rx=\"8\"/>\n</g>\n<g fill=\"#e50914\">\n<path d=\"M104 44L124 54L104 64Z\"/><path d=\"M188 34L214 46L188 58Z\"/><path d=\"M278 44L298 54L278 64Z\"/>\n</g>\n<!-- floor lamp -->\n<path d=\"M36 140V370M20 372H52\" fill=\"none\" stroke-width=\"5\"/>\n<path d=\"M12 142L22 100H50L60 142Z\" fill=\"#fff\"/>\n<!-- sofa back -->\n<path d=\"M62 232C62 196 92 184 120 184H276C304 184 334 196 334 232V300H62Z\" fill=\"#8F0E1C\"/>\n<!-- person left -->\n<path d=\"M122 190C136 178 170 178 184 190L190 284H116Z\" fill=\"#fff\"/>\n<path d=\"M142 162V184C148 192 158 192 164 184V162Z\" fill=\"#fff\"/>\n<path d=\"M122 138C118 100 188 100 186 138C188 166 172 176 154 176S120 166 122 138Z\" fill=\"#fff\"/>\n<path d=\"M120 142C104 100 140 88 162 92C190 94 198 120 188 142C180 130 178 120 174 116C160 126 138 124 130 120Z\" fill=\"#0a0a0b\"/>\n<path d=\"M143 140v4M165 140v4M146 158Q154 165 164 158\" fill=\"none\"/>\n<!-- person right -->\n<path d=\"M214 196C228 184 262 184 276 196L282 284H206Z\" fill=\"#0a0a0b\"/>\n<path d=\"M234 168V190C240 198 250 198 256 190V168Z\" fill=\"#fff\"/>\n<path d=\"M208 150C200 96 290 96 282 150L288 196H264L268 150L222 150L226 196H202Z\" fill=\"#0a0a0b\"/>\n<path d=\"M216 144C214 112 276 112 274 144C276 170 262 182 245 182S214 170 216 144Z\" fill=\"#fff\"/>\n<path d=\"M214 142C216 112 240 106 254 110C270 112 278 126 276 142C256 140 244 132 238 122C232 134 224 140 214 142Z\" fill=\"#0a0a0b\"/>\n<path d=\"M233 147v4M257 147v4\" fill=\"none\"/>\n<ellipse cx=\"245\" cy=\"166\" rx=\"7\" ry=\"6\" fill=\"#0a0a0b\"/>\n<!-- blanket -->\n<path d=\"M96 262C130 244 170 266 198 252C232 238 276 256 302 252L312 330C270 344 236 322 198 336C160 350 120 326 86 338Z\" fill=\"#fff\"/>\n<path d=\"M122 258L114 332M170 260L164 340M222 249L226 330M272 253L280 334M92 298C130 288 160 310 198 296S270 298 308 290\" fill=\"none\" stroke=\"#e50914\" stroke-width=\"4\"/>\n<!-- hands -->\n<path d=\"M128 254C128 240 152 240 154 254C152 264 132 266 128 254Z\" fill=\"#fff\"/>\n<path d=\"M240 250C242 236 264 236 266 250C264 260 244 262 240 250Z\" fill=\"#fff\"/>\n<!-- bowl -->\n<g fill=\"#fff\"><circle cx=\"184\" cy=\"238\" r=\"9\"/><circle cx=\"198\" cy=\"232\" r=\"11\"/><circle cx=\"213\" cy=\"239\" r=\"9\"/></g>\n<path d=\"M166 242H230C228 264 214 272 198 272S168 264 166 242Z\" fill=\"#B3121F\"/>\n<!-- sofa arms and base -->\n<g fill=\"#B3121F\">\n<rect x=\"56\" y=\"246\" width=\"40\" height=\"108\" rx=\"18\"/>\n<rect x=\"300\" y=\"246\" width=\"40\" height=\"108\" rx=\"18\"/>\n<path d=\"M96 334H300V354H96Z\"/>\n</g>\n<path d=\"M74 354V372M322 354V372\" fill=\"none\" stroke-width=\"7\"/>\n<!-- cat -->\n<path d=\"M352 373C346 348 352 334 362 330L360 312L370 320H378L388 312L386 332C392 346 390 362 388 373Z\" fill=\"#fff\"/>\n<path d=\"M368 332v2M380 332v2M372 340h4\" fill=\"none\"/>\n<path d=\"M0 374H390\" fill=\"none\"/>\n</g>\n</svg>\n", "animation": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 390 400\" preserveAspectRatio=\"xMidYMax meet\">\n<rect width=\"390\" height=\"400\" fill=\"#e50914\"/>\n<g stroke=\"#0a0a0b\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n<!-- stars -->\n<g fill=\"#fff\">\n<path d=\"M96 40l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z\"/>\n<path d=\"M210 24l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z\"/>\n<path d=\"M44 130l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z\"/>\n<circle cx=\"160\" cy=\"70\" r=\"4\"/><circle cx=\"366\" cy=\"166\" r=\"5\"/><circle cx=\"30\" cy=\"54\" r=\"5\"/>\n</g>\n<!-- rocket -->\n<g transform=\"rotate(40 312 80)\">\n<path d=\"M298 112Q312 150 326 112Z\" fill=\"#0a0a0b\"/>\n<path d=\"M296 90L278 116L298 110ZM328 90L346 116L326 110Z\" fill=\"#8F0E1C\"/>\n<path d=\"M312 34C338 56 336 92 326 112H298C288 92 286 56 312 34Z\" fill=\"#fff\"/>\n<circle cx=\"312\" cy=\"72\" r=\"11\" fill=\"#e50914\"/>\n</g>\n<!-- friendly blob character -->\n<path d=\"M274 250C270 196 292 168 320 168S370 196 366 250C368 262 358 258 350 252C342 262 332 262 320 252C308 262 298 262 290 252C282 258 272 262 274 250Z\" fill=\"#fff\"/>\n<circle cx=\"306\" cy=\"208\" r=\"6\" fill=\"#0a0a0b\"/><circle cx=\"334\" cy=\"208\" r=\"6\" fill=\"#0a0a0b\"/>\n<path d=\"M308 226Q320 240 332 226Z\" fill=\"#0a0a0b\"/>\n<!-- beanbag -->\n<path d=\"M44 374C24 332 56 270 92 236C112 218 146 238 150 270C176 300 236 290 260 322C284 348 270 374 244 374Z\" fill=\"#8F0E1C\"/>\n<!-- torso -->\n<path d=\"M112 206C132 196 162 206 170 224L190 312L130 330L100 250Z\" fill=\"#fff\"/>\n<!-- legs -->\n<path d=\"M136 296L186 282L232 232C244 224 264 236 260 254L220 316C212 326 190 330 150 334C130 334 126 306 136 296Z\" fill=\"#0a0a0b\"/>\n<path d=\"M232 234L280 330L256 344L214 270Z\" fill=\"#0a0a0b\"/>\n<path d=\"M256 343L280 330C292 340 306 344 304 356L262 362Z\" fill=\"#fff\"/>\n<!-- neck and head -->\n<path d=\"M120 182L122 210C130 218 142 214 146 204L142 180Z\" fill=\"#fff\"/>\n<path d=\"M98 160C92 122 160 114 162 154C166 182 152 196 134 196S102 188 98 160Z\" fill=\"#fff\"/>\n<path d=\"M98 172C76 132 106 108 134 110C158 108 174 130 164 152C146 150 132 140 126 132C120 148 110 154 106 156L110 172Z\" fill=\"#0a0a0b\"/>\n<!-- headphones -->\n<path d=\"M106 158C92 100 160 94 160 148\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\"/>\n<rect x=\"100\" y=\"148\" width=\"18\" height=\"30\" rx=\"9\" fill=\"#fff\"/>\n<path d=\"M134 160v4M153 157v4M137 177Q146 184 155 174\" fill=\"none\"/>\n<!-- arms and tablet -->\n<path d=\"M124 214C108 226 110 254 126 272C138 280 168 268 190 252L178 234L144 250C136 238 138 228 146 222Z\" fill=\"#fff\"/>\n<g transform=\"rotate(-18 208 232)\">\n<rect x=\"176\" y=\"208\" width=\"66\" height=\"48\" rx=\"6\" fill=\"#0a0a0b\"/>\n<rect x=\"182\" y=\"214\" width=\"54\" height=\"36\" fill=\"#fff\" stroke=\"none\"/>\n<path d=\"M202 222L220 232L202 242Z\" fill=\"#e50914\" stroke=\"none\"/>\n</g>\n<path d=\"M178 236C190 232 198 240 194 248C196 258 184 260 178 256Z\" fill=\"#fff\"/>\n<path d=\"M0 374H390\" fill=\"none\"/>\n</g>\n</svg>\n"};
  var SLIDES = [
    ['illustration', 'Movies & TV Shows', '4K HDR', 'About the app', 'Not sure what to watch tonight? Cinebox brings movies, TV shows and animation together, so your next favorite is easy to find :)'],
    ['movies', 'Movies', '4K HDR', 'Your own cinema', 'Grab the popcorn and dim the lights. Find a movie for tonight and save the rest to My List.'],
    ['shows', 'TV Shows', 'Continue Watching', 'One more episode', 'Get cozy and follow your favorite series. Pick up right where you left off.'],
    ['animation', 'Animation', 'Top Picks', 'Fun for every mood', 'Jump into colorful worlds, from space adventures to friendly ghosts. Press play and enjoy.']
  ];

  var CSS = [
    ':host{all:initial}',
    '.wrap{position:fixed;inset:0;z-index:2147483647;display:flex;justify-content:center;align-items:center;background:#f3f4f6;font-family:Poppins,system-ui,sans-serif;color:#141416}',
    '.app{width:100%;height:100%;max-width:430px;max-height:900px;display:flex;flex-direction:column;background:#e50914;overflow:hidden;touch-action:pan-y}',
    '@media(min-width:600px){.app{height:92%;border-radius:32px;box-shadow:0 24px 80px rgba(20,20,22,.18)}}',
    '.bar{display:flex;justify-content:space-between;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 16px 8px;background:#fff}',
    'button{font-family:inherit;cursor:pointer;border:0}',
    'button:focus-visible{outline:3px solid #8F0E1C;outline-offset:3px}',
    '.back,.skip{height:44px;min-width:44px;border-radius:22px;background:#e50914;color:#fff;font-size:22px;line-height:1}',
    '.skip{font-size:14px;font-weight:600;padding:0 18px}',
    '.art{flex:1 1 0;min-height:0}',
    '.art svg{display:block;width:100%;height:100%}',
    '.card{flex:0 0 auto;max-height:64%;overflow:auto;background:#fff;border-radius:36px 36px 0 0;padding:24px 28px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -10px 28px rgba(20,20,22,.10)}',
    'h1{margin:0;font-size:26px;line-height:34px;font-weight:700}',
    '.tag{display:inline-block;margin-top:10px;background:#e50914;color:#fff;border-radius:12px;padding:6px 16px;font-size:13px;font-weight:600}',
    'h2{margin:18px 0 0;font-size:17px;font-weight:600}',
    'p{margin:6px 0 0;font-size:14px;line-height:22px;min-height:66px;color:#4b5563}',
    '.dots{display:flex;justify-content:center;gap:8px;margin:14px 0}',
    '.dot{width:8px;height:8px;border-radius:4px;background:#e5e7eb}',
    '.dot.on{width:24px;background:#e50914}',
    '.next{width:100%;height:54px;border-radius:12px;background:#e50914;color:#fff;font-size:17px;font-weight:600}'
  ].join('');

  function start() {
    var font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap';
    document.head.appendChild(font);

    var host = document.createElement('div');
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="wrap" role="dialog" aria-modal="true" aria-label="Welcome to Cinebox"><div class="app">' +
      '<div class="bar"><button type="button" class="back" aria-label="Back">&#8249;</button><button type="button" class="skip">Skip</button></div>' +
      '<div class="art" aria-hidden="true"></div>' +
      '<div class="card"><h1></h1><span class="tag"></span><h2></h2><p aria-live="polite"></p><div class="dots" aria-hidden="true"></div><button type="button" class="next"></button></div>' +
      '</div></div>';

    function $(s) { return root.querySelector(s); }
    var i = 0;
    var oldOverflow = document.body.style.overflow;
    var oldGutter = document.documentElement.style.scrollbarGutter;

    function show(n) {
      i = Math.max(0, Math.min(SLIDES.length - 1, n));
      var s = SLIDES[i];
      $('.art').innerHTML = ART[s[0]];
      $('h1').textContent = s[1];
      $('.tag').textContent = s[2];
      $('h2').textContent = s[3];
      $('p').textContent = s[4];
      $('.back').style.visibility = i ? 'visible' : 'hidden';
      $('.next').textContent = i === SLIDES.length - 1 ? 'Start Watching' : 'Next';
      $('.dots').innerHTML = SLIDES.map(function (_, k) { return '<span class="dot' + (k === i ? ' on' : '') + '"></span>'; }).join('');
    }
    function done() {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = oldOverflow;
      document.documentElement.style.scrollbarGutter = oldGutter;
      host.remove();
    }
    function onKey(e) {
      if (e.key === 'Escape') done();
      else if (e.key === 'ArrowRight') show(i + 1);
      else if (e.key === 'ArrowLeft') show(i - 1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    }

    $('.next').onclick = function () { if (i === SLIDES.length - 1) done(); else show(i + 1); };
    $('.back').onclick = function () { show(i - 1); };
    $('.skip').onclick = done;

    var x = null, y = null;
    $('.app').addEventListener('touchstart', function (e) { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    $('.app').addEventListener('touchend', function (e) {
      if (x === null) return;
      var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1));
      x = null;
    });
    document.addEventListener('keydown', onKey, true);

    document.body.style.overflow = 'hidden';
    document.documentElement.style.scrollbarGutter = 'auto';
    document.body.appendChild(host);
    show(0);
    $('.next').focus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
