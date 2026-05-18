export function initNav(onTabChange: (tab: string) => void): void {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const tabs = nav.querySelectorAll<HTMLButtonElement>('.nav-tab');
  const panels = document.querySelectorAll<HTMLElement>('.tab-panel');

  function activate(tab: HTMLButtonElement) {
    tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
    const target = tab.dataset.tab;
    if (!target) return;
    panels.forEach(p => p.classList.toggle('active', p.id === 'tab-' + target));
    onTabChange(target);
  }

  tabs.forEach(tab => tab.addEventListener('click', () => activate(tab)));
}