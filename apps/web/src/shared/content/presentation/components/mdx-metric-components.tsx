import type { ReactNode } from 'react';

export const MDXStatCard = ({
  label,
  value,
  subtext,
}: Readonly<{
  label: string;
  value: string;
  subtext: string;
}>): ReactNode => (
  <div className="border-foreground border-t-2 pt-3 pb-2">
    <p className="text-4xl font-bold tracking-tight tabular-nums">{value}</p>
    <p className="mt-1 font-semibold">{label}</p>
    <p className="text-muted-foreground text-sm">{subtext}</p>
  </div>
);

export const MDXStatGrid = ({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode => (
  <div className="my-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
    {children}
  </div>
);

export const MDXFeatureCard = ({
  title,
  description,
}: Readonly<{
  title: string;
  description: string;
}>): ReactNode => (
  <div className="border-foreground border-t-2 pt-3">
    <h3 className="text-lg font-bold tracking-tight">{title}</h3>
    <p className="text-muted-foreground mt-1 leading-relaxed">{description}</p>
  </div>
);

export const MDXFeatureGrid = ({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode => (
  <div className="my-8 grid gap-x-8 gap-y-6 md:grid-cols-3">{children}</div>
);
