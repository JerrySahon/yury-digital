const auditIntake = document.querySelector('#audit-intake');
const auditTitle = document.querySelector('#audit-request-title');
const auditCopy = document.querySelector('#audit-request-copy');
const workflowInput = document.querySelector('#audit-workflow');
const telegramLink = document.querySelector('#audit-telegram');
const freeAudit = 'Free AI audit';
const freeAuditCopy = auditCopy.textContent;
let requestTopic = freeAudit;
let requestExample = '';

function updateRequest() {
  const workflow = workflowInput.value.trim();
  const message = requestTopic === freeAudit
    ? 'Hi Yury, I’d like a free AI audit for one workflow.'
    : `Hi Yury, I’m interested in ${requestTopic}.`;
  const example = requestExample ? `\n\nExample I’m interested in: ${requestExample}` : '';
  const draft = message + example + '\n\nOur workflow: ' + workflow;
  telegramLink.href = `https://t.me/jerry_sahon?text=${encodeURIComponent(draft)}`;
}

auditIntake.hidden = false;
workflowInput.addEventListener('input', updateRequest);
document.querySelectorAll('[data-audit-topic]').forEach(link => {
  link.addEventListener('click', () => {
    requestTopic = link.dataset.auditTopic;
    requestExample = link.dataset.auditExample || '';
    auditTitle.textContent = requestTopic === freeAudit ? 'Request a free AI audit' : requestTopic;
    auditCopy.textContent = requestTopic === freeAudit
      ? freeAuditCopy
      : 'Tell me what you’re working on. We’ll discuss scope and next steps in Telegram.';
    updateRequest();
  });
});
updateRequest();
