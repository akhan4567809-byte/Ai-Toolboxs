/* Tool definitions + reusable tool UI. Prompts live on the server (functions/api/generate.js). */
const TONES = ['Friendly', 'Professional', 'Witty', 'Inspiring', 'Casual', 'Persuasive'];
const PLATFORMS = ['Instagram', 'TikTok', 'Facebook', 'LinkedIn', 'X (Twitter)', 'YouTube'];
const sel = (id, label, options) => ({ id, label, type: 'select', options });

const TOOLS = [
  { id: 'caption', name: 'Caption Generator', desc: 'Scroll-stopping captions for any social post.',
    icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    fields: [{ id: 'topic', label: 'What is your post about?', type: 'textarea', required: true, placeholder: 'e.g. Sunrise hike with friends at Margalla Hills' },
             sel('platform', 'Platform', PLATFORMS), sel('tone', 'Tone', TONES)] },
  { id: 'bio', name: 'Bio Generator', desc: 'Short profile bios for people and brands.',
    icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    fields: [{ id: 'name', label: 'Name or brand', type: 'text', required: true, placeholder: 'e.g. Sara Khan' },
             { id: 'profession', label: 'What you do', type: 'text', required: true, placeholder: 'e.g. Freelance graphic designer' },
             sel('platform', 'Platform', PLATFORMS), sel('tone', 'Tone', TONES),
             { id: 'details', label: 'Extra details (optional)', type: 'textarea', full: true, placeholder: 'Achievements, interests, location, call to action' }] },
  { id: 'hashtag', name: 'Hashtag Generator', desc: 'Relevant hashtags that mix popular and niche tags.',
    icon: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    fields: [{ id: 'topic', label: 'Post topic or caption', type: 'textarea', required: true, placeholder: 'Paste your caption or describe the post' },
             sel('platform', 'Platform', PLATFORMS), sel('count', 'How many', ['10', '15', '20', '30'])] },
  { id: 'email', name: 'Email Writer', desc: 'Complete emails with subject line and sign-off.',
    icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    fields: [{ id: 'purpose', label: 'What is the email for?', type: 'textarea', required: true, placeholder: 'e.g. Ask a client for feedback on the website draft' },
             { id: 'recipient', label: 'Recipient', type: 'text', placeholder: 'e.g. Mr. Ahmed, client' },
             sel('tone', 'Tone', TONES), sel('length', 'Length', ['Short', 'Medium', 'Long'])] },
  { id: 'text', name: 'Text Generator', desc: 'Paragraphs, outlines, intros and short stories.',
    icon: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
    fields: [{ id: 'prompt', label: 'What should it write?', type: 'textarea', required: true, placeholder: 'e.g. Why small shops should accept digital payments' },
             sel('type', 'Format', ['Paragraph', 'Blog intro', 'Outline', 'Short story', 'Social post']),
             sel('tone', 'Tone', TONES), sel('length', 'Length', ['Short', 'Medium', 'Long'])] },
  { id: 'product', name: 'Product Description Generator', desc: 'Clear, persuasive copy for your store listings.',
    icon: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    fields: [{ id: 'name', label: 'Product name', type: 'text', required: true, placeholder: 'e.g. Handmade leather wallet' },
             { id: 'features', label: 'Key features', type: 'textarea', required: true, placeholder: 'Material, size, colours, warranty, price' },
             { id: 'audience', label: 'Target customer', type: 'text', placeholder: 'e.g. Students and young professionals' },
             sel('tone', 'Tone', TONES)] },
];

