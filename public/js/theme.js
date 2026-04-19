function setTheme(theme) {
  document.body.classList.toggle('theme-dark', theme === 'dark');
  const text = theme === 'dark' ? '☀️ Modo Claro' : '🌙 Modo Escuro';
  const buttonText = document.getElementById('themeToggleText');
  if (buttonText) buttonText.textContent = text;
  document.cookie = `theme=${theme};path=/;max-age=31536000`;
}

function toggleTheme() {
  const active = document.body.classList.contains('theme-dark');
  setTheme(active ? 'light' : 'dark');
}

window.addEventListener('DOMContentLoaded', () => {
  const match = document.cookie.match(/theme=(dark|light)/);
  const theme = match ? match[1] : 'light';
  setTheme(theme);
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('d-none');
    });
  }
});
