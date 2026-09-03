// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { ContactLinks } from '../components/ContactLinks';

afterEach(cleanup);

describe('ContactLinks', () => {
  it('keeps all three contact icons visible when messenger URLs are not confirmed', () => {
    render(<ContactLinks phone="+7 (999) 965-17-77" telegramUrl={null} maxUrl={null} />);

    expect(screen.getByRole('link', { name: 'Позвонить' }).getAttribute('href')).toBe('tel:+79999651777');
    expect(screen.getByLabelText('Telegram: ссылка уточняется')).not.toBeNull();
    expect(screen.getByLabelText('Max: ссылка уточняется')).not.toBeNull();
  });
});
