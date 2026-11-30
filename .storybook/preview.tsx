import type { Preview } from '@storybook/react-vite';
import '../src/styles/index.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'OKLCH 3-theme switcher (light / paper / dark)',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'paper', title: 'Paper' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    (Story, context) => {
      const theme = (context.globals.theme as string) || 'light';
      return (
        <div
          data-theme={theme}
          style={{
            minHeight: '100%',
            padding: '24px',
            background: 'var(--layer-bg)',
            color: 'var(--color-text-primary)',
            fontFamily: 'var(--font-sans)',
            transition: 'background-color 180ms ease, color 180ms ease',
          }}
        >
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: 'fullscreen',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
