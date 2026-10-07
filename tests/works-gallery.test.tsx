// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WorksGallery } from '../components/WorksGallery';

afterEach(cleanup);

describe('WorksGallery', () => {
  it.each(['escape', 'button', 'backdrop'])('opens the selected image and closes via %s with focus restored', (method) => {
    document.body.style.overflow = 'auto';
    render(<WorksGallery works={['first.jpg', 'second.jpg']} />);
    const trigger = screen.getByRole('button', { name: 'Увеличить фото 2' });
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Работа студии — фото 2' });
    const close = within(dialog).getByRole('button', { name: 'Закрыть фото' });
    expect(within(dialog).getByRole('img').getAttribute('alt')).toBe('Работа студии — фото 2');
    expect(document.activeElement).toBe(close);
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(close, { key: 'Tab' });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(close);
    fireEvent.click(within(dialog).getByRole('img'));
    expect(screen.queryByRole('dialog')).not.toBeNull();
    if (method === 'escape') fireEvent.keyDown(document, { key: 'Escape' });
    if (method === 'button') fireEvent.click(close);
    if (method === 'backdrop') fireEvent.click(dialog.parentElement!);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('auto');
  });
});
