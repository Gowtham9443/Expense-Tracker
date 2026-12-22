export function initTheme() {
  const icons = document.getElementById('theme-icons');
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.appendChild(icons.content.cloneNode(true));
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('theme', next);
    });
  });
}
