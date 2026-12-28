import type { ReactNode } from 'react';
import { AgentMessage, MyMessage } from './chat-message';

const purchases = [
  {
    bought: 'New chain and brake pads',
    booking: 'Card payment, Radhaus Muster',
    euros: 148,
  },
  {
    bought: 'Two winter tires',
    booking: 'PayPal, your purchase at Velo Muster',
    euros: 71.8,
  },
  {
    bought: 'Front light',
    booking: 'Amazon 302-4817265-9930142',
    euros: 34.99,
  },
  {
    bought: 'Rain cover for the saddle',
    booking: 'Amazon 302-5520913-1187346',
    euros: 12.49,
  },
] as const;

const most = Math.max(...purchases.map(({ euros }) => euros));
const total = purchases.reduce((sum, { euros }) => sum + euros, 0);

const price = (euros: number): string => `€${euros.toFixed(2)}`;

/** A question about spending, answered with what each booking bought. */
export const SpendingAnswerFigure = (): ReactNode => (
  <ol className="grid gap-4">
    <MyMessage>What did my bike cost me this year?</MyMessage>
    <AgentMessage wide={true}>
      <p className="font-bold text-5xl tabular-nums tracking-tight sm:text-6xl">
        {price(total)}
      </p>
      <ul className="mt-6 grid gap-5">
        {purchases.map(({ bought, booking, euros }) => (
          <li key={booking}>
            <p className="flex items-baseline justify-between gap-4 font-bold">
              <span>{bought}</span>
              <span className="shrink-0 tabular-nums">{price(euros)}</span>
            </p>
            <p className="text-muted-foreground text-sm">{booking}</p>
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${most} 1`}
              preserveAspectRatio="none"
              className="mt-2 block h-3 w-full"
            >
              <rect width={euros} height="1" className="fill-foreground" />
            </svg>
          </li>
        ))}
      </ul>
    </AgentMessage>
  </ol>
);