const $ = (s, r = document) => r.querySelector(s);
const icon = t => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t.icon}</svg>`;

function renderCards(el) {
  el.innerHTML = TOOLS.map(t => `<a class="card" href="tools.html#${t.id}"><span class="ico">${icon(t)}</span><h3>${t.name}</h3><p>${t.desc}</p></a>`).join('');
}

function fieldHtml(f) {
  const id = `f-${f.id}`, req = f.required ? ' required' : '';
  const full = f.full || f.type === 'textarea' ? ' full' : '';
  let ctl;
  if (f.type === 'select') ctl = `<select id="${id}" name="${f.id}">${f.options.map(o => `<option>${o}</option>`).join('')}</select>`;
  else if (f.type === 'textarea') ctl = `<textarea id="${id}" name="${f.id}" maxlength="1500" placeholder="${f.placeholder || ''}"${req}></textarea>`;
  else ctl = `<input id="${id}" name="${f.id}" type="text" maxlength="300" placeholder="${f.placeholder || ''}"${req}>`;
  return `<div class="fld${full}"><label for="${id}">${f.label}${f.required ? ' *' : ''}</label>${ctl}</div>`;
}

async function generate(toolId, input) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const res = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool: toolId, input }), signal: ctrl.signal });
    let data = null;
    try { data = await res.json(); } catch { /* non-JSON response */ }
    if (!res.ok || !data?.output) {
      throw new Error(data?.error || (res.status === 404 ? 'The AI backend was not found. Deploy to Cloudflare Pages or run it locally with Wrangler.' : `Request failed (${res.status}). Please try again.`));
    }
    return data.output;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('The request timed out. Please try again.');
    if (e instanceof TypeError) throw new Error('Network error. Check your connection and try again.');
    throw e;
  } finally { clearTimeout(timer); }
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.className = 'sr'; ta.setAttribute('readonly', '');
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* ignored */ }
    ta.remove(); return ok;
  }
}

function mountTool(tool, root) {
  root.innerHTML = `
    <header class="tp-head"><span class="ico">${icon(tool)}</span><div><h1>${tool.name}</h1><p>${tool.desc}</p></div></header>
    <form class="tform" novalidate>${tool.fields.map(fieldHtml).join('')}
      <div class="actions"><button class="btn" type="submit"><span class="spin" hidden></span><span class="lbl">Generate</span></button>
      <button class="btn ghost" type="button" data-clear>Clear</button></div></form>
    <div class="msg" role="alert" hidden></div>
    <section class="out-card"><div class="out-bar"><h2>Result</h2><button class="btn ghost sm" type="button" data-copy disabled>Copy</button></div>
    <div class="out" aria-live="polite"></div></section>`;
  const form = $('form', root), msg = $('.msg', root), out = $('.out', root);
  const genBtn = $('[type=submit]', form), copyBtn = $('[data-copy]', root);
  let result = '';
  const empty = () => { out.innerHTML = '<span class="empty">Your result will appear here.</span>'; };
  const setError = t => { msg.textContent = t; msg.hidden = !t; };
  const setLoading = on => { genBtn.disabled = on; $('.spin', genBtn).hidden = !on; $('.lbl', genBtn).textContent = on ? 'Generating…' : 'Generate'; };
  empty();

  form.addEventListener('submit', async e => {
    e.preventDefault(); setError('');
    const input = {};
    for (const f of tool.fields) input[f.id] = form.elements[f.id].value.trim();
    const missing = tool.fields.find(f => f.required && !input[f.id]);
    if (missing) { setError(`${missing.label} is required.`); form.elements[missing.id].focus(); return; }
    setLoading(true); copyBtn.disabled = true;
    try {
      result = await generate(tool.id, input);
      out.textContent = result; copyBtn.disabled = false;
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  });

  $('[data-clear]', root).addEventListener('click', () => {
    form.reset(); result = ''; setError(''); empty(); copyBtn.disabled = true; copyBtn.textContent = 'Copy';
  });

  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(result);
    copyBtn.textContent = ok ? 'Copied' : 'Copy failed';
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1800);
  });
}

function initDashboard() {
  const side = $('#tool-list'), panel = $('#tool-panel');
  side.innerHTML = '<h2>Tools</h2>' + TOOLS.map(t => `<a href="#${t.id}" data-id="${t.id}">${icon(t)}<span>${t.name}</span></a>`).join('');
  const show = () => {
    const tool = TOOLS.find(t => t.id === location.hash.slice(1)) || TOOLS[0];
    side.querySelectorAll('a').forEach(a => a.setAttribute('aria-current', String(a.dataset.id === tool.id)));
    mountTool(tool, panel);
    panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = '';
  };
  addEventListener('hashchange', show); show();
}
