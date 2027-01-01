import type { ReactNode } from 'react';
import { BackNavigation } from '@/shared/content/presentation/components/back-navigation';

export const LabHero = (): ReactNode => (
  <>
    <BackNavigation href="/" label="Home" />
    <section className="page-column pt-8 pb-12 md:pt-12">
      <h1 className="text-4xl leading-[1.05] font-bold tracking-tight md:text-6xl">
        The creative lab
      </h1>
      <p className="mt-4 max-w-2xl text-xl leading-snug font-semibold md:text-2xl">
        Films I have made: short films, a documentary, and an ad, in French and
        German.
      </p>
    </section>
  </>
);
