/* store.js — Street Runner 3D: Key and coin packs inside the existing "Packs" tab (Razorpay, no backend)
   Use: put this file next to index.html and add, just before </body>, AFTER the main game <script>:
        <script src="store.js"></script>
   Only the Key ID goes here (rzp_test_... / rzp_live_...). NEVER put the Key Secret in the app. */
(function () {
  const RZP_KEY = 'rzp_test_XXXXXXXXXXXXXX';   // <-- put your Razorpay Key ID here

  // ===== Edit names, quantity (qty) and price (rs = rupees) here =====
  // type: 'keys' or 'coins'   |   r = rarity badge: c Common, r Rare, e Epic, l Legendary
  const KEY_PACKS = [
    { id: 'k10',  type: 'keys',  qty: 10,     rs: 9,  n: '10 Keys',      ic: '🗝️', r: 'r', d: '' },
    { id: 'k50',  type: 'keys',  qty: 50,     rs: 44, n: '50 Keys',      ic: '🗝️', r: 'e', d: '' },
    { id: 'k100', type: 'keys',  qty: 100,    rs: 89, n: '100 Keys',     ic: '🗝️', r: 'l', d: '' },
    { id: 'c10',  type: 'coins', qty: 60000,  rs: 10, n: '60,000 Coins',  ic: '🪙', r: 'r', d: '' },
    { id: 'c50',  type: 'coins', qty: 300000, rs: 49, n: '300,000 Coins', ic: '🪙', r: 'e', d: '' },
    { id: 'c100', type: 'coins', qty: 600000, rs: 99, n: '600,000 Coins', ic: '🪙', r: 'l', d: '' }
  ];
  // =========================================================================

  // 1) Add the key and coin pack cards to the Packs tab grid
  const _renderPanel = renderPanel;
  renderPanel = function () {
    _renderPanel();
    if (panelW === 'shop' && shopTab === 'pck') {
      const grid = document.querySelector('#pbody .grid');
      if (!grid) return;
      grid.insertAdjacentHTML('beforeend', KEY_PACKS.map(function (p) {
        const c = RAR[p.r][1];
        return "<div class='card2' style='--rc:" + c + "'>" +
          "<span class='rar' style='background:" + c + "'>" + RAR[p.r][0] + "</span>" +
          "<div class='ico'>" + p.ic + "</div><b>" + p.n + "</b><small>" + p.d + "</small>" +
          "<div class='st'><button class='btn sm' data-a='iap:" + p.id + "'>₹" + p.rs + "</button></div></div>";
      }).join(''));
    }
  };

  // 2) Button tap
  const _act = act;
  act = function (a) {
    if (a.indexOf('iap:') === 0) { pay(a.slice(4)); return; }
    _act(a);
  };

  function loadRazorpay(cb) {
    if (window.Razorpay) return cb();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = cb;
    s.onerror = function () { toast('Check your internet connection'); };
    document.head.appendChild(s);
  }

  function pay(id) {
    const p = KEY_PACKS.find(x => x.id === id);
    if (!p) return;
    loadRazorpay(function () {
      const rz = new Razorpay({
        key: RZP_KEY,
        amount: p.rs * 100,            // paise
        currency: 'INR',
        name: 'Street Runner 3D',
        description: p.n,
        theme: { color: '#ffd23f' },
        webview_intent: !!window.AndroidAds,   // only inside the Android app
        handler: function (r) { grant(p, r.razorpay_payment_id); },
        modal: { ondismiss: function () { toast('Payment cancelled'); } }
      });
      rz.on('payment.failed', function () { toast('Payment failed'); });
      rz.open();
    });
  }

  function grant(p, paymentId) {
    SAVE.st.rzp = SAVE.st.rzp || [];
    if (paymentId && SAVE.st.rzp.indexOf(paymentId) >= 0) return;   // the same payment never grants twice
    if (paymentId) SAVE.st.rzp.push(paymentId);
    if (p.type === 'coins') SAVE.bank += p.qty; else SAVE.keys += p.qty;
    save();
    renderBank();
    renderPanel();
    sfx('power');
    toast((p.type === 'coins' ? '🪙 +' + p.qty.toLocaleString() + ' coins' : '🗝️ +' + p.qty + ' keys') + ' added!');
  }
})();
