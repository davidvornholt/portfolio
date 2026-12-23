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

const ShortPromptBeatMyReviewWorkflowBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        I have a workflow for AI code review called{' '}
        <MDXAnchor href={skill}>review-fix</MDXAnchor>. Its instructions are
        about 900 words long. They say which reviewers to start, what each of
        them looks for, how to sort what they find, and when to stop. In August
        I wrote that it had found{' '}
        <MDXAnchor href="/posts/review-fix-versus-coderabbit">
          15 problems where CodeRabbit found none
        </MDXAnchor>
        .
      </MDXParagraph>
      <MDXParagraph>
        In December I compared it with something I should have tried first: just
        asking.
      </MDXParagraph>
      <MDXCallout>
        Review this pull request with a GPT-6.3 Astra subagent at medium effort
        and fix what’s worth fixing. If you fixed anything, review the whole
        pull request again, not just the fixes. Stop once a review finds nothing
        worth fixing, or after three reviews. Don’t land it.
      </MDXCallout>
      <PostFigure
        title="What the AI has to read, one square per word"
        caption="My workflow includes the instructions that each reviewer gets."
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
        other six, the review had caught something important. AI models had
        written all of them.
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
        Here is every one of those bugs. Seven were fixed by all six. One was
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
          <MDXStrong>It saw less.</MDXStrong> Its reviewers reported 20 of the
          31 serious bugs. The single reviewer of the short prompt reported 26.
          Small bugs weren’t the problem: in the first review, mine found more
          of those. I give each of my reviewers one kind of failure to look for
          and tell it to report nothing else. I can’t prove that this is the
          reason, but it is my first suspect.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It put real bugs aside.</MDXStrong> My workflow sorts each
          finding: fix it now, or open an issue for later. It reported five
          serious bugs that it then didn’t fix, or fixed only in part.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It never looked twice.</MDXStrong> After the first review
          it reads only its own fixes. I tested that rule by itself: the short
          prompt with this one change dropped from 26 bugs to 22. A second look
          at the whole change finds things the first one missed. The chart below
          shows how many.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>It stopped to ask.</MDXStrong> It starts a separate
          security reviewer for risky changes. Twice, GPT-6.3 Astra refused that
          job, and the workflow waited for me to name another model. The short
          prompt never says “security”, and it was never refused.
        </MDXListItem>
      </MDXUnorderedList>
      <PostFigure
        title="New bugs found in the first, second and third review"
        caption="Serious and small bugs in all 18 changes. Problems that a fix had caused are not counted. The two short prompts share their first review. Only one run of review-fix got to a third."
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
      <MDXHeadingOne>More effort helps less than I expected</MDXHeadingOne>
      <MDXParagraph>
        High effort cost twice as much as medium and fixed no more serious bugs.
        It did fix more small ones, and it also claimed twice as many problems
        that weren’t real. Extra-high effort fixed three more serious bugs than
        medium. It took 40 minutes instead of 15 and cost more than three times
        as much. Three bugs in single runs can also be luck.
      </MDXParagraph>
      <PostFigure
        title="Serious bugs fixed, by price"
        caption="Higher is better, and further left is cheaper. The line joins the short prompt at its three efforts."
      >
        <ReviewPriceChart />
      </PostFigure>
      <MDXParagraph>
        When I{' '}
        <MDXAnchor href="/posts/cheap-ai-code-reviews">
          settled on medium in September
        </MDXAnchor>
        , I wrote that it was a choice and not a result. Now it is closer to a
        result.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Greptile</MDXHeadingOne>
      <MDXParagraph>
        Greptile started all this. It can now run on a ChatGPT subscription, and
        I wondered whether it could replace my workflow. I gave Claude the same
        short prompt with Greptile as the reviewer, in its standard setup. It
        was the cheapest of the six and fixed 9 of the 31 serious bugs. On five
        large changes I also tried the more expensive Plus tier. It fixed 6 of
        20 there, Base fixed 5, and the short prompt 16.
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
      <MDXHeadingOne>What this does not show</MDXHeadingOne>
      <MDXUnorderedList>
        <MDXListItem>
          Each approach ran once per change. The gap between my workflow and the
          short prompt is too wide and too regular for chance. The smaller gaps
          may not be.
        </MDXListItem>
        <MDXListItem>
          I chose twelve changes because a bug had slipped through, and
          review-fix was my reviewer. That counts against it. Without the nine
          serious bugs that slipped through, it is still 14 against 19, out of
          22.
        </MDXListItem>
        <MDXListItem>
          The judge was the same model that led the runs and made the fixes. It
          may share their blind spots. And 31 is the number of serious bugs that
          somebody found, not the number there are.
        </MDXListItem>
        <MDXListItem>
          These are my repositories, mostly TypeScript, and changes written by
          AI. Your code may behave differently.
        </MDXListItem>
      </MDXUnorderedList>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>What I’m changing</MDXHeadingOne>
      <MDXParagraph>
        I’m rewriting review-fix around the short prompt. Two things it did well
        stay: it cuts comments and documentation that nobody needs, and it
        leaves a table of what was found, how serious it was, and what became of
        it. Before the new version replaces the old one, it has to do these 18
        changes too.
      </MDXParagraph>
      <MDXParagraph>
        The 15 to 0 against CodeRabbit made me trust those 900 words. But it
        only showed that they beat CodeRabbit on two changes. I had never
        compared them with leaving them out.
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
