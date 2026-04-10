const receiverProfiles = [
  {
    id: 'pm-saas',
    name: 'Maya — VP Product at a B2B SaaS company',
    summary: 'Open to design-partner asks when the sender is specific, relevant, and comes with real trust context.',
    roles: ['product', 'founder'],
    industries: ['saas', 'devtools'],
    wants: ['design partner', 'onboarding', 'activation', 'churn', 'workflow'],
    rejects: ['recruiting agency', 'generic lead gen', 'crypto pitch', 'mass outbound'],
    maxIntrosPerWeek: 4,
    trustThreshold: 50
  },
  {
    id: 'eng-fintech',
    name: 'Karan — Engineering leader in fintech',
    summary: 'High standards for relevance. Strong preference for technical context and warm trust paths.',
    roles: ['engineering', 'founder'],
    industries: ['fintech', 'saas'],
    wants: ['developer productivity', 'infrastructure', 'compliance', 'security'],
    rejects: ['marketing agency', 'mass outbound', 'low-context pitch'],
    maxIntrosPerWeek: 2,
    trustThreshold: 60
  },
  {
    id: 'sales-ecommerce',
    name: 'Elena — GTM leader in e-commerce',
    summary: 'Interested in buyer-intent and revenue workflow products, but rejects broad spray-and-pray outreach.',
    roles: ['sales', 'founder'],
    industries: ['ecommerce', 'saas'],
    wants: ['revenue operations', 'buyer intent', 'sales workflow'],
    rejects: ['resume requests', 'job seekers', 'random demo ask'],
    maxIntrosPerWeek: 3,
    trustThreshold: 45
  }
];

const receiverSelect = document.getElementById('receiverProfile');
const receiverDetails = document.getElementById('receiver-details');
const decisionBanner = document.getElementById('decision-badge');
const decisionSummary = document.getElementById('decision-summary');
const totalScore = document.getElementById('total-score');
const statusText = document.getElementById('status-text');
const scoreBreakdown = document.getElementById('score-breakdown');
const reasonsBlock = document.getElementById('reasons');
const nextStepBlock = document.getElementById('next-step');
const form = document.getElementById('request-form');

function normalize(text) {
  return text.toLowerCase();
}

function countMatches(source, targets) {
  const normalized = normalize(source);
  return targets.filter((target) => normalized.includes(target)).length;
}

function renderReceiverOptions() {
  receiverProfiles.forEach((profile) => {
    const option = document.createElement('option');
    option.value = profile.id;
    option.textContent = profile.name;
    receiverSelect.appendChild(option);
  });

  renderReceiverDetails(receiverProfiles[0]);
}

function renderReceiverDetails(profile) {
  receiverDetails.innerHTML = `
    <div class="metric-row"><span>Profile</span><strong>${profile.name}</strong></div>
    <div class="metric-row"><span>Summary</span><strong>${profile.summary}</strong></div>
    <div class="metric-row"><span>Accepts</span><strong>${profile.roles.join(', ')}</strong></div>
    <div class="metric-row"><span>Industries</span><strong>${profile.industries.join(', ')}</strong></div>
    <div class="metric-row"><span>Prefers</span><strong>${profile.wants.join(', ')}</strong></div>
    <div class="metric-row"><span>Rejects</span><strong>${profile.rejects.join(', ')}</strong></div>
    <div class="metric-row"><span>Weekly cap</span><strong>${profile.maxIntrosPerWeek} surfaced intros</strong></div>
    <div class="metric-row"><span>Trust threshold</span><strong>${profile.trustThreshold} / 100</strong></div>
  `;
}

