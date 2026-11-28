import type { ReactNode } from 'react';

/**
 * Renders structured data as a JSON-LD script. `<` is escaped so that text in
 * the data, such as an article title, can never close the script element.
 */
export const JsonLd = ({
  data,
}: Readonly<{ data: Readonly<Record<string, unknown>> }>): ReactNode => (
  <script
    type="application/ld+json"
    // biome-ignore lint/security/noDangerouslySetInnerHtml: a JSON-LD script needs its payload as raw text, and the escaping above keeps it inert.
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replaceAll('<', '\\u003c'),
    }}
  />
);
