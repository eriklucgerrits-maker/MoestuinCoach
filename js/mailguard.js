/* mailguard.js - versie 2.10.0: geen registratie met een bedrijfsmailadres.
   Regel (zoals jij hem noemde): een e-mailadres dat "@enzazaden." bevat is niet toegestaan om een account aan te maken. Bestaande accounts en inloggen blijven ongemoeid.
   Twee lagen, zodat het niet afhangt van hoe jouw inlogscherm is opgebouwd:
   1) AANVRAAG: elke aanvraag die een account aanmaakt of het e-mailadres wijzigt (Appwrite: POST /account, POST /account/tokens/..., PATCH /account/email) wordt onderschept vóór hij de server bereikt.
      De app krijgt een foutmelding terug (HTTP 400) met de tekst hieronder, zoals de server dat ook zou doen.
   2) FORMULIER: een registratieformulier (e-mail + wachtwoord, met een tweede wachtwoordveld, een naamveld of een knop als Registreren/Account maken) toont de melding meteen onder het veld en verstuurt niets.
   LET OP: dit draait in de browser en is dus een drempel, geen slot: iemand die de app omzeilt (rechtstreeks de Appwrite-API) komt er wel door. Echt afdwingen kan alleen op de server:
   zie docs/block-company-email (een Appwrite Function die zulke accounts meteen verwijdert).
   Normalisatie: kleine letters, Unicode NFKC (dus ook voluit geschreven tekens), onzichtbare tekens en spaties weg. */
(function () {
  if (!window.MV) return;
  const t = (k, p) => (MV.i18n ? MV.i18n.t(k, p) : k);
  const G = (MV.mailguard = { version: '2.10.0', needle: '@enzazaden.', blocked: 0, checked: 0 });
  const norm = (s) => { let x = String(s == null ? '' : s); try { x = x.normalize('NFKC'); } catch (e) { /* oud toestel */ } return x.replace(/[\u0000-\u0020\u007F-\u009F\u200B-\u200F\u2028-\u202F\u2060\uFEFF]/g, '').toLowerCase(); };
  G.isBlocked = (email) => { G.checked++; return norm(email).indexOf(G.needle) >= 0; };
  G.message = () => t('mg.blocked');

  // ------------------------------------------------------------------ laag 1: de aanvraag onderscheppen (fetch)
  const ACCOUNT = /\/account(?:\/tokens\/(?:magic-url|email))?\/?$/i, EMAIL_CHANGE = /\/account\/email\/?$/i;
  const pathOf = (u) => { try { return new URL(u, location.href).pathname; } catch (e) { return String(u || '').split('?')[0]; } };
  const emailOf = (body) => {
    try {
      if (body == null) return '';
      if (typeof body === 'string') { try { const j = JSON.parse(body); return (j && j.email) || ''; } catch (e) { return new URLSearchParams(body).get('email') || ''; } }
      if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) return body.get('email') || '';
      if (typeof FormData !== 'undefined' && body instanceof FormData) return String(body.get('email') || '');
      if (typeof body === 'object' && body.email) return body.email;
    } catch (e) { /* ignore */ }
    return '';
  };
  G.guards = (url, method) => { const m = String(method || 'GET').toUpperCase(); const p = pathOf(url); return (m === 'POST' && ACCOUNT.test(p)) || (m === 'PATCH' && EMAIL_CHANGE.test(p)) || (m === 'PUT' && EMAIL_CHANGE.test(p)); };
  const blockedResponse = () => new Response(JSON.stringify({ message: G.message(), code: 400, type: 'general_argument_invalid', version: 'mailguard' }), { status: 400, statusText: 'Bad Request', headers: { 'Content-Type': 'application/json' } });
  const realFetch = window.fetch;
  if (typeof realFetch === 'function' && !realFetch.__mg) {
    const wrapped = function (input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url) || String(input || ''); const method = (init && init.method) || (input && input.method) || 'GET';
        if (G.guards(url, method)) {
          let body = init && init.body;
          if (body == null && input && typeof input.clone === 'function' && typeof input.text === 'function') {   // Request-object: de inhoud lezen op een kopie
            return input.clone().text().then((txt) => { if (G.isBlocked(emailOf(txt))) { G.blocked++; return blockedResponse(); } return realFetch.call(window, input, init); });
          }
          if (G.isBlocked(emailOf(body))) { G.blocked++; return Promise.resolve(blockedResponse()); }
        }
      } catch (e) { /* bij twijfel de aanvraag gewoon doorlaten; de server-regel blijft de zekere laag */ }
      return realFetch.apply(window, arguments);
    };
    wrapped.__mg = true; window.fetch = wrapped;
  }

  // ------------------------------------------------------------------ laag 2: het registratieformulier
  const NAME_SEL = 'input[name=name],input[name=username],input[name=naam],input[autocomplete=name],input[autocomplete=nickname]';
  const EMAIL_SEL = 'input[type=email],input[name=email],input[autocomplete=email],input[inputmode=email]';
  const REG_WORDS = /regist|aanmeld|account\s*(maken|aanmaken)|maak\s+(een\s+)?account|sign\s*-?\s*up|create\s+(an\s+)?account|konto\s*(erstellen|anlegen)|cuenta|cr[eé]er\s+un\s+compte|inscri/i;
  G.isRegisterForm = (f) => {
    if (!f || f.tagName !== 'FORM') return false; const em = f.querySelector(EMAIL_SEL); const pw = f.querySelectorAll('input[type=password]'); if (!em || !pw.length) return false;
    const btn = f.querySelector('button[type=submit],button:not([type]),input[type=submit]'); const label = String((btn && (btn.textContent || btn.value)) || '').toLowerCase();
    return pw.length >= 2 || !!f.querySelector(NAME_SEL) || REG_WORDS.test(label);
  };
  const MSG = 'mg-msg';
  const show = (f, on) => {
    const em = f.querySelector(EMAIL_SEL); if (!em) return; let m = f.querySelector('.' + MSG);
    if (!on) { if (m) m.remove(); em.removeAttribute('aria-invalid'); return; }
    if (!m) { m = document.createElement('small'); m.className = MSG; m.setAttribute('role', 'alert'); em.insertAdjacentElement('afterend', m); }
    m.textContent = G.message(); em.setAttribute('aria-invalid', 'true');
  };
  document.addEventListener('submit', (e) => {
    const f = e.target; if (!G.isRegisterForm(f)) return; const em = f.querySelector(EMAIL_SEL);
    if (em && G.isBlocked(em.value)) { e.preventDefault(); e.stopImmediatePropagation(); G.blocked++; show(f, true); try { em.focus(); } catch (x) { /* ignore */ } }
  }, true);
  const live = (e) => { const el = e.target; if (!el || !el.matches || !el.matches(EMAIL_SEL)) return; const f = el.form || el.closest('form'); if (!G.isRegisterForm(f)) return; show(f, G.isBlocked(el.value)); };
  document.addEventListener('input', live, true); document.addEventListener('change', live, true);
})();
