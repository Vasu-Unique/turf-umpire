import type {
  MatchRecord,
  MatchRules,
  MatchState,
} from '@/features/scoring/engine';
import { LocalStorageRepository } from './LocalStorageRepository';
import type {
  MatchEvent,
  MatchFilter,
  MatchRepository,
} from './types';

/**
 * Mock API repository simulating a real backend with asynchronous network latency (80-180ms),
 * structured HTTP-like requests, and real-time event simulation.
 * Delegates storage persistence to LocalStorageRepository.
 */
export class MockApiRepository implements MatchRepository {
  private fallback = new LocalStorageRepository();
  private latencyMs: number;

  constructor(latencyMs = 120) {
    this.latencyMs = latencyMs;
  }

  private async simulateNetwork(): Promise<void> {
    const jitter = (Math.random() - 0.5) * 40;
    const delay = Math.max(20, this.latencyMs + jitter);
    await new Promise((res) => setTimeout(res, delay));
  }

  async getActiveMatch(): Promise<MatchState | null> {
    await this.simulateNetwork();
    return this.fallback.getActiveMatch();
  }

  async saveActiveMatch(state: MatchState): Promise<void> {
    await this.simulateNetwork();
    return this.fallback.saveActiveMatch(state);
  }

  async clearActiveMatch(): Promise<void> {
    await this.simulateNetwork();
    return this.fallback.clearActiveMatch();
  }

  async getHistory(filters?: MatchFilter): Promise<MatchRecord[]> {
    await this.simulateNetwork();
    return this.fallback.getHistory(filters);
  }

  async getMatchById(id: string): Promise<MatchRecord | null> {
    await this.simulateNetwork();
    return this.fallback.getMatchById(id);
  }

  async saveMatchRecord(record: MatchRecord): Promise<void> {
    await this.simulateNetwork();
    return this.fallback.saveMatchRecord(record);
  }

  async updateMatchRecord(record: MatchRecord): Promise<void> {
    await this.simulateNetwork();
    return this.fallback.updateMatchRecord(record);
  }

  async deleteMatchRecord(id: string): Promise<boolean> {
    await this.simulateNetwork();
    return this.fallback.deleteMatchRecord(id);
  }

  async clearHistory(): Promise<void> {
    await this.simulateNetwork();
    return this.fallback.clearHistory();
  }

  async getRules(): Promise<MatchRules> {
    await this.simulateNetwork();
    return this.fallback.getRules();
  }

  async saveRules(rules: MatchRules): Promise<void> {
    await this.simulateNetwork();
    return this.fallback.saveRules(rules);
  }

  async resetRules(): Promise<MatchRules> {
    await this.simulateNetwork();
    return this.fallback.resetRules();
  }

  async emitEvent(event: Omit<MatchEvent, 'id' | 'timestamp' | 'version'>): Promise<void> {
    return this.fallback.emitEvent(event);
  }

  async getRecentEvents(matchId?: string): Promise<MatchEvent[]> {
    await this.simulateNetwork();
    return this.fallback.getRecentEvents(matchId);
  }
}
