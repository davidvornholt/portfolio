import type { ReactNode } from 'react';

/** What I write to an agent, on the right of a drawn chat. */
export const MyMessage = ({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode => (
  <li className="ml-auto max-w-[85%] bg-foreground px-4 py-3 text-background">
    <span className="sr-only">Me: </span>
    {children}
  </li>
);

/** What the agent answers, on the left. */
export const AgentMessage = ({
  wide = false,
  children,
}: Readonly<{
  /** Takes the full width, for an answer with a chart in it. */
  wide?: boolean;
  children: ReactNode;
}>): ReactNode => (
  <li
    className="mr-auto max-w-[85%] border-2 border-foreground px-4 py-3 data-wide:w-full data-wide:max-w-none data-wide:py-5 sm:data-wide:px-6"
    data-wide={wide ? '' : undefined}
  >
    <span className="sr-only">Agent: </span>
    {children}
  </li>
);
