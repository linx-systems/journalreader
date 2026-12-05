import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TimeRangePicker } from '../TimeRangePicker';
import { useFilterStore } from '../../../stores/filterStore';

function openCustom() {
  render(<TimeRangePicker />);
  fireEvent.click(screen.getByRole('button', { name: /Custom/ }));
}

describe('TimeRangePicker custom range', () => {
  beforeEach(() => {
    useFilterStore.getState().resetFilter();
  });

  afterEach(() => {
    cleanup();
  });

  it('clears until and boot keys when only From is set', () => {
    useFilterStore.getState().setFilter({ until: '2024-01-01T10:00', bootOffset: 0, bootId: 'b' });
    openCustom();

    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2024-01-01T08:00' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    const { filter } = useFilterStore.getState();
    expect(filter.since).toBe('2024-01-01T08:00');
    expect(filter.until).toBeUndefined();
    expect(filter.bootOffset).toBeUndefined();
    expect(filter.bootId).toBeUndefined();
  });

  it('clears since when only To is set', () => {
    openCustom();

    fireEvent.change(screen.getByLabelText('From'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2024-01-01T09:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    const { filter } = useFilterStore.getState();
    expect(filter.since).toBeUndefined();
    expect(filter.until).toBe('2024-01-01T09:00');
  });

  it('rejects a range where From is after To and keeps the filter', () => {
    openCustom();
    const before = useFilterStore.getState().filter;

    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2024-01-02T08:00' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2024-01-01T08:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(screen.getByRole('alert')).toHaveTextContent('"From" must be before or equal to "To"');
    expect(useFilterStore.getState().filter).toEqual(before);

    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2024-01-03T08:00' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
