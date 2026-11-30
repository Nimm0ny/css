import type { Meta, StoryObj } from '@storybook/react-vite';
import { Surface } from './Surface';

const meta = {
  title: 'Primitives/Surface',
  component: Surface,
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['L0', 'L1', 'L2', 'sunken'],
    },
    padding: {
      control: 'inline-radio',
      options: ['none', 'sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof Surface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tone: 'L2',
    padding: 'md',
    children: 'Elevated L2 Surface Card',
  },
};

export const Hierarchy: Story = {
  args: {
    children: null,
  },
  render: () => (
    <Surface tone="L0" padding="lg" style={{ display: 'grid', gap: '16px', maxWidth: '520px' }}>
      <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
        L0 Canvas Background
      </div>
      <Surface tone="L1" padding="md" style={{ display: 'grid', gap: '12px' }}>
        <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          L1 Mid Container
        </div>
        <Surface tone="L2" padding="md">
          <div style={{ fontWeight: 600 }}>L2 Foreground Card</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-meta)', marginTop: '4px' }}>
            Primary content lives here with subtle border &amp; shadow.
          </div>
        </Surface>
        <Surface tone="sunken" padding="sm">
          <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            Sunken Tray / Recessed Slot
          </div>
        </Surface>
      </Surface>
    </Surface>
  ),
};
