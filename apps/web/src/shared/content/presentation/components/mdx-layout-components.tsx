import type { ReactNode } from 'react';

export const MDXSection = ({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode => (
  <section className="mt-16 max-w-3xl">{children}</section>
);

export const MDXCallout = ({
  title,
  children,
}: Readonly<{
  title?: string;
  children: ReactNode;
}>): ReactNode => (
  <div className="border-foreground my-8 border-l-4 py-1 pl-6 text-lg leading-relaxed">
    {title === undefined ? null : <p className="font-bold">{title}</p>}
    <div className={title === undefined ? 'font-semibold' : 'mt-1'}>
      {children}
    </div>
  </div>
);

export const MDXCheckItem = ({
  title,
  description,
}: Readonly<{
  title: string;
  description: string;
}>): ReactNode => (
  <li className="border-border border-b py-4">
    <p className="text-lg font-bold">{title}</p>
    <p className="text-muted-foreground mt-1 text-lg leading-relaxed">
      {description}
    </p>
  </li>
);

export const MDXCheckList = ({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode => (
  <ul className="border-foreground mt-6 border-t-2">{children}</ul>
);

export const MDXCallToAction = ({
  title,
  description,
  href,
  linkText,
}: Readonly<{
  title: string;
  description: string;
  href: string;
  linkText: string;
}>): ReactNode => (
  <section className="border-foreground mt-20 flex max-w-3xl flex-col justify-between gap-6 border-t-2 pt-8 sm:flex-row sm:items-center">
    <div>
      <p className="text-xl font-bold tracking-tight">{title}</p>
      <p className="text-muted-foreground text-lg">{description}</p>
    </div>
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-umami-event="content-cta"
      data-umami-event-title={title}
      className="keeps-colors border-foreground bg-foreground text-background hover:bg-background hover:text-foreground inline-flex h-12 shrink-0 items-center justify-center border-2 px-6 font-semibold whitespace-nowrap active:translate-y-px"
    >
      {linkText}
    </a>
  </section>
);
