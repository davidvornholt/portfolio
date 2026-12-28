import type { ReactNode } from 'react';
import { MDXSection } from '@/shared/content/presentation/components/mdx-layout-components';
import {
  MDXAnchor,
  MDXHeadingOne,
  MDXParagraph,
} from '@/shared/content/presentation/components/mdx-markdown-elements';
import { FigureNumbers, PostFigure } from './figures/post-figure';
import stopwatchPicture from './images/animation-that-never-runs-object.jpg';
import type { Post } from './post-meta';

const upstream = 'https://github.com/super-productivity/super-productivity';
const series = `${upstream}/issues/11102`;
const wrongFix = `${upstream}/pull/10507`;
const flowtimeFix = `${upstream}/pull/10519`;
const dueDateFix = `${upstream}/pull/11103`;
const dragRegionFix = `${upstream}/pull/11106`;
const hiddenWindowChange = `${upstream}/pull/11193`;
const release = `${upstream}/releases/tag/v20.3.2`;

const cpuAfter = [
  { value: '0.23%', label: 'with 20 tasks, down from 1.32%' },
  { value: '0.27%', label: 'with 200 tasks, down from 2.89%' },
  { value: '0.70%', label: 'with 5,000 tasks, down from 33.2%' },
] as const;

const AnimationThatNeverRunsBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        I track my time with{' '}
        <MDXAnchor href={upstream}>Super Productivity</MDXAnchor>, an
        open-source Electron app that other people maintain. In October it used
        about 29% of a CPU core on my laptop while a timer was running. With
        animations turned off in its settings, it used about 6%.
      </MDXParagraph>
      <MDXParagraph>
        I had an AI agent look for the cause. It blamed the circle that pulses
        behind the play button, and changed it to pulse once every 30 seconds
        instead of all the time. In its benchmark, CPU fell from 5.3% to 1.7%.
        On October 4, I sent{' '}
        <MDXAnchor href={wrongFix}>the fix with those numbers</MDXAnchor> to the
        project.
      </MDXParagraph>
      <MDXParagraph>
        An hour later, the maintainer’s own AI review asked which layout I had
        measured, because the app’s header hides that circle. It was right. The
        circle had been hidden since version 18.16.0, and a browser doesn’t run
        animations on a hidden element. The benchmark had loaded the play button
        on its own, without the header’s styles. There the circle was visible,
        so the numbers were real, but nobody uses the button that way.
      </MDXParagraph>
      <MDXParagraph>
        I hadn’t checked whether the circle was visible in the app before I took
        up a maintainer’s time with it. I closed the pull request the same day.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>The animation that did run</MDXHeadingOne>
      <MDXParagraph>
        This time the agent asked the running app which animations were active.
        There was one, and it belonged to Flowtime, a focus mode. Either a
        breathing dot or a pulsing ring was always on screen, and each made the
        app draw 60 frames a second. That explains why turning animations off
        had helped so much.
      </MDXParagraph>
      <MDXParagraph>
        <MDXAnchor href={flowtimeFix}>The second fix</MDXAnchor> brought it down
        to 1 frame a second, and CPU in the new benchmark from about 7.5% to 1%.
        It was merged the same day. The benchmark ran on my desktop computer, so
        I have no new number for the laptop.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Every element was a drag region</MDXHeadingOne>
      <MDXParagraph>
        After that, I had agents measure the whole desktop app while it tracked
        a task without Flowtime. With 20 tasks on the day’s list, it used 1.32%
        of a core. To see what grows with the list, they also tried 5,000
        made-up tasks, and that took 33.2%.
      </MDXParagraph>
      <MDXParagraph>
        About half of the 33.2% came from one CSS property. In Electron,
        -webkit-app-region says which parts of a page drag the window when you
        pull on them, and which don’t. Elements inherit it from the element
        around them. The app had set it to no-drag on the wrapper around each
        page, so every element inside became a region of its own, and Electron
        collects all of these regions after each layout. With 5,000 tasks, one
        layout took 167 ms, and there was one every second.
      </MDXParagraph>
      <MDXParagraph>
        <MDXAnchor href={dragRegionFix}>The fix</MDXAnchor> sets the property
        back to initial on the wrapper’s direct children. The wrapper stays one
        large no-drag region, and the elements inside no longer have their own.
        A layout now takes 22 ms. If you set no-drag on a large container in
        your own Electron app, you may have the same problem.
      </MDXParagraph>
      <MDXParagraph>
        This was one of <MDXAnchor href={series}>six pull requests</MDXAnchor>{' '}
        that came out of these measurements. Another stopped every task with a
        due time from{' '}
        <MDXAnchor href={dueDateFix}>
          working out once a second whether it was overdue
        </MDXAnchor>
        , even when it already was. All six are in{' '}
        <MDXAnchor href={release}>version 20.3.2</MDXAnchor>.
      </MDXParagraph>
      <PostFigure
        title="CPU while tracking a task, after the six fixes"
        caption={
          <>
            Share of one core, for all of the app’s processes together, with the
            window shown. <MDXAnchor href={series}>Measured</MDXAnchor> for 120
            seconds each on Linux, with software rendering. The build also had{' '}
            <MDXAnchor href={hiddenWindowChange}>
              a change that isn’t merged yet
            </MDXAnchor>
            , which only saves CPU while the window is hidden.
          </>
        }
      >
        <FigureNumbers numbers={cpuAfter} />
      </PostFigure>
      <MDXParagraph>
        Nobody has 5,000 tasks in a day. With 20, all six together save about
        one percent of a core, so the change that helped me most is still the
        one to the animation that did run.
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
    readTime: '3 min read',
    excerpt:
      'An AI agent measured a large improvement on an animation that the app never shows, and I sent it to an open-source project. Measuring the whole app then led to a CSS property that had made every element an Electron drag region.',
    picture: {
      src: stopwatchPicture,
      alt: 'A pocket stopwatch with its back cover open, showing the gears of its movement.',
    },
  },
  body: AnimationThatNeverRunsBody,
};
