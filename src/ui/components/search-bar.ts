export function createSearchBar(placeholder: string, onSearch: (q: string) => void): { el: HTMLElement; destroy(): void } {
  const wrap = document.createElement('div');
  wrap.className = 'search-wrap';

  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('width', '14'); icon.setAttribute('height', '14');
  icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('fill', 'none');
  icon.setAttribute('stroke', 'currentColor'); icon.setAttribute('stroke-width', '2');
  icon.classList.add('search-icon');
  const circ = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circ.setAttribute('cx', '11'); circ.setAttribute('cy', '11'); circ.setAttribute('r', '8');
  const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  ln.setAttribute('x1', '21'); ln.setAttribute('y1', '21'); ln.setAttribute('x2', '16.65'); ln.setAttribute('y2', '16.65');
  icon.appendChild(circ); icon.appendChild(ln);

  const input = document.createElement('input');
  input.placeholder = placeholder;

  wrap.appendChild(icon);
  wrap.appendChild(input);

  let timer: number;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => onSearch(input.value), 250);
  });

  return { el: wrap, destroy: () => clearTimeout(timer) };
}