import { describe, it, expect } from 'vitest';
import { parsePageRangeString } from '../src/lib/pdf/pdfSplitEngine';
import { sanitizeFilename, formatBytes } from '../src/lib/files/memory';
import { TOOL_REGISTRY, getToolByRoute } from '../src/app/config/tools';

describe('PDF Tool Registry & Core Config', () => {
  it('should have all required categories and tools registered', () => {
    expect(TOOL_REGISTRY.length).toBeGreaterThanOrEqual(20);
    const mergeTool = getToolByRoute('/merge-pdf');
    expect(mergeTool).toBeDefined();
    expect(mergeTool?.category).toBe('organize');

    const imageTool = getToolByRoute('/image-to-pdf');
    expect(imageTool).toBeDefined();
    expect(imageTool?.category).toBe('convert-to');
  });
});

describe('Split PDF Range Parsing', () => {
  it('should parse simple range strings correctly', () => {
    const res = parsePageRangeString('1-3, 5, 7-8', 10);
    expect(res).toEqual([
      [0, 1, 2], // 1-3
      [4],       // 5
      [6, 7],    // 7-8
    ]);
  });

  it('should clamp ranges within total pages bound', () => {
    const res = parsePageRangeString('1-50', 5);
    expect(res).toEqual([[0, 1, 2, 3, 4]]);
  });
});

describe('File and Memory Utilities', () => {
  it('should sanitize filename properly', () => {
    expect(sanitizeFilename('invalid/name:test?.pdf')).toBe('invalid_name_test_.pdf');
    expect(sanitizeFilename('', 'fallback.pdf')).toBe('fallback.pdf');
  });

  it('should format bytes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1048576)).toBe('1 MB');
  });
});
