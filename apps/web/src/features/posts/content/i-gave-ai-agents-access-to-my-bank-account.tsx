import type { ReactNode } from 'react';
import { MDXSection } from '@/shared/content/presentation/components/mdx-layout-components';
import {
  MDXAnchor,
  MDXHeadingOne,
  MDXParagraph,
} from '@/shared/content/presentation/components/mdx-markdown-elements';
import { PaymentChatFigure } from './figures/payment-chat-figure';
import { PaymentPathFigure } from './figures/payment-path-figure';
import { PostFigure } from './figures/post-figure';
import { TransferTextFigure } from './figures/transfer-text-figure';
import piggyBankPicture from './images/i-gave-ai-agents-access-to-my-bank-account-object.jpg';
import type { Post } from './post-meta';

const kontor = 'https://github.com/davidvornholt/kontor';
const banksBlockAgents =
  'https://www.malwarebytes.com/blog/ai/2026/10/banks-are-blocking-ai-agents-from-customer-accounts';
const bankPolicyInstitute =
  'https://bpi.com/ai-agents-should-not-access-financial-accounts-just-yet/';
const fints = 'https://en.wikipedia.org/wiki/FinTS';
const smallTransferAttack =
  'https://blue41.com/blog/securing-a-european-banks-financial-ai-assistant';

const BankAccountBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        Big US banks are{' '}
        <MDXAnchor href={banksBlockAgents}>wary of AI agents</MDXAnchor> in
        their customers’ accounts, and the{' '}
        <MDXAnchor href={bankPolicyInstitute}>Bank Policy Institute</MDXAnchor>{' '}
        advises them to block agents that come in through unapproved channels. I
        wrote a program that lets mine in.
      </MDXParagraph>
      <MDXParagraph>
        It’s called <MDXAnchor href={kontor}>Kontor</MDXAnchor>, and its code is
        public. My bank is German and speaks{' '}
        <MDXAnchor href={fints}>FinTS</MDXAnchor>, a protocol that lets
        customers use banking software of their choice. Kontor uses it to
        archive my bookings and to send transfers.
      </MDXParagraph>
      <MDXParagraph>
        The agents don’t log in to the bank. They get nine commands from Kontor:
        five that read the archive and four for payments. I can ask what I spent
        at a shop since October, or have an invoice paid.
      </MDXParagraph>
      <PostFigure
        title="Paying an invoice"
        caption="An example with an invented invoice."
      >
        <PaymentChatFigure />
      </PostFigure>
    </MDXSection>

    <PostFigure
      wide={true}
      title="What a payment has to pass"
      caption="An agent could pass the dashed gate without me. It can’t open the solid ones."
    >
      <PaymentPathFigure />
    </PostFigure>

    <MDXSection>
      <MDXParagraph>
        The solid gates belong to the bank, and it may leave them out when it
        considers a transfer safe. It did that for the only payment I have made
        this way so far, which went from one of my own accounts to another.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Strangers can write to my agents</MDXHeadingOne>
      <MDXParagraph>
        Anyone who knows my IBAN can send me one cent with a text, and an agent
        that looks through my bookings will read it.
      </MDXParagraph>
      <PostFigure
        title="What one cent could buy"
        caption="An invented transfer. The IBAN isn’t valid."
      >
        <TransferTextFigure />
      </PostFigure>
      <MDXParagraph>
        Researchers <MDXAnchor href={smallTransferAttack}>tried this</MDXAnchor>{' '}
        on the assistant in a European bank’s own app. The text made it show the
        customer a phishing message.
      </MDXParagraph>
      <MDXParagraph>
        In my experience, the best models today can tell my instructions from a
        text they come across, but I don’t rely on that alone. If one were
        fooled, the bank’s app would normally show me a payment I don’t know,
        and I would decline it.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>It doesn’t try again</MDXHeadingOne>
      <MDXParagraph>
        Many programs repeat a request that failed. With a bank, that can do
        harm. Three wrong PINs in a row lock my online banking, so after one
        refusal Kontor stops until I log in myself.
      </MDXParagraph>
      <MDXParagraph>
        If the bank’s answer to a transfer gets lost, Kontor can’t know whether
        the money moved. It records the outcome as unclear, never sends that
        transfer again, and refuses a new one with the same IBAN, amount and
        reference.
      </MDXParagraph>
      <MDXParagraph>
        All this protects me from an agent that makes a mistake or believes a
        forged invoice. It doesn’t protect me from someone who takes over the
        server Kontor runs on.
      </MDXParagraph>
    </MDXSection>
  </>
);

export const bankAccountPost: Post = {
  meta: {
    title: 'I gave AI agents access to my bank account.',
    subtitle:
      'They read my bookings and prepare my payments. Here is what has to happen before money moves.',
    slug: 'i-gave-ai-agents-access-to-my-bank-account',
    date: '2027-01-08',
    category: 'Engineering',
    readTime: '2 min read',
    excerpt:
      'I wrote a program that lets AI agents read my bookings and propose payments. What a payment has to pass before money moves, and what a stranger can do with one cent.',
    picture: {
      src: piggyBankPicture,
      alt: 'A piggy bank lying on its back, with a small metal door standing open in its belly.',
    },
  },
  body: BankAccountBody,
};
