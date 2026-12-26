import { describe, expect, it } from 'vitest';
import { allTexts, epFiles, epText } from '../src/lang';
import { ADS } from '../src/story/ads';
import { parseTalk } from '../src/story/talk';

describe('texty', () => {
  it('společné texty se přečtou a neopakují', () => { expect(allTexts().size).toBeGreaterThan(400); });
  it('všechny soubory dílů se přečtou', () => { for (const f of epFiles()) expect(() => parseTalk(epText(f), f), f).not.toThrow(); });
  it('každý díl má svou reklamu', () => { for (let i = 1; i <= 40; i++) expect(ADS.has(i), 'reklama ' + i).toBe(true); });
});
