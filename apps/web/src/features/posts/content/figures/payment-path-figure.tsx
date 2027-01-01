import type { ReactNode } from 'react';

type Step = Readonly<{
  kind: 'end' | 'gate';
  title: string;
  text: string;
}>;

const steps: ReadonlyArray<Step> = [
  {
    kind: 'end',
    title: 'An agent proposes a payment',
    text: 'Kontor writes it down. Nothing reaches the bank.',
  },
  {
    kind: 'gate',
    title: 'I approve it in the chat',
    text: 'I see the payee, the IBAN, the amount and whether I have paid them before.',
  },
  {
    kind: 'gate',
    title: 'The bank checks the name',
    text: 'If it doesn’t match the IBAN, Kontor drops the transfer.',
  },
  {
    kind: 'gate',
    title: 'I approve it in the bank’s app',
    text: 'It is on my phone and shows me the payee and the amount.',
  },
  { kind: 'end', title: 'The money moves', text: '' },
];

const markers = {
  end: 'size-6 bg-foreground',
  gate: 'h-6 w-full bg-foreground lg:h-full lg:w-8',
} as const;

/** The way of a payment, with the gates it passes: down on a phone, across on a wide screen. */
export const PaymentPathFigure = (): ReactNode => (
  <ol className="grid lg:grid-cols-5">
    {steps.map(({ kind, title, text }) => (
      <li
        key={title}
        className="group grid grid-cols-[5rem_1fr] gap-x-5 lg:block"
      >
        <div
          aria-hidden="true"
          className="relative flex justify-center lg:h-44 lg:items-center"
        >
          <span className="absolute inset-y-0 w-1.5 bg-foreground group-first:top-3 group-last:bottom-auto group-last:h-3 lg:inset-x-0 lg:inset-y-auto lg:h-1.5 lg:w-auto lg:group-last:right-1/2 lg:group-last:h-1.5 lg:group-first:top-auto lg:group-first:left-1/2" />
          <span className={`relative ${markers[kind]}`} />
        </div>
        <div className="pb-10 lg:px-3 lg:pt-5 lg:pb-0 lg:text-center">
          <p className="font-bold leading-snug">{title}</p>
          <p className="mt-1 text-muted-foreground leading-snug">{text}</p>
        </div>
      </li>
    ))}
  </ol>
);
