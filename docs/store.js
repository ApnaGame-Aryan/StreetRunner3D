/* store.js — Street Runner 3D: "Buy Keys" tab with Razorpay Checkout (no backend)
   Use: put this file next to index.html and add, just before </body>, AFTER the main game <script>:
        <script src="store.js"></script>
   Only the Key ID goes here (rzp_test_... / rzp_live_...). NEVER put the Key Secret in the app. */
(function () {
  const RZP_KEY = 'rzp_test_U7yYdrUhxtKfFb';   // <-- apni Razorpay Key ID yahan daalo

  // Prices (rs = rupees) yahan se badal sakte ho
  const KEY_PACKS = [
    { id: 'k3',  keys: 3,  rs: 29,  n: '3 Keys',  d: 'Starter Pack ke liye kaafi' },
    { id: 'k8',  keys: 8,  rs: 69,  n: '8 Keys',  d: 'Pro Pack ke liye kaafi' },
    { id: 'k20', keys: 20, rs: 149, n: '20 Keys', d: 'Best value' },
    { id: 'k50', keys: 50, rs: 299, n: '50 Keys', d: 'Mega bundle' }
  ];

  // 1) naya tab
  TABS.push(['iap', '🗝️', 'Buy Keys']);

  // 2) tab ka content
  const _renderPanel = renderPanel;
  renderPanel = function () {
    _renderPanel();
    if (panelW === 'shop' && shopTab === 'iap') {
      $('pbody').innerHTML =
        "<div class='sec2'>Buy Keys (real money)</div>" +
        KEY_PACKS.map(p =>
          "<div class='li'><span class='ti'>🗝️</span><div class='m'><b>" + p.n + "</b><small>" + p.d +
          "</small></div><button class='btn sm' data-a='iap:" + p.id + "'>₹" + p.rs + "</button></div>"
        ).join('');
      $('pfoot').innerHTML = '';
    }
  };

  // 3) button tap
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
    s.onerror = function () { toast('Internet connection check karo'); };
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
        webview_intent: !!window.AndroidAds,
        handler: function (r) { grant(p, r.razorpay_payment_id); },
        modal: { ondismiss: function () { toast('Payment cancelled'); } }
      });
      rz.on('payment.failed', function () { toast('Payment failed'); });
      rz.open();
    });
  }

  function grant(p, paymentId) {
    SAVE.st.rzp = SAVE.st.rzp || [];
    if (paymentId && SAVE.st.rzp.indexOf(paymentId) >= 0) return;   // same payment dobara na mile
    if (paymentId) SAVE.st.rzp.push(paymentId);
    SAVE.keys += p.keys;
    save();
    renderBank();
    renderPanel();
    sfx('power');
    toast('🗝️ +' + p.keys + ' keys added!');
  }
})();
