import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PillGroup } from './PillGroup';

const SAMPLE_OPTIONS = [
  { value: 'all', label: '全部', count: 42 },
  { value: 'review', label: '待复盘', count: 12 },
  { value: 'mastered', label: '已掌握', count: 30 },
] as const;

const meta = {
  title: 'Components/PillGroup',
  component: PillGroup,
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
  },
} satisfies Meta<typeof PillGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  args: {
    options: SAMPLE_OPTIONS,
    value: 'all',
    size: 'md',
    onChange: () => {},
  },
  render: (args) => {
    const [selected, setSelected] = useState(args.value);
    return (
      <PillGroup
        {...args}
        value={selected}
        onChange={(next) => setSelected(next)}
      />
    );
  },
};

export const Small: Story = {
  args: {
    options: [
      { value: '7d', label: '7D' },
      { value: '30d', label: '30D' },
      { value: '90d', label: '90D' },
    ],
    value: '7d',
    size: 'sm',
    onChange: () => {},
  },
  render: (args) => {
    const [selected, setSelected] = useState(args.value);
    return (
      <PillGroup
        {...args}
        value={selected}
        onChange={(next) => setSelected(next)}
      />
    );
  },
};
