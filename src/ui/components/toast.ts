export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info', duration = 3000): void {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast toast-' + type;
  el.textContent = message;
  el.style.animation = 'slideUp 0.35s var(--ease-spring) forwards';
  while (container.children.length >= 3) {
    const oldest = container.firstChild;
    if (oldest) oldest.remove();
  }
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s';
    setTimeout(() => el.remove(), 300);
  }, duration);
}