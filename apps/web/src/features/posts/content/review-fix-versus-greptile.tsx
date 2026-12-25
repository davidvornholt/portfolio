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
import { ReviewComparisonChart } from './figures/review-comparison-chart';
import { ReviewRoundsChart } from './figures/review-rounds-chart';
import { ReviewersBugGrid, SeriousBugGrid } from './figures/serious-bug-grid';
import pencilPicture from './images/review-fix-versus-greptile-object.jpg';
import type { Post } from './post-meta';

const evidence = '/posts/review-fix-versus-greptile/evidence.md';
const standards = 'https://github.com/davidvornholt/standards';
const oldSkill = `${standards}/blob/6bcbf8a/.agents/skills/review-fix/SKILL.md`;
const skill = `${standards}/blob/6459bb8/.agents/skills/review-fix/SKILL.md`;

const ReviewFixVersusGreptileBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        <MDXAnchor href={skill}>review-fix</MDXAnchor> is my workflow for AI
        code review. One AI reviews a change, another fixes what is worth
        fixing, and then the whole change is reviewed again. In August I wrote
        that it had found{' '}
        <MDXAnchor href="/posts/review-fix-versus-coderabbit">
          15 problems where CodeRabbit found none
        </MDXAnchor>
        .
      </MDXParagraph>
      <MDXParagraph>
        Since December, Greptile, a commercial AI reviewer, can run on a ChatGPT
        subscription. I have one, so I wondered whether I still needed my own
        workflow. I let both work on the same 18 changes.
      </MDXParagraph>
      <MDXParagraph>
        review-fix fixed 28 of the 31 serious bugs. Greptile fixed 9, and
        review-fix had fixed every one of those too. This is a new version of
        review-fix. I rewrote it after a first round on the same changes, in
        which the old one fixed 17.
      </MDXParagraph>
      <PostFigure
        title="Share of the bugs that were fixed"
        caption={
          <>
            Higher is better, and further left takes less. Point at a square for
            its details. The labels name the model that reviewed and its
            reasoning effort, or Greptile’s tier. I explain the short prompt
            below. Prices are what a run would have cost without a subscription.{' '}
            <MDXAnchor href={evidence}>The numbers for each change</MDXAnchor>.
          </>
        }
      >
        <ReviewComparisonChart />
      </PostFigure>
      <MDXParagraph>
        Greptile’s standard tier is cheaper per change, at $3.40 against $7.65.
        But what I pay for is fixed bugs. For each serious bug it fixed,
        review-fix cost $4.91 and Greptile $6.80.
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
        Claude Opus 5.6 led every run and made the fixes. With review-fix,
        GPT-6.3 Astra did the reviewing. With Greptile, Claude asked Greptile
        for a review, fixed what was worth fixing, and asked again, up to three
        times. Every run had its own copy of the repository. I blocked looking
        up the original one, which{' '}
        <MDXAnchor href={`${evidence}#what-went-wrong-along-the-way`}>
          three of them partly got around
        </MDXAnchor>
        .
      </MDXParagraph>
      <MDXParagraph>
        Then another Claude session compared the results for each change,
        without being told which was which. It checked every bug against the
        code, including those that nobody had known about before. Serious means
        that normal use loses data, leaks something, crashes, or breaks a
        feature or a release.
      </MDXParagraph>
      <PostFigure
        title="Every serious bug, and who fixed it"
        caption="Each column is a bug. Point at one to read about it. Black is fixed, half black is partly fixed, and grey is not fixed."
      >
        <SeriousBugGrid />
      </PostFigure>
      <MDXParagraph>
        Nine of these bugs had once reached my main branch, where I had to fix
        them later, so they are the ones a reviewer has to catch to be worth it.
        review-fix fixed seven of them, and Greptile one.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Greptile’s deeper reviews</MDXHeadingOne>
      <MDXParagraph>
        Greptile also sells more thorough tiers. I ran Plus on five of the
        larger changes, which had 20 serious bugs between them. Plus fixed 6,
        just one more than the standard tier. review-fix fixed 17. On these
        large changes, Plus cost $9.19 per change and review-fix $10.27.
      </MDXParagraph>
      <MDXParagraph>
        The deepest tier, Apex, costs $10 for every review. I had it review two
        changes once each, and it found 6 of their 13 serious bugs. A single
        review by GPT-6.3 Astra also found 6, for $2.70 instead of $20.
      </MDXParagraph>
      <MDXParagraph>
        Greptile is better at one thing: it is quiet. In all 18 changes, its
        reviews led to 4 changes that weren’t worth making, and review-fix’s to
        27.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>What 46 words taught my workflow</MDXHeadingOne>
      <MDXParagraph>
        The review-fix in this comparison is new. Until December 23,{' '}
        <MDXAnchor href={oldSkill}>its instructions</MDXAnchor> were 920 words
        long. They said which reviewers to start, what each of them looked for,
        how to sort what they found, and when to stop. That version also beat
        Greptile, but it fixed only 17 of the 31 bugs. And it lost to something
        much simpler:
      </MDXParagraph>
      <MDXCallout>
        Review this pull request with a GPT-6.3 Astra subagent at medium effort
        and fix what’s worth fixing. If you fixed anything, review the whole
        pull request again, not just the fixes. Stop once a review finds nothing
        worth fixing, or after three reviews. Don’t land it.
      </MDXCallout>
      <MDXParagraph>
        These 46 words fixed 26 bugs, for less money. The old version lost for
        three reasons:
      </MDXParagraph>
      <MDXUnorderedList>
        <MDXListItem>
          <MDXStrong>Its specialists were no better.</MDXStrong> It started
          about three reviewers, and each looked for one kind of failure. In the
          first review, they found 22 serious bugs together. The single reviewer
          of the short prompt found 23.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It put real bugs aside.</MDXStrong> It sorted each finding:
          fix it now, or leave it for later. Of the 14 serious bugs it didn’t
          fix, it had found six and rated them too low or fixed them only in
          part.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It never looked twice.</MDXStrong> After the first review
          it read only its own fixes. I tested that rule by itself: the short
          prompt with this one change dropped from 26 bugs to 22. A second look
          at the whole change finds things the first one missed.
        </MDXListItem>
      </MDXUnorderedList>
      <PostFigure
        title="New bugs found in the first, second and third review"
        caption="All 18 changes. Problems that a fix had caused are not counted. The two short prompts share their first review. Only two runs of the old review-fix got to a third."
      >
        <ReviewRoundsChart />
      </PostFigure>
      <MDXParagraph>
        So I rewrote it. Now one reviewer reads the whole change, up to three
        times. I kept only what had earned its place: a separate security review
        for risky changes, issues for small findings that can wait, and a table
        of what was found and what became of it. Then I ran the new version on
        the same 18 changes.
      </MDXParagraph>
      <MDXParagraph>
        Three reviews are enough. I had the results of the short prompt reviewed
        once more, which was the fourth review for all but one of the changes.
        None of these reviews found another serious bug.
      </MDXParagraph>
      <PostFigure
        title="What the AI has to read, one square per word"
        caption="Both versions of review-fix include the instructions that each reviewer got."
      >
        <InstructionWordsFigure />
      </PostFigure>
      <MDXParagraph>
        In my experience, the 920 words helped older models, which reviewed
        better when each reviewer looked for one thing. GPT-6.3 Astra finds just
        as much without them, and some of them held it back. In the same week, I
        also cut{' '}
        <MDXAnchor href={`${standards}/pull/683`}>
          the instructions that all my projects share
        </MDXAnchor>{' '}
        from 855 words to 591, and{' '}
        <MDXAnchor href={`${standards}/pull/685`}>the skills</MDXAnchor> next to
        them from 14,500 to 7,500.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Medium effort is enough</MDXHeadingOne>
      <MDXParagraph>
        review-fix has GPT-6.3 Astra review at medium effort. The grey line in
        the first chart shows why. Medium fixed seven more serious bugs than low
        for $1.41 more. High cost twice as much as medium and fixed no more of
        them. Extra-high fixed three more, but it took 40 minutes instead of 15
        and cost more than three times as much.
      </MDXParagraph>
      <MDXParagraph>
        This matches a smaller test from November. I had{' '}
        <MDXAnchor href={`${standards}/pull/581`}>
          compared medium and high
        </MDXAnchor>{' '}
        with an earlier version of Astra, which reviewed 15 older changes with
        29 serious bugs and fixed nothing. Medium found 74% of the bugs in a
        single review and high 72%, at twice the price.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>GPT and Claude miss different bugs</MDXHeadingOne>
      <MDXParagraph>
        In review-fix, GPT-6.3 Astra reviews and Claude Opus 5.6 fixes. To see
        whether Claude would review better, I gave it the first review of all 18
        changes, also at medium effort and with the same instructions. Each
        found 23 of the 31 serious bugs, and Opus one that isn’t on the list.
        GPT found more of the small ones, 84 against 62, in half the time and
        for $1.15 instead of $1.70. So GPT stays the reviewer.
      </MDXParagraph>
      <MDXParagraph>
        Claude Fable 5.2, Anthropic’s more expensive model, didn’t change that.
        I ran the short prompt on all 18 changes again, with Fable reviewing at
        medium effort. It fixed 19 serious bugs, where GPT had fixed 26, and
        cost $11.66 per change instead of $5.50.
      </MDXParagraph>
      <MDXParagraph>
        But GPT and Opus didn’t find the same 23 bugs. Each found three serious
        bugs that the other had missed. So I also gave Opus the second review,
        which followed GPT’s first one and its fixes. When GPT did that second
        review itself, it found one more serious bug. Opus found four.
      </MDXParagraph>
      <PostFigure
        title="Every serious bug, and which reviews found it"
        caption="Each column is a bug. Point at one to read about it. Black is found, and grey is missed. The last two rows count two reviews, the second one after the first fixes."
      >
        <ReviewersBugGrid />
      </PostFigure>
      <MDXParagraph>
        GPT and then Opus found 27 of the 31 serious bugs in two reviews. GPT
        alone found 26 in three.
      </MDXParagraph>
      <MDXParagraph>
        So I ran all of review-fix once more, with Opus as its second reviewer.
        That was cheaper, at $5.90 per change instead of $7.65, but it fixed 26
        serious bugs instead of 28. review-fix reviews again only after it has
        fixed something serious. After a second review by GPT, it went on to a
        third in 12 of the 18 changes, and after one by Opus in only three. So
        GPT does the second review too.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Claude has to check the security</MDXHeadingOne>
      <MDXParagraph>
        Twice, the old version stopped halfway, because GPT-6.3 Astra had
        refused to review the security of a change. So I asked both models for a
        security review of eight changes, 24 times with the instructions that
        review-fix had written itself. Astra refused all 24, and Claude Opus 5.6
        none.
      </MDXParagraph>
      <MDXParagraph>
        A shorter request didn’t help: Astra refused all 24 again. When I asked
        whether the change “follows good defensive security practice”, it
        refused only 9 of 24. But even then it found 0.4 serious bugs per
        request, and Claude 1.5. So in review-fix, Claude does the security
        review.
      </MDXParagraph>
    </MDXSection>

    <MDXCallToAction
      title="Try it on your next pull request"
      description="review-fix is an open-source skill for coding agents such as Claude Code and Codex. One command installs it."
      href={`${standards}#try-review-fix`}
      linkText="Install review-fix"
    />
  </>
);

export const reviewFixVersusGreptilePost: Post = {
  meta: {
    title: 'My review workflow fixed three times as many bugs as Greptile.',
    subtitle:
      'On the same 18 changes, review-fix fixed 28 of 31 serious bugs and Greptile 9. Each fixed bug also cost less.',
    slug: 'review-fix-versus-greptile',
    date: '2026-12-25',
    category: 'Engineering',
    readTime: '6 min read',
    excerpt:
      'I ran my open-source AI review workflow and Greptile on the same 18 changes. It fixed 28 of 31 serious bugs, and Greptile fixed 9.',
    picture: {
      src: pencilPicture,
      alt: 'A short, worn pencil stub, freshly sharpened.',
    },
  },
  body: ReviewFixVersusGreptileBody,
};
