import { describe, expect, it } from 'vitest';
import { loadLastSelection } from './storage';

describe('storage', () => {
  it('provides defaults when empty', () => {
    // vitest environment no localStorage by default in node,
    // so this test is mostly a placeholder for adding jsdom later.
    const v = loadLastSelection();
    expect(v.leftOffsetMs).toBeTypeOf('number');
    expect(v.leftVolume).toBeTypeOf('number');
  });
});
