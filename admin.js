const STATUS_NAMES = ['New', 'Contacted', 'In Discussion', 'Won', 'Lost'];
const loginPage = 'admin-login.html';
const leadsBody = document.getElementById('leads-body');
const emptyState = document.getElementById('empty-state');
const pageState = document.getElementById('page-state');
const dialog = document.getElementById('lead-dialog');
const backdrop = document.getElementById('dialog-backdrop');
let leads = [];
let selectedLead = null;

const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
const getStatus = lead => STATUS_NAMES.includes(lead.status) ? lead.status : 'New';
const getDate = lead => lead.created_at || lead.inserted_at || lead.date;
const formatDate = value => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value)) : 'Unknown';
const setPageState = (message, type = 'error') => { pageState.textContent = message; pageState.className = `state-panel ${type}`; pageState.hidden = false; };

function renderStats() {
  document.getElementById('stat-total').textContent = leads.length;
  STATUS_NAMES.forEach(status => {
    const id = `stat-${status.toLowerCase().replace(' ', '-')}`;
    const element = document.getElementById(id);
    if (element) element.textContent = leads.filter(lead => getStatus(lead) === status).length;
  });
}

function renderLeads() {
  leadsBody.innerHTML = leads.map(lead => `<tr data-lead-id="${escapeHtml(lead.id)}" tabindex="0">
    <td><strong>${escapeHtml(lead.name)}</strong></td><td>${escapeHtml(lead.email)}</td><td>${escapeHtml(lead.phone || 'Not provided')}</td>
    <td>${escapeHtml(lead.service)}</td><td><span class="status status-${getStatus(lead).toLowerCase().replaceAll(' ', '-')}">${escapeHtml(getStatus(lead))}</span></td>
    <td>${formatDate(getDate(lead))}</td><td><i class="fas fa-chevron-right row-arrow"></i></td></tr>`).join('');
  emptyState.hidden = leads.length !== 0;
  leadsBody.querySelectorAll('tr').forEach(row => {
    row.addEventListener('click', () => openLead(row.dataset.leadId));
    row.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLead(row.dataset.leadId); } });
  });
}

function openLead(id) {
  selectedLead = leads.find(lead => String(lead.id) === String(id));
  if (!selectedLead) return;
  document.getElementById('dialog-name').textContent = selectedLead.name || 'Unnamed lead';
  const email = document.getElementById('dialog-email'); email.textContent = selectedLead.email || 'Not provided'; email.href = selectedLead.email ? `mailto:${encodeURIComponent(selectedLead.email)}` : '#';
  const phone = document.getElementById('dialog-phone'); phone.textContent = selectedLead.phone || 'Not provided'; phone.href = selectedLead.phone ? `tel:${encodeURIComponent(selectedLead.phone)}` : '#';
  document.getElementById('dialog-service').textContent = selectedLead.service || 'Not specified';
  document.getElementById('dialog-date').textContent = formatDate(getDate(selectedLead));
  document.getElementById('dialog-message').textContent = selectedLead.message || 'No message provided.';
  document.getElementById('dialog-status').value = getStatus(selectedLead);
  document.getElementById('save-feedback').textContent = '';
  backdrop.hidden = false;
  dialog.showModal();
}

function closeLead() { dialog.close(); backdrop.hidden = true; selectedLead = null; }

async function loadLeads() {
  pageState.hidden = true;
  leadsBody.innerHTML = '<tr><td class="table-loading" colspan="7"><i class="fas fa-spinner fa-spin"></i> Loading leads...</td></tr>';
  emptyState.hidden = true;
  const { data, error } = await supabaseClient.from('contact_messages').select('*').order('created_at', { ascending: false });
  if (error) { console.error('Lead fetch error:', error); setPageState('Could not load leads. Check your connection and try again.'); leadsBody.innerHTML = ''; return; }
  leads = data || [];
  renderStats(); renderLeads();
}

async function requireAuth() {
  const { data: { user }, error } = await supabaseClient.auth.getUser();
  if (error || !user) { window.location.replace(loginPage); return false; }
  return true;
}

document.getElementById('save-status').addEventListener('click', async () => {
  if (!selectedLead) return;
  const status = document.getElementById('dialog-status').value;
  const saveButton = document.getElementById('save-status');
  const feedback = document.getElementById('save-feedback');
  saveButton.disabled = true; feedback.textContent = 'Saving...';
  const { error } = await supabaseClient.from('contact_messages').update({ status }).eq('id', selectedLead.id);
  saveButton.disabled = false;
  if (error) { console.error('Status update error:', error); feedback.textContent = 'Could not save status.'; return; }
  selectedLead.status = status; leads = leads.map(lead => lead.id === selectedLead.id ? { ...lead, status } : lead);
  renderStats(); renderLeads(); feedback.textContent = 'Status saved.';
});

document.getElementById('logout-button').addEventListener('click', async () => { await supabaseClient.auth.signOut(); window.location.replace(loginPage); });
document.getElementById('refresh-button').addEventListener('click', loadLeads);
document.getElementById('close-dialog').addEventListener('click', closeLead);
backdrop.addEventListener('click', closeLead);
dialog.addEventListener('cancel', () => { backdrop.hidden = true; selectedLead = null; });

(async () => { if (await requireAuth()) await loadLeads(); })();
