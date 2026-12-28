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
import { TaskCpuChart } from './figures/task-cpu-chart';
import stopwatchPicture from './images/why-an-electron-app-kept-my-cpu-busy-object.jpg';
import type { Post } from './post-meta';

const upstream = 'https://github.com/super-productivity/super-productivity';
const series = `${upstream}/issues/11102`;
const flowtimeFix = `${upstream}/pull/10519`;
const dragRegionFix = `${upstream}/pull/11106`;
const hiddenWindowChange = `${upstream}/pull/11193`;
const release = `${upstream}/releases/tag/v20.3.2`;

const ElectronAppCpuBody = (): ReactNode => (
  <>
    <MDXSection>
      <MDXParagraph>
        My time tracker, the open-source app{' '}
        <MDXAnchor href={upstream}>Super Productivity</MDXAnchor>, used about
        29% of a CPU core on my laptop while a timer was running. I had AI
        agents find out why. Their fixes are now part of the app, in{' '}
        <MDXAnchor href={release}>version 20.3.2</MDXAnchor>.
      </MDXParagraph>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>One small animation</MDXHeadingOne>
      <MDXParagraph>
        With animations turned off in the settings, the app used about 6%
        instead of 29%. An agent called document.getAnimations() in the running
        app to list the active ones. There was one, from a focus mode called
        Flowtime: a pulsing dot while the mode fills the window, and a pulsing
        ring in the header otherwise. It made the app draw 60 frames a second
        for as long as a session ran.
      </MDXParagraph>
      <MDXParagraph>
        <MDXAnchor href={flowtimeFix}>With the fix</MDXAnchor>, the dot pulses
        three times and then rests, and the ring stands still.
      </MDXParagraph>
      <PostFigure
        title="What the app draws in one second of Flowtime"
        caption="CPU is the share of one core. The benchmark ran on my desktop computer, so I have no new number for the laptop."
      >
        <FramesFigure />
      </PostFigure>
    </MDXSection>

    <MDXSection>
      <MDXHeadingOne>Every element was a region of its own</MDXHeadingOne>
      <MDXParagraph>
        Then the agents measured the app without Flowtime. To see which work
        grows with the task list, they filled it with 5,000 made-up tasks. In
        that test, about half of the CPU use came from one CSS property.
      </MDXParagraph>
      <MDXParagraph>
        In Electron, -webkit-app-region: no-drag marks a part of the page that
        doesn’t move the window when you drag it. Elements inherit the property.
        The app had set it on the wrapper around each page, so every element
        inside became a separate region, and Electron collects all of them after
        each layout.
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
        came out of these measurements.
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
        With 20 tasks, all six together save about one percent of a core. The
        fix for the one small animation saved more than six percent.
      </MDXParagraph>
    </MDXSection>
  </>
);

export const electronAppCpuPost: Post = {
  meta: {
    title: 'AI agents found out why an Electron app kept my CPU busy.',
    subtitle:
      'One small animation made it draw 60 frames a second, and one CSS property cost more with every task on the list.',
    slug: 'why-an-electron-app-kept-my-cpu-busy',
    date: '2026-12-28',
    category: 'Engineering',
    readTime: '2 min read',
    excerpt:
      'I had AI agents measure an open-source time tracker that kept my CPU busy. They found an animation that drew 60 frames a second and a CSS property that cost more with every task on the list.',
    picture: {
      src: stopwatchPicture,
      alt: 'A pocket stopwatch with its back cover open, showing the gears of its movement.',
    },
  },
  body: ElectronAppCpuBody,
};
