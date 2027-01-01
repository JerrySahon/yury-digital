// Sends the audit request by email through /lead.js. The Telegram draft below the form stays as the spare way.
const sendButton = document.querySelector('#audit-send');
const contactInput = document.querySelector('#audit-contact');
const requestStatus = document.querySelector('#audit-status');
const workflowField = document.querySelector('#audit-workflow');
const sendLabel = sendButton.textContent;
let sending = false;

function say(text, bad) {
  requestStatus.hidden = !text;
  requestStatus.textContent = text;
  requestStatus.classList.toggle('bad', !!bad);
}

sendButton.addEventListener('click', async () => {
  if (sending) return;
  const contact = contactInput.value.trim(), workflow = workflowField.value.trim();
  const empty = !workflow ? workflowField : !contact ? contactInput : null;
  if (empty) {
    say(empty === workflowField ? 'Tell me about the workflow first.' : 'Add your email or Telegram so I can reply.', true);
    empty.focus();
    return;
  }
  sending = true;
  sendButton.disabled = true;
  sendButton.textContent = 'Sending…';
  say('');
  let ok = false;
  try {
    ok = await window.sendLead({ source: 'yury-digital', contact, message: document.querySelector('#audit-request-title').textContent + ': ' + workflow }) === true;
  } catch {}
  sending = false;
  sendButton.disabled = false;
  sendButton.textContent = sendLabel;
  if (ok) workflowField.value = '';
  workflowField.dispatchEvent(new Event('input'));
  say(ok ? 'Sent. I will reply to ' + contact + '.' : 'Not sent. Try again, or open the Telegram draft below: your text is already in it.', !ok);
});
