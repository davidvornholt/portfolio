import type { ReactNode } from 'react';
import {
  MDXCallout,
  MDXCallToAction,
  MDXSection,
} from '@/shared/content/presentation/components/mdx-layout-components';
import {
  MDXAnchor,
  MDXHeadingOne,
  MDXListItem,
  MDXParagraph,
  MDXStrong,
  MDXUnorderedList,
} from '@/shared/content/presentation/components/mdx-markdown-elements';
import { InstructionWordsFigure } from './figures/instruction-words-figure';
import { PostFigure } from './figures/post-figure';
import { ReviewBenchmarkChart } from './figures/review-benchmark-chart';
import { ReviewNoiseChart } from './figures/review-noise-chart';
import { ReviewPriceChart } from './figures/review-price-chart';
import { ReviewRoundsChart } from './figures/review-rounds-chart';
import { SeriousBugGrid } from './figures/serious-bug-grid';
import pencilPicture from './images/short-prompt-beat-my-review-workflow-object.jpg';
import type { Post } from './post-meta';

const evidence = '/posts/short-prompt-beat-my-review-workflow/evidence.md';
const skill =
  'https://github.com/davidvornholt/standards/blob/6bcbf8a/.agents/skills/review-fix/SKILL.md';
const newSkill =
  'https://github.com/davidvornholt/standards/blob/6459bb8/.agents/skills/review-fix/SKILL.md';

const ShortPromptBeatMyReviewWorkflowBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        I have a workflow for AI code review called{' '}
        <MDXAnchor href={skill}>review-fix</MDXAnchor>. Until December, its
        instructions were about 900 words long. They said which reviewers to
        start, what each of them looked for, how to sort what they found, and
        when to stop. In August I wrote that it had found{' '}
        <MDXAnchor href="/posts/review-fix-versus-coderabbit">
          15 problems where CodeRabbit found none
        </MDXAnchor>
        .
      </MDXParagraph>
      <MDXParagraph>
        In December I compared it with something much simpler: just asking.
      </MDXParagraph>
      <MDXCallout>
        Review this pull request with a GPT-6.3 Astra subagent at medium effort
        and fix what’s worth fixing. If you fixed anything, review the whole
        pull request again, not just the fixes. Stop once a review finds nothing
        worth fixing, or after three reviews. Don’t land it.
      </MDXCallout>
      <PostFigure
        title="What the AI has to read, one square per word"
        caption="My workflow includes the instructions that each reviewer got."
      >
        <InstructionWordsFigure />
      </PostFigure>
      <MDXParagraph>
        Those 46 words fixed 26 of 31 serious bugs. My workflow fixed 17, in
        about the same time and for about the same money. On no change did it
        fix more of them than the short prompt.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>The test</MDXHeadingOne>
      <MDXParagraph>
        I took 18 changes that I had merged in eight of my public repositories
        and put each one back to how it was before its first review. In twelve
        of them, a bug had got past the review and I had to fix it later. In the
        other six, the review had caught something important.
      </MDXParagraph>
      <MDXParagraph>
        Claude Opus 5.6 led every run and made the fixes. GPT-6.3 Astra did the
        reviewing, except where Greptile did, a commercial AI reviewer. Every
        run had its own copy of the repository and couldn’t look up what
        happened to the change later.
      </MDXParagraph>
      <MDXParagraph>
        Then another Claude session compared the results for each change,
        without being told which was which. It checked every bug against the
        code, including those that nobody had known about before.
      </MDXParagraph>
      <PostFigure
        title="Serious bugs fixed, out of 31"
        caption={
          <>
            18 changes, one run each. Serious means that normal use loses data,
            leaks something, crashes, or breaks a feature or a release. Time and
            price are averages, and the price is what the run would have cost
            without a subscription.{' '}
            <MDXAnchor href={evidence}>The numbers for each change</MDXAnchor>.
          </>
        }
      >
        <ReviewBenchmarkChart />
      </PostFigure>
      <MDXParagraph>
        Twelve of these changes were picked because a bug had got past my
        workflow, which makes the test harder for it. But without the bugs that
        got past it back then, it still loses 14 to 19.
      </MDXParagraph>
      <MDXParagraph>
        Here is every one of the 31 bugs. Seven were fixed by all six. One was
        fixed by none.
      </MDXParagraph>
      <PostFigure
        title="Every serious bug, and who fixed it"
        caption="Each column is a bug. Point at one to read about it. Black is fixed, half black is partly fixed, and grey is not fixed. Medium, High and Extra-high are the short prompt at that effort. Fixes only is medium effort, but later reviews read only the fixes."
      >
        <SeriousBugGrid />
      </PostFigure>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Where my workflow lost</MDXHeadingOne>
      <MDXUnorderedList>
        <MDXListItem>
          <MDXStrong>Its specialists were no better.</MDXStrong> It started
          about three reviewers, and each looked for one kind of failure. In the
          first review, they found 22 serious bugs together. The single reviewer
          of the short prompt found 23. The specialists did find more small
          bugs, 104 against 83.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It put real bugs aside.</MDXStrong> My workflow sorted each
          finding: fix it now, or leave it for later. Of the 14 serious bugs it
          didn’t fix, it had missed eight. It had found the other six and rated
          them too low or fixed them only in part. For three of those it opened
          an issue.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It never looked twice.</MDXStrong> After the first review
          it read only its own fixes. I tested that rule by itself: the short
          prompt with this one change dropped from 26 bugs to 22. A second look
          at the whole change finds things the first one missed, mostly small
          ones. The chart below shows how many.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It stopped to ask.</MDXStrong> It started a separate
          security reviewer for risky changes. Twice, GPT-6.3 Astra refused that
          job, and the workflow waited for me to name another model. The short
          prompt never says “security”, and it was never refused.
        </MDXListItem>
      </MDXUnorderedList>
      <PostFigure
        title="New bugs found in the first, second and third review"
        caption="All 18 changes. Problems that a fix had caused are not counted. The two short prompts share their first review. Only one run of review-fix got to a third."
      >
        <ReviewRoundsChart />
      </PostFigure>
      <MDXParagraph>
        That security reviewer also earned the workflow its one clear win. Run
        by Claude instead, it found a serious bug that every other run had
        missed.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Medium effort is enough</MDXHeadingOne>
      <MDXParagraph>
        Low effort fixed 19 of the serious bugs for $4.09. That is still two
        more than my workflow. But medium fixed seven more than low for $1.41
        more, and no other step up was worth as much.
      </MDXParagraph>
      <MDXParagraph>
        High effort cost twice as much as medium and fixed no more serious bugs.
        It did fix more small ones, and it also claimed twice as many problems
        that weren’t real. Extra-high effort fixed three more serious bugs than
        medium. It took 40 minutes instead of 15 and cost more than three times
        as much. Three bugs in single runs can also be luck.
      </MDXParagraph>
      <PostFigure
        title="Share of serious bugs fixed, by price"
        caption="Higher is better, and further left is cheaper. The line joins the short prompt at its four efforts. Low ran later and had another judge, who counted 27 for medium instead of 26. Hollow squares are Greptile tiers that reviewed only a few of the larger changes: Plus five, and Apex two. Apex reviewed each once and fixed nothing, so its square shows what it found."
      >
        <ReviewPriceChart />
      </PostFigure>
      <MDXParagraph>
        This matches a smaller test from November. I had{' '}
        <MDXAnchor href="https://github.com/davidvornholt/standards/pull/581">
          compared medium and high
        </MDXAnchor>{' '}
        with an earlier version of Astra, which reviewed 15 older changes with
        29 serious bugs and fixed nothing. Medium found 74% of the bugs in a
        single review and high 72%, at twice the price.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Greptile</MDXHeadingOne>
      <MDXParagraph>
        Greptile started all this. It can now run on a ChatGPT subscription, and
        I wondered whether it could replace my workflow. I gave Claude the same
        short prompt with Greptile as the reviewer, in its standard setup. It
        was the cheapest of the six and fixed 9 of the 31 serious bugs.
      </MDXParagraph>
      <MDXParagraph>
        Greptile also sells deeper reviews. So I ran its Plus tier on five of
        the largest changes, which had 20 serious bugs between them. Plus fixed
        6 of them, Base 5, and the short prompt 16. Plus was also the most
        expensive of the three, at $9.19 per change against $6.87 for the short
        prompt.
      </MDXParagraph>
      <MDXParagraph>
        Its deepest tier, Apex, costs $10 for every review. I had it review two
        changes once each. It found 6 of their 13 serious bugs. The short
        prompt’s first review also found 6, for $2.70 instead of $20.
      </MDXParagraph>
      <MDXParagraph>
        Greptile raised few false alarms and rarely led to a needless change. If
        you want a quiet reviewer, that counts for something.
      </MDXParagraph>
      <PostFigure
        title="Bugs fixed, and the noise that came with them"
        caption="Serious and small bugs in all 18 changes. Noise is the claimed problems that weren’t real, the changes that weren’t worth making, and the new bugs that a fix caused. The judge decided what counts."
      >
        <ReviewNoiseChart />
      </PostFigure>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>What I changed</MDXHeadingOne>
      <MDXParagraph>
        On December 23, I replaced review-fix with{' '}
        <MDXAnchor href={newSkill}>a version of about 250 words</MDXAnchor>.
        Like the short prompt, it has one reviewer read the whole change, up to
        three times. Three things from the old one stay: a separate security
        reviewer for risky changes, now run by Claude, cutting comments and
        documentation that nobody needs, and a table of what was found and what
        became of it.
      </MDXParagraph>
      <MDXParagraph>
        On the same 18 changes, the new version fixed 28 of the 31 serious bugs,
        one more than the short prompt got from the same judge. For $7.65 per
        change instead of $5.50, I also get the security review, the cleanup and
        the table.
      </MDXParagraph>
      <MDXParagraph>
        In my experience, those 900 words helped older models, which reviewed
        better when each reviewer looked for one thing. GPT-6.3 Astra finds just
        as much without them, and some of them now hold it back. So I went
        through everything else my agents read. In the same week, I cut{' '}
        <MDXAnchor href="https://github.com/davidvornholt/standards/pull/683">
          the instructions that all my projects share
        </MDXAnchor>{' '}
        from 1,341 words to 938, and the skills next to them from 14,500 to
        7,500.
      </MDXParagraph>
    </MDXSection>

    <MDXCallToAction
      title="Check the counting"
      description="The prompts, the 18 changes, every bug, and what each run did about it."
      href={evidence}
      linkText="Open the evidence"
    />
  </>
);

export const shortPromptBeatMyReviewWorkflowPost: Post = {
  meta: {
    title: 'A 46-word prompt beat my code review workflow.',
    subtitle:
      'I spent months on 900 words of instructions for AI reviewers. Just asking fixed 26 of 31 serious bugs. My workflow fixed 17.',
    slug: 'short-prompt-beat-my-review-workflow',
    date: '2027-01-05',
    category: 'Engineering',
    readTime: '5 min read',
    excerpt:
      'I ran my AI review workflow, a 46-word prompt, and Greptile over the same 18 changes. The prompt fixed 26 of 31 serious bugs, my workflow 17, and Greptile 9.',
    picture: {
      src: pencilPicture,
      alt: 'A short, worn pencil stub, freshly sharpened.',
    },
  },
  body: ShortPromptBeatMyReviewWorkflowBody,
};
