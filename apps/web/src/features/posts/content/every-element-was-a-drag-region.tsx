import type { ReactNode } from 'react';
import { MDXSection } from '@/shared/content/presentation/components/mdx-layout-components';
import {
  MDXAnchor,
  MDXHeadingOne,
  MDXListItem,
  MDXParagraph,
  MDXStrong,
  MDXUnorderedList,
} from '@/shared/content/presentation/components/mdx-markdown-elements';
import { FigureNumbers, PostFigure } from './figures/post-figure';
import stopwatchPicture from './images/every-element-was-a-drag-region-object.jpg';
import type { Post } from './post-meta';

const upstream = 'https://github.com/super-productivity/super-productivity';
const series = `${upstream}/issues/11102`;
const wrongFix = `${upstream}/pull/10507`;
const flowtimeFix = `${upstream}/pull/10519`;
const dueDateFix = `${upstream}/pull/11103`;
const trackingTickFix = `${upstream}/pull/11104`;
const taskRowFix = `${upstream}/pull/11105`;
const dragRegionFix = `${upstream}/pull/11106`;
const archiveFix = `${upstream}/pull/11107`;
const metricsFix = `${upstream}/pull/11108`;
const hiddenWindowChange = `${upstream}/pull/11193`;
const release = `${upstream}/releases/tag/v20.3.2`;

const cpuAfter = [
  { value: '0.70%', label: 'with 5,000 tasks, down from 33.2%' },
  { value: '0.27%', label: 'with 200 tasks, down from 2.89%' },
  { value: '0.23%', label: 'with 20 tasks, down from 1.32%' },
] as const;

const EveryElementWasADragRegionBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        I track my working day in{' '}
        <MDXAnchor href={upstream}>Super Productivity</MDXAnchor>, an
        open-source to-do list and time tracker built with Angular and Electron.
        In October, the copy on my laptop used{' '}
        <MDXAnchor href={wrongFix}>about 29% of one CPU core</MDXAnchor> while
        it tracked a task with its window open. So I sent performance fixes
        upstream. The first one was wrong.
      </MDXParagraph>
      <MDXParagraph>
        Coding agents wrote the fixes and ran the measurements. Every change
        went through a review round in my fork before I sent it upstream.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>
        My first fix was for an animation that never ran
      </MDXHeadingOne>
      <MDXParagraph>
        The 29% fell to about 6% when I turned on the app’s setting that
        disables animations. An agent blamed the circle behind the play button,
        which pulses for as long as a task is tracked. It made the circle pulse
        once every 30 seconds instead, measured 5.3% before and 1.7% after, and
        I opened that as <MDXAnchor href={wrongFix}>a pull request</MDXAnchor>{' '}
        on October 4.
      </MDXParagraph>
      <MDXParagraph>
        Within an hour, the maintainer’s automated review asked which layout I
        had measured, because the app’s header hides that circle. It was right.
        The header has hidden it with display: none since version 18.16.0, and a
        hidden element runs no animation. The benchmark had mounted the play
        button on its own, without the header’s styles.
      </MDXParagraph>
      <MDXParagraph>
        I had opened the pull request without checking that the circle was
        visible in the real app. The frames came from Flowtime, a focus mode I
        had running, whose breathing dot or header ring kept Chromium drawing 60
        frames a second. <MDXAnchor href={flowtimeFix}>Stopping both</MDXAnchor>{' '}
        brought that down to 1 frame a second. From then on I measured
        production builds of the whole app.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Measuring the whole app</MDXHeadingOne>
      <MDXParagraph>
        I ran production desktop builds on Linux, under Xvfb with software
        rendering, and summed the CPU of all the app’s processes from /proc over
        120 seconds. <MDXAnchor href={series}>The test data</MDXAnchor> put 20,
        200 or 5,000 tasks on Today, the app’s list for the current day.
      </MDXParagraph>
      <MDXParagraph>
        With 5,000 tasks, tracking one of them with the window shown took 33.2%
        of a core. With 20 it took 1.32%. Most of that was work that ran every
        second and changed nothing on screen.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Every element was a drag region</MDXHeadingOne>
      <MDXParagraph>
        A frameless Electron window is dragged by the areas that the CSS
        property -webkit-app-region marks as drag. A button inside such an area
        needs no-drag, or clicking it moves the window. The property is
        inherited.
      </MDXParagraph>
      <MDXParagraph>
        Super Productivity’s page styles set no-drag with !important on every
        button and link, and the wrapper around each page set no-drag as well.
        Every element below the wrapper inherited the value, so every element of
        a page became a region of its own. Electron collects all regions after
        each layout. With 5,000 tasks that took about 100 ms, and while a task
        is tracked, the page is laid out every second.
      </MDXParagraph>
      <MDXParagraph>
        <MDXAnchor href={dragRegionFix}>The fix</MDXAnchor> resets the property
        to initial below the wrapper, which leaves one no-drag region for the
        whole page. The value none doesn’t work there, because in Electron 44.7
        it keeps the inherited no-drag. A forced style and layout after a change
        to one node went from 166.6 ms to 21.6 ms. Together with a shorter tray
        menu, it cut CPU with 5,000 tasks by about half.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>The other causes</MDXHeadingOne>
      <MDXUnorderedList>
        <MDXListItem>
          <MDXStrong>The tray menu</MDXStrong> listed every task on Today and
          was rebuilt once a minute. With 5,000 tasks, each rebuild blocked
          Electron’s main process for 0.75 seconds. It{' '}
          <MDXAnchor href={dragRegionFix}>now lists 20</MDXAnchor>, plus the
          running task.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>Every row with a due time</MDXStrong> worked out its
          overdue color every second. With 1,000 such rows and nothing tracked,
          Angular checked 61,610 components a minute, and{' '}
          <MDXAnchor href={dueDateFix}>now 1,019</MDXAnchor>.
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>The time-tracking reducer</MDXStrong> rebuilt its project
          and tag maps on every one-second tick, although it stores minutes, so
          59 of 60 ticks produced an equal state.{' '}
          <MDXAnchor href={trackingTickFix}>It now keeps the old one</MDXAnchor>
          .
        </MDXListItem>
        <MDXListItem>
          <MDXStrong>Each task row</MDXStrong> subscribed to the store three
          times. At 10,000 tasks, adding one task updated 6,001 rows, and{' '}
          <MDXAnchor href={taskRowFix}>now 1</MDXAnchor>.
        </MDXListItem>
      </MDXUnorderedList>
      <MDXParagraph>
        Two smaller fixes cover{' '}
        <MDXAnchor href={archiveFix}>startup with a large archive</MDXAnchor>{' '}
        and <MDXAnchor href={metricsFix}>charts redrawn every second</MDXAnchor>
        .
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>The result</MDXHeadingOne>
      <PostFigure
        title="CPU while tracking a task, with all six fixes"
        caption={
          <>
            Share of one core, summed over all of the app’s processes, with the
            window shown. Production builds on Linux with software rendering,
            120 seconds per run.{' '}
            <MDXAnchor href={series}>The measurements</MDXAnchor>.
          </>
        }
      >
        <FigureNumbers numbers={cpuAfter} />
      </PostFigure>
      <MDXParagraph>
        A day with 5,000 tasks is a stress test, not a normal day. With 20
        tasks, the app now uses a quarter of a percent of a core instead of
        1.3%, which still matters on a laptop that tracks time all day.
      </MDXParagraph>
      <MDXParagraph>
        The October measurement also included a change for hidden windows that
        is <MDXAnchor href={hiddenWindowChange}>still open</MDXAnchor>. It makes
        no difference while the window is shown, so I only give those numbers.
        The maintainer merged the six fixes between October 27 and December 3,
        and since <MDXAnchor href={release}>version 20.3.2</MDXAnchor> all of
        them are in the released app.
      </MDXParagraph>
      <MDXParagraph>
        I found the largest cause only after I stopped measuring the part I
        suspected and measured the whole app.
      </MDXParagraph>
    </MDXSection>
  </>
);

export const everyElementWasADragRegionPost: Post = {
  meta: {
    title:
      'An inherited CSS property made every element of an Electron app a drag region.',
    subtitle:
      'With 5,000 tasks in Super Productivity, that cost about 100 ms on every layout. With five other fixes, CPU while tracking fell from 33% of a core to 0.7%.',
    slug: 'every-element-was-a-drag-region',
    date: '2026-12-28',
    category: 'Engineering',
    readTime: '4 min read',
    excerpt:
      'An inherited -webkit-app-region turned every element of Super Productivity’s pages into its own Electron drag region. Six upstream fixes cut CPU while tracking from 33.2% to 0.70% of a core with 5,000 tasks, and from 1.32% to 0.23% with 20.',
    picture: {
      src: stopwatchPicture,
      alt: 'A pocket stopwatch with its back cover open, showing the gears of its movement.',
    },
  },
  body: EveryElementWasADragRegionBody,
};
