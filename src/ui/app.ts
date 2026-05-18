import type { HardwareInfo, CompositeResult, BenchmarkPreset } from '@core/types';
import { detectHardware } from '@core/hardware';
import { Orchestrator } from '@core/orchestrator';
import { saveRun, generateRunId } from '@core/persistence';
import { initNav } from '@ui/components/nav';
import { showToast } from '@ui/components/toast';
import { renderSystemTab } from '@ui/tabs/system-tab';
import { renderBenchmarkTab } from '@ui/tabs/benchmark-tab';
import { renderGamesTab } from '@ui/tabs/games-tab';
import { renderHistoryTab } from '@ui/tabs/history-tab';

class App {
  private hw: HardwareInfo | null = null;
  private composite: CompositeResult | null = null;
  private orchestrator = new Orchestrator();
  private currentPreset: BenchmarkPreset = 'standard';
  private benchControls: ReturnType<typeof renderBenchmarkTab> | null = null;

  async init(): Promise<void> {
    window.addEventListener('benchforge-refresh-hardware', () => this.refreshHardware());
    initNav((tab) => this.onTabChange(tab));

    const systemPanel = document.getElementById('tab-system');
    const benchPanel = document.getElementById('tab-benchmark');
    const gamesPanel = document.getElementById('tab-games');
    const historyPanel = document.getElementById('tab-history');
    if (!systemPanel || !benchPanel || !gamesPanel || !historyPanel) {
      showToast('App init failed', 'error');
      return;
    }

    this.hw = await this.loadHardware();
    renderSystemTab(systemPanel, this.hw);
    this.benchControls = renderBenchmarkTab(benchPanel, this.hw, {
      onStart: () => this.startBenchmark(),
      onStop: () => this.stopBenchmark(),
      onPresetChange: (p) => { this.currentPreset = p; },
    });
    renderGamesTab(gamesPanel, this.hw, this.composite);
    renderHistoryTab(historyPanel);
  }

  private async loadHardware(): Promise<HardwareInfo> {
    try { return await detectHardware(); } catch {
      showToast('Hardware detection failed', 'error');
      return {
        cpu: 'Unknown CPU', gpu: 'Unknown GPU', gpuTier: 2, gpuType: 'integrated',
        ram: 8, cores: navigator.hardwareConcurrency ?? 4,
        isMobile: /Mobi|Android|iPhone/i.test(navigator.userAgent),
        screenWidth: window.screen.width, screenHeight: window.screen.height,
      };
    }
  }

  private async refreshHardware(): Promise<void> {
    try {
      this.hw = await detectHardware();
      const p = document.getElementById('tab-system');
      if (p) renderSystemTab(p, this.hw);
    } catch { showToast('Hardware refresh failed', 'error'); }
  }

  private startBenchmark(): void {
    if (!this.hw) { showToast('Hardware info not ready', 'error'); return; }
    const canvas = document.getElementById('benchmark-canvas') as HTMLCanvasElement | null;
    if (!canvas) { showToast('Canvas not found', 'error'); return; }

    this.composite = null;
    this.orchestrator.resetListeners();

    this.orchestrator.on('phase-progress', (e) => {
      this.benchControls?.setPhase(e.phase, e.pct, e.fps);
    });

    this.orchestrator.on('bench-complete', async (e) => {
      this.composite = e.composite;
      this.hw = e.hardware;
      this.benchControls?.setResults(e.composite);
      showToast('Complete — ' + e.composite.totalScore + ' pts (' + e.composite.tier + ')', 'success');
      if (!e.composite.gpu) showToast('GPU benchmark unavailable', 'error');

      try { await saveRun({
        id: generateRunId(), date: new Date().toISOString(),
        hardware: e.hardware, composite: e.composite, preset: this.currentPreset,
      }); } catch { showToast('Failed to save history', 'error'); }
    });

    this.orchestrator.start(canvas, this.hw, this.currentPreset);
  }

  private stopBenchmark(): void {
    this.orchestrator.stop();
    showToast('Benchmark stopped', 'info');
  }

  private onTabChange(tab: string): void {
    if (tab === 'games' && this.hw && this.composite) {
      renderGamesTab(document.getElementById('tab-games')!, this.hw, this.composite);
    }
    if (tab === 'history') {
      renderHistoryTab(document.getElementById('tab-history')!);
    }
  }
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').then(
    () => console.log('SW registered'),
    () => showToast('Offline mode unavailable', 'error')
  );
}

new App().init();