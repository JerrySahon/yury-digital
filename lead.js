/* One intake for every form on yury.digital. Load it before the page's own script: <script src="/lead.js"></script>

   const ok = await sendLead({ source: 'yury-digital', contact: 'name@mail.com', message: 'text', ...extra });

   true:  the mail service confirmed that it accepted the lead.
   false: it did not. The lead stays in this browser and is tried again on a later visit, so show the person another way to write.
   It never throws. `source` opens the subject line: 'varpetner' or 'yury-digital'.

   The service is Web3Forms. A key is public by design: it can only send mail to the mailbox it was created for.
   To change a mailbox, create a key for it at https://web3forms.com and put it here. A source without its own key uses `default`.
   While the key is empty nothing is sent: sendLead keeps the lead and answers false. */
(() => {
  const KEYS = {
    default: '679f3385-bb6a-4d10-b303-18356cc29138',  // the mailbox named in varpetner/ru/katalog/#usloviya
    // 'yury-digital': '',  // another mailbox for the home page
  };
  const API = 'https://api.web3forms.com/submit', BOX = 'leadBox', KEEP = 10, WAIT = 12e3, SETTLE = 60e3;

  const read = () => { try { const x = JSON.parse(localStorage.getItem(BOX)); return Array.isArray(x) ? x : []; } catch { return []; } };
  const write = x => { try { localStorage.setItem(BOX, JSON.stringify(x.slice(-KEEP))); } catch {} };
  const id = l => [l.source, l.contact, l.message, l.order].join('|');
  const drop = l => write(read().filter(x => id(x.lead) !== id(l)));
  const keep = l => write([...read().filter(x => id(x.lead) !== id(l)), { at: Date.now(), lead: l }]);

  async function post(lead) {
    const key = Object.hasOwn(KEYS, lead.source) && KEYS[lead.source] || KEYS.default;
    if (!key) return false;
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT);
    const topic = [lead.order, lead.message].filter(Boolean).join(': ').replace(/\s+/g, ' ').slice(0, 70);
    const email = lead.email || (/^\S+@\S+\.\S+$/.test(lead.contact) ? lead.contact : undefined);   // becomes Reply-To
    const body = Object.fromEntries(Object.entries({ ...lead, email }).filter(([, v]) => v !== '' && v != null));
    // the service gives these names a meaning of its own, so a caller cannot set them
    for (const k of ['redirect', 'replyto', 'ccemail', 'webhook', 'botcheck', 'attachment']) delete body[k];
    try {
      const r = await fetch(API, {
        method: 'POST', signal: stop.signal, keepalive: true,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...body, access_key: key, from_name: lead.source, subject: `[${lead.source}] ${topic}` }),
      });
      return r.ok && (await r.json()).success === true;
    } catch { return false; } finally { clearTimeout(timer); }
  }

  async function deliver(lead) {
    keep(lead);             // saved first: closing the tab halfway does not lose it
    const ok = await post(lead);
    if (ok) drop(lead);
    return ok;
  }

  window.sendLead = async (lead = {}) => {
    try {
      const l = { ...lead, source: String(lead.source || 'yury-digital'), contact: String(lead.contact || '').trim(), message: String(lead.message || '').trim() };
      if (!l.contact && !l.message) return false;
      l.time ||= new Date().toISOString();
      return await deliver(l);
    } catch { return false; }
  };

  // Leads left from earlier visits. A fresh one may still be on its way from the previous page, so it waits a minute.
  const again = async () => { for (const x of read()) if (Date.now() - x.at > SETTLE) await deliver(x.lead); };
  addEventListener('load', () => (navigator.locks ? navigator.locks.request(BOX, { ifAvailable: true }, l => l && again()) : again()).catch(() => {}));
})();
