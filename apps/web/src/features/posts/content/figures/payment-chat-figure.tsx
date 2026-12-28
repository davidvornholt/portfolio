import type { ReactNode } from 'react';

const proposal = [
  { label: 'Payee', value: 'Muster Energie' },
  { label: 'IBAN', value: 'DE89 3704 0044 0532 0130 00' },
  { label: 'Amount', value: '€89.99' },
  { label: 'Reference', value: 'Invoice 4711' },
  { label: 'Paid before', value: '3 times, last on December 1' },
] as const;

const Mine = ({ children }: { readonly children: ReactNode }): ReactNode => (
  <li className="ml-auto max-w-[85%] bg-foreground px-4 py-3 text-background">
    <span className="sr-only">Me: </span>
    {children}
  </li>
);

const Agents = ({ children }: { readonly children: ReactNode }): ReactNode => (
  <li className="mr-auto max-w-[85%] border-2 border-foreground px-4 py-3">
    <span className="sr-only">Agent: </span>
    {children}
  </li>
);

/** A payment as I see it: the chat with the agent, then the bank's app. */
export const PaymentChatFigure = (): ReactNode => (
  <ol className="grid gap-4">
    <Mine>Pay the electricity bill that came today.</Mine>
    <Agents>
      <p>I found it in your mail. Shall I send this?</p>
      <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
        {proposal.map(({ label, value }) => (
          <div key={label} className="sm:contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-bold tabular-nums max-sm:mb-2">{value}</dd>
          </div>
        ))}
      </dl>
    </Agents>
    <Mine>Yes.</Mine>
    <Agents>Your bank will probably ask you to approve it in its app.</Agents>
    <Agents>Paid. The name matched the IBAN.</Agents>
  </ol>
);
