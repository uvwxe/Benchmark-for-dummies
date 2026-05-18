import type { BenchmarkRun } from '@core/types';
import { tierLabel, tierColor } from '@core/types';
import { getRuns, clearRuns } from '@core/persistence';

export async function renderHistoryTab(container: HTMLElement): Promise<void> {
  container.innerHTML = '';
  const hero = document.createElement('div'); hero.className = 'hero';
  const title = document.createElement('h1'); title.className = 'hero-title animate-in';
  title.textContent = 'History';
  hero.appendChild(title);
  const sub = document.createElement('p'); sub.className = 'hero-sub animate-in';
  sub.style.animationDelay = '0.1s';
  sub.textContent = 'Past benchmark results';
  hero.appendChild(sub);
  container.appendChild(hero);

  let runs: BenchmarkRun[];
  try { runs = await getRuns(); } catch {
    container.innerHTML += '<div class="empty-state"><p>Could not load history.</p></div>';
    return;
  }

  if (runs.length === 0) {
    container.innerHTML += '<div class="empty-state"><p>No benchmarks yet.</p></div>';
    return;
  }

  const list = document.createElement('div'); list.className = 'history-list';
  runs.slice().reverse().forEach((run, i) => {
    const card = document.createElement('div'); card.className = 'history-entry animate-in';
    card.style.animationDelay = (0.05 * i) + 's';
    if (!run.composite || !run.hardware) {
      card.innerHTML = '<span style="color:var(--red)">Corrupted entry</span>';
      list.appendChild(card);
      return;
    }
    const date = new Date(run.date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    const left = document.createElement('div'); left.className = 'history-entry-left';
    left.innerHTML = '<span class="history-date">' + date + '</span><span class="history-preset">' + run.preset + '</span>';

    const center = document.createElement('div'); center.className = 'history-center';
    center.innerHTML = '<div class="history-score">' + run.composite.totalScore + '</div><div class="history-tier" style="color:' + tierColor(run.composite.tier) + '">' + tierLabel(run.composite.tier) + '</div>';

    const right = document.createElement('div'); right.className = 'history-right';
    right.innerHTML = '<div class="history-gpu">' + run.hardware.gpu + '</div><span class="history-cpu">' + run.hardware.cpu + '</span>';

    card.appendChild(left);
    card.appendChild(center);
    card.appendChild(right);
    list.appendChild(card);
  });
  container.appendChild(list);

  const footer = document.createElement('div');
  footer.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-top:var(--space-6)';
  const count = document.createElement('span'); count.style.cssText = 'font-size:13px;color:var(--text-secondary)';
  count.textContent = runs.length + ' run' + (runs.length !== 1 ? 's' : '');
  footer.appendChild(count);
  const clearBtn = document.createElement('button'); clearBtn.className = 'btn btn-sm btn-danger';
  clearBtn.textContent = 'Clear All';
  clearBtn.addEventListener('click', async () => { try { await clearRuns(); } catch { /* */ } renderHistoryTab(container); });
  footer.appendChild(clearBtn);
  container.appendChild(footer);
}