export function initNav(onTabChange: (tab: string) => void): void {
  const nav = document.getElementById('main-nav')!;
  const tabs = nav.querySelectorAll<HTMLButtonElement>('.nav-tab');
  const indicator = nav.querySelector<HTMLElement>('.nav-indicator')!;
  const panels = document.querySelectorAll<HTMLElement>('.tab-panel');

  function activate(tab: HTMLButtonElement) {
    tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
    const target = tab.dataset.tab!;
    panels.forEach(p => p.classList.toggle('active', p.id === 'tab-' + target));
    positionIndicator(tab);
    onTabChange(target);
  }

  function positionIndicator(tab: HTMLButtonElement) {
    const rect = tab.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    indicator.style.left = (rect.left - navRect.left) + 'px';
    indicator.style.width = rect.width + 'px';
  }

  tabs.forEach(tab => tab.addEventListener('click', () => activate(tab)));
  const activeTab = nav.querySelector<HTMLButtonElement>('.nav-tab.active')!;
  positionIndicator(activeTab);
  window.addEventListener('resize', () => {
    const current = nav.querySelector<HTMLButtonElement>('.nav-tab.active')!;
    positionIndicator(current);
  });
}
