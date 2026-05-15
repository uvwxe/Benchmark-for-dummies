export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info', duration = 3000): void {
  const container = document.getElementById('toast-container')!;
  const el = document.createElement('div');
  el.className = 'toast toast-' + type;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = 'all 0.3s';
    setTimeout(() => el.remove(), 300);
  }, duration);
}
