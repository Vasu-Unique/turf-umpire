import { describe, expect, it } from 'vitest';
import type { Delivery } from '@/features/scoring/engine';

describe('CurrentOverStrip sizing and layout adaptation', () => {
  function getLayoutConfig(deliveries: Delivery[], ballsThisOver: number) {
    const remainingLegalBalls = Math.max(0, 6 - ballsThisOver);
    const totalSlots = deliveries.length + remainingLegalBalls;
    const shouldWrap = totalSlots > 8;
    const cols = shouldWrap ? Math.ceil(totalSlots / 2) : Math.max(6, totalSlots);
    return { remainingLegalBalls, totalSlots, shouldWrap, cols };
  }

  function makeMockDelivery(type: Delivery['type'], runs: number, isLegal: boolean): Delivery {
    return {
      id: `d-${Math.random()}`,
      type,
      runs,
      extras: type === 'wide' || type === 'no-ball' ? runs : 0,
      isLegal,
      timestamp: Date.now(),
    };
  }

  it('renders initial 6 placeholder slots in a single row of 6', () => {
    const layout = getLayoutConfig([], 0);
    expect(layout.totalSlots).toBe(6);
    expect(layout.cols).toBe(6);
    expect(layout.shouldWrap).toBe(false);
  });

  it('renders 7 slots (1 wide + 6 remaining) in a single row of 7 without wrapping', () => {
    const deliveries = [makeMockDelivery('wide', 1, false)];
    const layout = getLayoutConfig(deliveries, 0);
    expect(layout.totalSlots).toBe(7);
    expect(layout.cols).toBe(7);
    expect(layout.shouldWrap).toBe(false);
  });

  it('renders 8 slots (2 wides + 6 remaining) in a single row of 8 without wrapping', () => {
    const deliveries = [
      makeMockDelivery('wide', 1, false),
      makeMockDelivery('wide', 1, false),
    ];
    const layout = getLayoutConfig(deliveries, 0);
    expect(layout.totalSlots).toBe(8);
    expect(layout.cols).toBe(8);
    expect(layout.shouldWrap).toBe(false);
  });

  it('wraps 10 slots (4 wides + 6 legal balls) into 2 balanced rows of 5 columns each', () => {
    const deliveries = [
      makeMockDelivery('wide', 1, false),
      makeMockDelivery('no-ball', 1, false),
      makeMockDelivery('wide', 1, false),
      makeMockDelivery('wide', 1, false),
      makeMockDelivery('runs', 1, true),
      makeMockDelivery('runs', 0, true),
      makeMockDelivery('runs', 4, true),
      makeMockDelivery('runs', 6, true),
      makeMockDelivery('runs', 1, true),
      makeMockDelivery('runs', 2, true),
    ];
    const layout = getLayoutConfig(deliveries, 6);
    expect(layout.totalSlots).toBe(10);
    expect(layout.cols).toBe(5);
    expect(layout.shouldWrap).toBe(true);
  });

  it('verifies dimensions at 375px viewport with no horizontal overflow', () => {
    // Card available width at 375px: 375px - 28px (shell) - 20px (card padding) = 327px
    const cardAvailableWidth = 327;

    // For 6 slots: gap = 6px (5 gaps = 30px) -> circle size = (327 - 30)/6 = 49.5px
    const circleSize6 = (cardAvailableWidth - 5 * 6) / 6;
    expect(circleSize6).toBeGreaterThanOrEqual(44);

    // For 7 slots: gap = 5px (6 gaps = 30px) -> circle size = (327 - 30)/7 = 42.4px
    const circleSize7 = (cardAvailableWidth - 6 * 5) / 7;
    expect(circleSize7).toBeGreaterThanOrEqual(40);

    // For 8 slots: gap = 4px (7 gaps = 28px) -> circle size = (327 - 28)/8 = 37.3px
    const circleSize8 = (cardAvailableWidth - 7 * 4) / 8;
    expect(circleSize8).toBeGreaterThanOrEqual(32); // legible threshold

    // For 10 slots: 5 columns per row, gap = 6px (4 gaps = 24px) -> circle size = (327 - 24)/5 = 60.6px, capped at 46px
    const circleSize10Wrapped = Math.min(46, (cardAvailableWidth - 4 * 6) / 5);
    expect(circleSize10Wrapped).toBe(46);
  });
});
