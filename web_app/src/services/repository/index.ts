import { LocalStorageRepository } from './LocalStorageRepository';
import { MockApiRepository } from './MockApiRepository';
import type { MatchRepository } from './types';

export * from './types';
export * from './migrations';
export * from './LocalStorageRepository';
export * from './MockApiRepository';

// Default repository is localStorage-backed with migrations
export const defaultRepository: MatchRepository = new LocalStorageRepository();
export const mockApiRepository: MatchRepository = new MockApiRepository();
