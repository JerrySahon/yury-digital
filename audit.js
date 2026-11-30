const auditIntake = document.querySelector('#audit-intake');
const auditTitle = document.querySelector('#audit-request-title');
const auditCopy = document.querySelector('#audit-request-copy');
const workflowInput = document.querySelector('#audit-workflow');
const telegramLink = document.querySelector('#audit-telegram');
const freeAudit = 'Free AI audit';
const freeAuditCopy = auditCopy.textContent;
let requestTopic = freeAudit;

function updateRequest() {
  const workflow = workflowInput.value.trim();
  const message = requestTopic === freeAudit
    ? 'Hi Yury, I’d like a free AI audit for one workflow.'
    : `Hi Yury, I’m interested in ${requestTopic}.`;
  telegramLink.href = `https://t.me/jerry_sahon?text=${encodeURIComponent(message + '\n\nOur workflow: ' + workflow)}`;
}

auditIntake.hidden = false;
workflowInput.addEventListener('input', updateRequest);
document.querySelectorAll('[data-audit-topic]').forEach(link => {
  link.addEventListener('click', () => {
    requestTopic = link.dataset.auditTopic;
    auditTitle.textContent = requestTopic === freeAudit ? 'Request a free AI audit' : requestTopic;
    auditCopy.textContent = requestTopic === freeAudit
      ? freeAuditCopy
      : 'Tell me what you’re working on. We’ll discuss scope and next steps in Telegram.';
    updateRequest();
  });
});
updateRequest();