function evaluateRequest(input, profile) {
  const combinedText = `${input.relevance} ${input.ask}`;
  const breakdown = [];
  const reasons = [];
  let score = 0;

  const roleScore = profile.roles.includes(input.targetRole) ? 20 : -15;
  score += roleScore;
  breakdown.push({
    label: 'Role fit',
    detail: profile.roles.includes(input.targetRole) ? 'Target role matches the receiver profile.' : 'Role sits outside the receiver’s preferred lane.',
    score: roleScore
  });
  reasons.push(profile.roles.includes(input.targetRole) ? 'Target role is a match.' : 'Target role is not a strong match.');

  const industryScore = profile.industries.includes(input.industry) ? 15 : -10;
  score += industryScore;
  breakdown.push({
    label: 'Industry fit',
    detail: profile.industries.includes(input.industry) ? 'Industry aligns with current focus.' : 'Industry is adjacent but not core.',
    score: industryScore
  });
  reasons.push(profile.industries.includes(input.industry) ? 'Industry aligns with the receiver.' : 'Industry mismatch lowers confidence.');

  const wantsMatches = countMatches(combinedText, profile.wants);
  const relevanceScore = wantsMatches > 0 ? Math.min(21, wantsMatches * 7) : -12;
  score += relevanceScore;
  breakdown.push({
    label: 'Problem relevance',
    detail: wantsMatches > 0 ? `Matched ${wantsMatches} receiver preference signal(s).` : 'The request feels generic for this receiver.',
    score: relevanceScore
  });
  reasons.push(wantsMatches > 0 ? `The request maps to ${wantsMatches} stated interest area(s).` : 'The request lacks receiver-specific relevance.');

  const askLength = input.ask.trim().length;
  let askScore = -4;
  let askDetail = 'Ask is somewhat broad.';
  if (askLength >= 40 && askLength <= 180) {
    askScore = 12;
    askDetail = 'Ask is specific and easy to evaluate.';
  } else if (askLength < 25) {
    askScore = -10;
    askDetail = 'Ask is too vague.';
  }
  score += askScore;
  breakdown.push({ label: 'Ask quality', detail: askDetail, score: askScore });
  reasons.push(askDetail);

  const trustStrength = Math.min(30, Math.round(input.trustContext.trim().length / 4));
  score += trustStrength;
  breakdown.push({
    label: 'Trust context',
    detail: trustStrength >= profile.trustThreshold / 2 ? 'Trust context is strong enough to matter.' : 'Trust context exists but is still weak.',
    score: trustStrength
  });
  reasons.push(trustStrength >= profile.trustThreshold / 2 ? 'Trust context is reasonably strong.' : 'Trust context needs to be stronger.');

  const rejectMatches = countMatches(combinedText, profile.rejects);
  const rejectScore = rejectMatches > 0 ? rejectMatches * -25 : 0;
  score += rejectScore;
  breakdown.push({
    label: 'Policy conflicts',
    detail: rejectMatches > 0 ? 'The request hits one or more explicit rejection patterns.' : 'No direct policy conflicts found.',
    score: rejectScore
  });
  reasons.push(rejectMatches > 0 ? 'The request contains policy-conflict patterns.' : 'The request avoids direct rejection triggers.');

  const spamWords = ['scale outreach', 'blast', 'all product managers', 'quick demo', 'buy now', 'mass'];
  const spamHits = countMatches(combinedText, spamWords);
  const spamScore = spamHits > 0 ? spamHits * -12 : 6;
  score += spamScore;
  breakdown.push({
    label: 'Anti-spam check',
    detail: spamHits > 0 ? 'Spam-like phrasing triggered penalties.' : 'The language feels focused rather than broadcast-y.',
    score: spamScore
  });
  reasons.push(spamHits > 0 ? 'Spam-like language lowered the score.' : 'No spam-like language detected.');

  const urgencyScore = input.urgency === 'high' ? -6 : 4;
  score += urgencyScore;
  breakdown.push({
    label: 'Urgency handling',
    detail: input.urgency === 'high' ? 'High urgency without deeper context creates pressure.' : 'Normal urgency keeps the request credible.',
    score: urgencyScore
  });
  reasons.push(input.urgency === 'high' ? 'High urgency reduced trust.' : 'Normal urgency is appropriate.');

  let decision = 'Needs human review';
  let summary = 'This request is plausible, but not clean enough to auto-surface without a human in the loop.';
  let nextStep = 'Queue for operator review and ask the sender agent to tighten the relevance statement.';

  if (score >= 60 && trustStrength >= profile.trustThreshold / 2 && rejectMatches === 0) {
    decision = 'Approved';
    summary = 'The request is specific, relevant, and trusted enough to reach the receiver for double opt-in.';
    nextStep = 'Surface the intro summary to the receiver and ask whether they want to accept the connection.';
  } else if (score < 35 || rejectMatches > 0) {
    decision = 'Rejected';
    summary = 'The request is too weak, too broad, or directly conflicts with receiver policy.';
    nextStep = 'Reject the request and tell the sender agent to choose a better-fit receiver or rewrite the ask.';
  }

  return {
    score: Math.min(100, Math.max(0, Math.round(score))),
    decision,
    summary,
    nextStep,
    breakdown,
    reasons
  };
}

function renderBreakdown(items) {
  scoreBreakdown.innerHTML = items
    .map((item) => `
      <div class="breakdown-item">
        <div class="breakdown-copy">
          <strong>${item.label}</strong>
          <span>${item.detail}</span>
        </div>
        <div class="breakdown-score">${item.score > 0 ? '+' : ''}${item.score}</div>
      </div>
    `)
    .join('');
}

