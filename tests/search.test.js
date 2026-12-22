'use strict';

const register = require('../src/commands/search');
const { buildPreview } = register;

describe('buildPreview', () => {
  const left = 'x'.repeat(40);
  const right = 'y'.repeat(40);

  test('keeps the command module callable', () => {
    expect(typeof register).toBe('function');
  });

  test('returns nothing for name-only searches, even with a content match', () => {
    expect(buildPreview('Needle found here', 'needle', true)).toBe('');
  });

  test('returns nothing when the query does not occur in the content', () => {
    expect(buildPreview('ordinary text', 'needle', false)).toBe('');
  });

  test('adds only a trailing ellipsis for a match at the start', () => {
    expect(buildPreview(`Needle${right}y`, 'needle', false)).toBe(`Needle${right}…`);
  });

  test('adds only a leading ellipsis for a match at the end', () => {
    expect(buildPreview(`x${left}Needle`, 'needle', false)).toBe(`…${left}Needle`);
  });

  test('includes exactly 40 surrounding characters without unnecessary ellipses', () => {
    const whole = `${left}Needle${right}`;
    expect(buildPreview(whole, 'needle', false)).toBe(whole);
  });

  test('uses the first case-insensitive match and preserves its original spelling', () => {
    const text = `x${left}NeEdLe${right}yneedle`;
    expect(buildPreview(text, 'needle', false)).toBe(`…${left}NeEdLe${right}…`);
  });

  test('replaces newlines in the preview with spaces', () => {
    expect(buildPreview('A\nNeEdLe\nB', 'needle', false)).toBe('A NeEdLe B');
  });
});
