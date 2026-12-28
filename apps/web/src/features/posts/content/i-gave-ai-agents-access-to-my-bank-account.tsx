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
import { SpendingAnswerFigure } from './figures/spending-answer-figure';
import piggyBankPicture from './images/i-gave-ai-agents-access-to-my-bank-account-object.jpg';
import type { Post } from './post-meta';

const kontor = 'https://github.com/davidvornholt/kontor';
const banksBlockAgents =
  'https://www.malwarebytes.com/blog/ai/2026/10/banks-are-blocking-ai-agents-from-customer-accounts';
const fints = 'https://en.wikipedia.org/wiki/FinTS';
const smallTransferAttack =
  'https://blue41.com/blog/securing-a-european-banks-financial-ai-assistant';

const BankAccountBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        I finally know where my money goes. My bank’s list of bookings says
        “Amazon”, an order number and an amount. My agents look up the order in
        my mail and tell me what I bought.
      </MDXParagraph>
      <MDXParagraph>
        So I can ask about my own life instead of the categories in a banking
        app, and the answer takes no work from me.
      </MDXParagraph>
      <PostFigure title="A question my banking app can’t answer, with made-up numbers">
        <SpendingAnswerFigure />
      </PostFigure>
      <MDXParagraph>
        The program behind this is called{' '}
        <MDXAnchor href={kontor}>Kontor</MDXAnchor>. It keeps an archive of my
        bookings that the agents can search and add up, and it saves me a lot of
        time.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>It pays invoices, too</MDXHeadingOne>
      <MDXParagraph>
        I don’t have to copy an IBAN out of a PDF. The agent takes the payee,
        the amount and the reference from the invoice, and I approve.
      </MDXParagraph>
      <PostFigure>
        <PaymentChatFigure />
      </PostFigure>
    </MDXSection>

    <PostFigure wide={true} title="How a payment goes out">
      <PaymentPathFigure />
    </PostFigure>

    <MDXSection>
      <MDXParagraph>
        Payments are the newest part. I tried one with a single cent, and even
        for that, my bank checked the name and asked me to approve it in its
        app.
      </MDXParagraph>
      <MDXParagraph>
        Kontor never sends the same transfer twice. If the bank’s answer gets
        lost, it can’t know whether the money moved, so it tells me to look
        instead of trying again.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Why my bank lets me do this</MDXHeadingOne>
      <MDXParagraph>
        Big US banks are{' '}
        <MDXAnchor href={banksBlockAgents}>wary of AI agents</MDXAnchor> that
        log in with a customer’s password. My agents don’t log in. German banks
        have offered <MDXAnchor href={fints}>FinTS</MDXAnchor> for decades, a
        protocol for banking software of the customer’s choice. Kontor speaks
        it, and gives the agents nine commands: five to read the archive and
        four for payments.
      </MDXParagraph>
      <MDXParagraph>
        Researchers{' '}
        <MDXAnchor href={smallTransferAttack}>
          tricked a bank’s own assistant
        </MDXAnchor>{' '}
        with a message in a tiny transfer. In my experience, the best models
        today don’t fall for that, and no message can press “Approve” in my
        bank’s app.
      </MDXParagraph>
      <MDXParagraph>
        <MDXAnchor href={kontor}>The code</MDXAnchor> is open source.
      </MDXParagraph>
    </MDXSection>
  </>
);

export const bankAccountPost: Post = {
  meta: {
    title: 'I gave AI agents access to my bank account.',
    subtitle: 'They tell me where my money went, and they prepare my payments.',
    slug: 'i-gave-ai-agents-access-to-my-bank-account',
    date: '2027-01-08',
    category: 'Engineering',
    readTime: '2 min read',
    excerpt:
      'My bank’s bookings say “Amazon” and an amount. My agents tell me what I bought, answer questions about my spending, and prepare my payments.',
    picture: {
      src: piggyBankPicture,
      alt: 'A piggy bank lying on its back, with a small metal door standing open in its belly.',
    },
  },
  body: BankAccountBody,
};
