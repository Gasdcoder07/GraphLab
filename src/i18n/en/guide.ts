import type { Messages } from '../es';

export const guide: Messages['guide'] = {
  open: 'Usage guide',
  openTitle: 'How to use the lab',
  kicker: (i, total) => `Guide · ${i}/${total}`,
  next: 'Next',
  prev: 'Back',
  skip: 'Skip',
  finish: 'Finish',
  stops: {
    context: {
      title: 'Choose a structure',
      body: 'Switch variant or load an example. The canvas updates right away.',
    },
    contextLesson: {
      title: 'Read and try',
      body: 'The theory stays in view. The lab is already set up with the example from the lesson.',
    },
    operate: {
      title: 'Run an operation',
      body: 'Choose the operation, type the value and press Enter. The line below shows what it will do before you run it.',
    },
    operateGraph: {
      title: 'Edit the graph',
      body: 'Choose a mode and act on the canvas: move, add vertices, connect edges or delete.',
    },
    trace: {
      title: 'Step through the trace',
      body: 'Every run is split into steps. Move with ← and →, play with Space.',
    },
    analysis: {
      title: 'Check the analysis',
      body: 'Properties and costs are recomputed on every change. Reopen this guide with the “?” button.',
    },
  },
};
