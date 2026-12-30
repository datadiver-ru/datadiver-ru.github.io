const finder = document.querySelector('.finder');
const search = finder.querySelector('input');
const projects = Array.from(document.querySelectorAll('.register article'));
const ru = document.documentElement.lang === 'ru';
const normalize = text => text.toLowerCase().replaceAll('ё','е').trim();
function filterProjects() {
  const terms = normalize(search.value).split(/\s+/);
  let count = 0;
  for (const project of projects) {
    const text = normalize(project.id + ' ' + [...project.children].map(node => node.textContent).join(' '));
    project.hidden = !terms.every(word => text.includes(word));
    if (!project.hidden) count++;
  }
  finder.querySelector('output').textContent = count
    ? count + (ru ? ' из ' : ' of ') + projects.length
    : (ru ? 'Совпадений нет' : 'No matches');
}
finder.hidden = false;
search.value = new URLSearchParams(location.search).get('q') || '';
search.addEventListener('input',filterProjects);
filterProjects();
