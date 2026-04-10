const STORAGE_KEY = 'agent-intro-beta-users';
const form = document.getElementById('beta-form');
const listNode = document.getElementById('beta-list');
const countNode = document.getElementById('beta-count');
const exportNode = document.getElementById('beta-export');
const exportButton = document.getElementById('export-beta');
const clearButton = document.getElementById('clear-beta');

function loadUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function calculateFitScore(user) {
  let score = 0;
  if (user.role === 'Founder') score += 35;
  if (user.partner === 'Yes') score += 25;
  if (user.network.includes('20-100') || user.network.includes('100-500') || user.network.includes('500')) score += 15;
  if (user.need.length > 40) score += 15;
  if (user.supply.length > 40) score += 10;
  return Math.min(100, score);
}

function renderUsers() {
  const users = loadUsers();
  countNode.textContent = `${users.length} users saved`;

  if (!users.length) {
    listNode.innerHTML = 'No signups yet.';
    return;
  }

  listNode.innerHTML = users
    .map((user) => {
      const fit = calculateFitScore(user);
      return `
        <article class="saved-entry">
          <div class="saved-top-row">
            <div>
              <strong>${user.name}</strong>
              <div class="muted">${user.role} at ${user.company}</div>
            </div>
            <div class="decision-chip ${fit >= 75 ? 'approved' : ''}">Fit score ${fit}</div>
          </div>
          <p><strong>Needs:</strong> ${user.need}</p>
          <p><strong>Accepts:</strong> ${user.supply}</p>
          <p class="muted">Network: ${user.network} · Design partner: ${user.partner}</p>
        </article>
      `;
    })
    .join('');
}

function toCSV(users) {
  const rows = [
    ['name', 'email', 'company', 'role', 'need', 'supply', 'network', 'partner', 'createdAt'],
    ...users.map((u) => [u.name, u.email, u.company, u.role, u.need, u.supply, u.network, u.partner, u.createdAt])
  ];

  return rows
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
    .join('\n');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const users = loadUsers();

  users.push({
    name: document.getElementById('betaName').value,
    email: document.getElementById('betaEmail').value,
    company: document.getElementById('betaCompany').value,
    role: document.getElementById('betaRole').value,
    need: document.getElementById('betaNeed').value,
    supply: document.getElementById('betaSupply').value,
    network: document.getElementById('betaNetwork').value,
    partner: document.getElementById('betaPartner').value,
    createdAt: new Date().toISOString()
  });

  saveUsers(users);
  form.reset();
  exportNode.textContent = '';
  renderUsers();
});

exportButton.addEventListener('click', () => {
  exportNode.textContent = toCSV(loadUsers());
});

clearButton.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  exportNode.textContent = '';
  renderUsers();
});

renderUsers();
