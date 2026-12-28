import type { ReactNode } from 'react';
import { MDXSection } from '@/shared/content/presentation/components/mdx-layout-components';
import {
  MDXAnchor,
  MDXHeadingOne,
  MDXParagraph,
} from '@/shared/content/presentation/components/mdx-markdown-elements';
import { DragRegionsFigure } from './figures/drag-regions-figure';
import { FramesFigure } from './figures/frames-figure';
import { PostFigure } from './figures/post-figure';
import { PulseCircleFigure } from './figures/pulse-circle-figure';
import { TaskCpuChart } from './figures/task-cpu-chart';
import stopwatchPicture from './images/animation-that-never-runs-object.jpg';
import type { Post } from './post-meta';

const upstream = 'https://github.com/super-productivity/super-productivity';
const series = `${upstream}/issues/11102`;
const wrongFix = `${upstream}/pull/10507`;
const flowtimeFix = `${upstream}/pull/10519`;
const dragRegionFix = `${upstream}/pull/11106`;
const hiddenWindowChange = `${upstream}/pull/11193`;
const release = `${upstream}/releases/tag/v20.3.2`;

const AnimationThatNeverRunsBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        My time tracker, the open-source app{' '}
        <MDXAnchor href={upstream}>Super Productivity</MDXAnchor>, used about
        29% of a CPU core on my laptop. I had an AI agent look for the cause. It
        blamed a circle that pulses behind the pause button, made it pulse less
        often, and measured a clear improvement. I sent{' '}
        <MDXAnchor href={wrongFix}>that fix</MDXAnchor> to the project.
      </MDXParagraph>
      <MDXParagraph>
        An hour later, the maintainer’s own AI review asked which layout I had
        measured, because the app hides that circle. The agent had tested the
        button on its own, without the header that hides it.
      </MDXParagraph>
      <PostFigure
        title="The same button, twice"
        caption="Redrawn, with a larger circle than the real one."
      >
        <PulseCircleFigure />
      </PostFigure>
      <MDXParagraph>
        I hadn’t checked that before I took up a maintainer’s time. I closed the
        pull request the same day.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>The animation that did run</MDXHeadingOne>
      <MDXParagraph>
        This time the agent asked the running app which animations were active.
        There was one, in a focus mode called Flowtime, and it made the app draw
        60 frames a second.{' '}
        <MDXAnchor href={flowtimeFix}>The second fix</MDXAnchor> was merged the
        same day.
      </MDXParagraph>
      <PostFigure
        title="What the app draws in one second of Flowtime"
        caption="CPU is the share of one core. The benchmark ran on my desktop computer, so I have no new number for the laptop."
      >
        <FramesFigure />
      </PostFigure>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Every element was a drag region</MDXHeadingOne>
      <MDXParagraph>
        Then I had agents measure the whole app without Flowtime. In a test with
        5,000 tasks, about half of the CPU use came from one CSS property.
      </MDXParagraph>
      <MDXParagraph>
        In Electron, -webkit-app-region: no-drag marks a part of the page that
        doesn’t move the window when you drag it. Elements inherit the property.
        The app had set it on the wrapper around each page, so every element
        inside became a region of its own, and Electron collects all of them
        after each layout.
      </MDXParagraph>
      <PostFigure
        title="Each outline is one region"
        caption={
          <>
            A simplified page.{' '}
            <MDXAnchor href={dragRegionFix}>The fix</MDXAnchor> sets the
            property back to initial on the wrapper’s direct children.
          </>
        }
      >
        <DragRegionsFigure />
      </PostFigure>
      <MDXParagraph>
        If you set no-drag on a large container in your own Electron app, you
        may have the same problem.
      </MDXParagraph>
      <MDXParagraph>
        This was one of <MDXAnchor href={series}>six changes</MDXAnchor> that
        are now in <MDXAnchor href={release}>version 20.3.2</MDXAnchor>.
      </MDXParagraph>
      <PostFigure
        title="CPU before and after the six changes"
        caption={
          <>
            Share of one core while tracking a task,{' '}
            <MDXAnchor href={series}>measured</MDXAnchor> for 120 seconds each
            on Linux with software rendering. The build also had{' '}
            <MDXAnchor href={hiddenWindowChange}>
              a change that isn’t merged yet
            </MDXAnchor>
            , which only saves CPU while the window is hidden.
          </>
        }
      >
        <TaskCpuChart />
      </PostFigure>
      <MDXParagraph>
        With 20 tasks, all six together save about one percent of a core. Fixing
        the animation that did run had saved more than six.
      </MDXParagraph>
    </MDXSection>
  </>
);

export const animationThatNeverRunsPost: Post = {
  meta: {
    title:
      'My AI agent optimized an animation that never runs. I sent the fix upstream.',
    subtitle:
      'Its benchmark showed CPU falling from 5.3% to 1.7%. The maintainer’s AI noticed that the app hides the animation.',
    slug: 'animation-that-never-runs',
    date: '2026-12-28',
    category: 'Engineering',
    readTime: '2 min read',
    excerpt:
      'An AI agent measured a large improvement on an animation that the app never shows, and I sent it to an open-source project. Measuring the whole app then led to a CSS property that had made every element an Electron drag region.',
    picture: {
      src: stopwatchPicture,
      alt: 'A pocket stopwatch with its back cover open, showing the gears of its movement.',
    },
  },
  body: AnimationThatNeverRunsBody,
};
