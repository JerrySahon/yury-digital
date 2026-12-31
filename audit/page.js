// Lead form on the audit page. window.sendLead comes from /lead.js and resolves to true or false.
const form = document.querySelector('#lead-form');
const contact = form.elements.contact;
const message = form.elements.message;
const submit = form.querySelector('[type="submit"]');
const failed = document.querySelector('#lead-failed');
const done = document.querySelector('#lead-done');
const telegram = document.querySelector('#lead-telegram');
const submitLabel = submit.textContent;
const TIMEOUT = 20000;
let sending = false;

form.hidden = false;

function check(field) {
  const bad = !field.value.trim();
  document.querySelector(`#${field.id}-error`).hidden = !bad;
  if (bad) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  return !bad;
}

// Anything but a clear "true" (no script, an error, silence) counts as not sent.
async function send(lead) {
  let timer;
  try {
    const silence = new Promise(resolve => { timer = setTimeout(resolve, TIMEOUT, false); });
    return await Promise.race([window.sendLead(lead), silence]) === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function updateTelegram() {
  const text = `Hi Yury, I’d like a free AI audit.\n\nWhat to automate: ${message.value.trim()}\n\nMy contact: ${contact.value.trim()}`;
  telegram.href = `https://t.me/jerry_sahon?text=${encodeURIComponent(text)}`;
}

[contact, message].forEach(field => field.addEventListener('input', () => {
  if (field.hasAttribute('aria-invalid')) check(field);
  updateTelegram();
}));

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  const bad = [contact, message].filter(field => !check(field));
  if (bad.length) { bad[0].focus(); return; }

  sending = true;
  failed.hidden = true;
  contact.readOnly = message.readOnly = true;
  submit.setAttribute('aria-disabled', 'true');
  submit.textContent = 'Sending…';
  const lead = { source: 'yury-digital', contact: contact.value.trim(), message: message.value.trim() };
  const ok = await send(lead);
  sending = false;
  contact.readOnly = message.readOnly = false;
  submit.removeAttribute('aria-disabled');
  submit.textContent = submitLabel;

  if (ok) {
    document.querySelector('#lead-done-contact').textContent = lead.contact;
    form.hidden = true;
    done.hidden = false;
    done.focus();
  } else {
    updateTelegram();
    failed.hidden = false;
    failed.focus();
  }
});

document.querySelector('#lead-edit').addEventListener('click', () => {
  done.hidden = true;
  form.hidden = false;
  contact.focus();
});
