document.getElementById('year').textContent = new Date().getFullYear();

const list = document.getElementById('project-list');

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  kids.forEach(k => node.append(k));
  return node;
}

function renderProject(p) {
  const title = el('h3', {}, p.title);
  if (p.featured) title.append(el('span', { className: 'flag' }, 'Featured'));
  const links = el('div', { className: 'links' });
  if (p.github) links.append(el('a', { href: p.github, target: '_blank', rel: 'noopener' }, 'Source code'));
  if (p.live) links.append(el('a', { href: p.live, target: '_blank', rel: 'noopener' }, 'Live site'));
  return el('li', {}, title, el('p', {}, p.description),
    el('div', { className: 'tech' }, (p.tech || []).join(', ')), links);
}

async function loadProjects() {
  try {
    const res = await fetch('/api/projects');
    if (!res.ok) throw new Error();
    const projects = await res.json();
    list.replaceChildren(...(projects.length
      ? projects.map(renderProject)
      : [el('li', { className: 'status' }, 'No projects yet. Add one with POST /api/projects.')]));
  } catch {
    list.replaceChildren(el('li', { className: 'status' }, 'Projects could not be loaded. Check the database connection and reload.'));
  }
}

document.getElementById('contact-form').addEventListener('submit', async e => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  status.textContent = 'Sending…';
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
    });
    if (!res.ok) throw new Error((await res.json()).error);
    e.target.reset();
    status.textContent = 'Message sent. Thank you.';
  } catch (err) {
    status.textContent = 'Message not sent: ' + err.message;
  }
});

loadProjects();
