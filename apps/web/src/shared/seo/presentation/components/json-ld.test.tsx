import { describe, expect, it } from 'bun:test';
import type { ReactElement } from 'react';
import { JsonLd } from './json-ld';

type ScriptProps = Readonly<{
  dangerouslySetInnerHTML: Readonly<{ __html: string }>;
}>;

describe('JSON-LD script', () => {
  it('keeps text in the data from closing the script element', () => {
    const rendered = JsonLd({
      data: { headline: '</script><script>alert(1)</script>' },
    }) as ReactElement<ScriptProps>;
    const payload = rendered.props.dangerouslySetInnerHTML.__html;

    expect(payload).not.toContain('<');
    expect(JSON.parse(payload)).toEqual({
      headline: '</script><script>alert(1)</script>',
    });
  });
});
