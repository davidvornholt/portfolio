import type { ReactNode } from 'react';
import { AgentMessage, MyMessage } from './chat-message';

const proposal = [
  { label: 'Payee', value: 'Muster Energie' },
  { label: 'IBAN', value: 'DE89 3704 0044 0532 0130 00' },
  { label: 'Amount', value: '€89.99' },
  { label: 'Reference', value: 'Invoice 4711' },
  { label: 'Paid before', value: '3 times, last on December 1' },
] as const;

/** A payment as I see it: the chat with the agent, then the bank's app. */
export const PaymentChatFigure = (): ReactNode => (
  <ol className="grid gap-4">
    <MyMessage>Pay the electricity bill that came today.</MyMessage>
    <AgentMessage>
      <p>I found it in your mail. Shall I send this?</p>
      <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
        {proposal.map(({ label, value }) => (
          <div key={label} className="sm:contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-bold tabular-nums max-sm:mb-2">{value}</dd>
          </div>
        ))}
      </dl>
    </AgentMessage>
    <MyMessage>Yes.</MyMessage>
    <AgentMessage>
      Your bank will probably ask you to approve it in its app.
    </AgentMessage>
    <AgentMessage>Paid. The name matched the IBAN.</AgentMessage>
  </ol>
);
