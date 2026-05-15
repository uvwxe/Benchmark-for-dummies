export function createSearchBar(placeholder: string, onSearch: (query: string) => void): HTMLElement {
  const wrap = document.createElement('div'); wrap.className = 'search-bar';

  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('width', '18'); icon.setAttribute('height', '18');
  icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor'); icon.setAttribute('stroke-width', '2');
  icon.classList.add('search-bar-icon');
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('cx', '11'); c.setAttribute('cy', '11'); c.setAttribute('r', '8');
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  l.setAttribute('x1', '21'); l.setAttribute('y1', '21'); l.setAttribute('x2', '16.65'); l.setAttribute('y2', '16.65');
  icon.appendChild(c); icon.appendChild(l);

  const input = document.createElement('input'); input.className = 'input'; input.type = 'text';
  input.placeholder = placeholder; input.setAttribute('aria-label', placeholder);

  const clear = document.createElement('button'); clear.className = 'search-bar-clear'; clear.textContent = '×';
  clear.setAttribute('aria-label', 'Clear search');

  wrap.appendChild(icon); wrap.appendChild(input); wrap.appendChild(clear);

  let timer: number;
  input.addEventListener('input', () => {
    const v = input.value;
    clear.classList.toggle('visible', v.length > 0);
    clearTimeout(timer);
    timer = window.setTimeout(() => onSearch(v), 300);
  });
  clear.addEventListener('click', () => { input.value = ''; clear.classList.remove('visible'); onSearch(''); input.focus(); });

  return wrap;
}