let lastInput = null;
let lastProfile = null;
let lastDecisionResult = null;

function formatIntroSummary(input, profile, result) {
  const reasons = result.reasons && result.reasons.length
    ? result.reasons.slice(0, 4).map((r) => `- ${r}`).join('\n')
    : '';

  const header = `Intro request (receiver-aware, double opt-in)\n` +
    `Sender: ${input.senderName} (${input.company})\n` +
    `Target: ${input.targetRole} · ${input.industry}\n` +
    `Ask: ${input.ask.trim()}\n` +
    `Trust context: ${input.trustContext.trim()}\n`;

  const receiver = `\nReceiver: ${profile.name}\nDecision: ${result.decision} (${result.score} / 100)\n` +
    `Receiver summary: ${result.summary}\n`;

  const policyHints = `\nNext step: ${result.nextStep}\n`;

  const breakdown = result.breakdown && result.breakdown.length
    ? `\nScore breakdown:\n${result.breakdown
        .map((b) => `- ${b.label}: ${b.score > 0 ? '+' : ''}${b.score}`)
        .join('\n')}`
    : '';

  const reasonsBlockText = reasons ? `\nWhy the agent decided:\n${reasons}` : '';

  return `${header}${receiver}${policyHints}${breakdown}${reasonsBlockText}`.trim();
}

function renderDecision(result) {
  decisionBanner.className = 'decision-banner neutral';
  if (result.decision === 'Approved') decisionBanner.className = 'decision-banner approved';
  if (result.decision === 'Needs human review') decisionBanner.className = 'decision-banner review';
  if (result.decision === 'Rejected') decisionBanner.className = 'decision-banner rejected';

  decisionBanner.textContent = result.decision;
  decisionSummary.textContent = result.summary;
  totalScore.textContent = `${result.score} / 100`;
  statusText.textContent = result.decision;
  renderBreakdown(result.breakdown);

  reasonsBlock.innerHTML = `<ul class="plain-list compact-list">${result.reasons.map((reason) => `<li>${reason}</li>`).join('')}</ul>`;
  nextStepBlock.textContent = result.nextStep;

  lastDecisionResult = result;
  if (lastInput && lastProfile) {
    // keep a cached summary for copy
    lastDecisionResult._formattedSummary = formatIntroSummary(lastInput, lastProfile, result);
  }
}

receiverSelect.addEventListener('change', () => {
  const profile = receiverProfiles.find((item) => item.id === receiverSelect.value);
  renderReceiverDetails(profile);
});
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const profile = receiverProfiles.find((item) => item.id === receiverSelect.value);
  const input = {
    senderName: document.getElementById('senderName').value,
    company: document.getElementById('company').value,
    targetRole: document.getElementById('targetRole').value,
    industry: document.getElementById('industry').value,
    relevance: document.getElementById('relevance').value,
    ask: document.getElementById('ask').value,
    trustContext: document.getElementById('trustContext').value,
    urgency: document.getElementById('urgency').value
  };

  lastInput = input;
  lastProfile = profile;
  const result = evaluateRequest(input, profile);
  renderDecision(result);
});

const copyButton = document.getElementById('copy-summary');
const resetButton = document.getElementById('reset-request');

copyButton.addEventListener('click', async () => {
  if (!lastInput || !lastProfile || !lastDecisionResult || !lastDecisionResult._formattedSummary) return;
  const text = lastDecisionResult._formattedSummary;

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      throw new Error('clipboard not available');
    }
  } catch (e) {
    // Fallback: hidden textarea
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  nextStepBlock.textContent = 'Copied intro summary. Paste it into your receiver review thread.';
  nextStepBlock.className = 'next-step-box';
});

resetButton.addEventListener('click', () => {
  form.reset();

  // Reset receiver details & decision pane
  renderReceiverDetails(receiverProfiles[0]);
  receiverSelect.value = receiverProfiles[0].id;

  decisionBanner.className = 'decision-banner neutral';
  decisionBanner.textContent = 'Awaiting review';
  decisionSummary.textContent = 'Run qualification to see the professional-context summary.';
  totalScore.textContent = '—';
  statusText.textContent = '—';

  scoreBreakdown.innerHTML = '';
  reasonsBlock.innerHTML = 'No decision yet.';
  nextStepBlock.textContent = 'The next action will appear here.';
  nextStepBlock.className = 'next-step-box muted';

  lastInput = null;
  lastProfile = null;
  lastDecisionResult = null;
});

renderReceiverOptions();
