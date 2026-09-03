// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Home from '../app/page';

afterEach(cleanup);

describe('Форма предварительного выбора записи', () => {
  it('показывает обязательные поля и получает мастеров и процедуры из текущих данных', () => {
    render(<Home />);

    expect(screen.getByLabelText('Ваше имя')).not.toBeNull();
    expect(screen.getByLabelText('Телефон')).not.toBeNull();
    expect(screen.getByLabelText('Мастер')).not.toBeNull();
    expect(screen.getByLabelText('Процедура')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Дарья — визажист' })).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Дарья — ламинирование' })).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Эффект Маскара' })).not.toBeNull();
  });

  it('объясняет следующий шаг перед вертикальной формой записи', () => {
    render(<Home />);

    expect(screen.getByText('Не знаете, с чего начать? Выберите мастера и процедуру, а дальше останется только подобрать удобное время в DIKIDI.')).not.toBeNull();
    expect(screen.getByText('Если сомневаетесь в выборе, мастер поможет уточнить детали перед записью.')).not.toBeNull();

    const form = screen.getByRole('button', { name: 'Перейти к записи' }).closest('form');
    expect(form).not.toBeNull();
    expect(Array.from(form!.querySelectorAll('input, select')).map((field) => field.id)).toEqual([
      'booking-name',
      'booking-phone',
      'booking-master',
      'booking-procedure',
    ]);
  });

  it('показывает короткие ошибки, если пользователь не заполнил обязательные поля', () => {
    render(<Home />);

    fireEvent.click(screen.getByRole('button', { name: 'Перейти к записи' }));

    expect(screen.getAllByRole('alert').map((alert) => alert.textContent)).toEqual([
      'Введите имя',
      'Введите телефон',
      'Выберите мастера',
      'Выберите процедуру',
    ]);
  });

  it('после заполнения переводит пользователя на подтверждённую страницу ДИКИДИ', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(<Home />);

    fireEvent.change(screen.getByLabelText('Ваше имя'), { target: { value: 'Александра' } });
    fireEvent.change(screen.getByLabelText('Телефон'), { target: { value: '+7 (999) 000-00-00' } });
    fireEvent.change(screen.getByLabelText('Мастер'), { target: { value: '3762851' } });
    fireEvent.change(screen.getByLabelText('Процедура'), { target: { value: 'Наращивание ресниц::Эффект Маскара' } });
    const submit = screen.getByRole('button', { name: 'Перейти к записи' });
    expect(submit.textContent).toBe('Перейти к записи');
    fireEvent.click(submit);

    expect(open).toHaveBeenCalledWith('https://dikidi.net/ru/profile/pincetkushetka_1714808', '_self');
    open.mockRestore();
  });
});
