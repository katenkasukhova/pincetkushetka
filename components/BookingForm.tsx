'use client';

import { FormEvent, useState } from 'react';

import type { PriceCategory } from '../src/data/prices';
import styles from './BookingForm.module.css';

type Master = {
  id: string;
  name: string;
  specialization: string;
};

type FormValues = {
  name: string;
  phone: string;
  master: string;
  procedure: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const dariaLabels: Record<string, string> = {
  'Визажист': 'визажист',
  'LAMI MASTER': 'ламинирование',
};

const getMasterLabel = (master: Master) => master.name === 'Дарья'
  ? `${master.name} — ${dariaLabels[master.specialization]}`
  : master.name;

export function BookingForm({ masters, categories, bookingUrl }: { masters: Master[]; categories: readonly PriceCategory[]; bookingUrl: string }) {
  const [values, setValues] = useState<FormValues>({ name: '', phone: '', master: '', procedure: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const orderedMasters = [...masters].sort((left, right) => left.name.localeCompare(right.name, 'ru'));

  const updateValue = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {
      name: values.name.trim() ? undefined : 'Введите имя',
      phone: values.phone.trim() ? undefined : 'Введите телефон',
      master: values.master ? undefined : 'Выберите мастера',
      procedure: values.procedure ? undefined : 'Выберите процедуру',
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;
    window.open(bookingUrl, '_self');
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="booking-name">Ваше имя</label>
          <input id="booking-name" type="text" placeholder="Имя" value={values.name} onChange={(event) => updateValue('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'booking-name-error' : undefined} />
          {errors.name && <p id="booking-name-error" role="alert">{errors.name}</p>}
        </div>
        <div className={styles.field}>
          <label htmlFor="booking-phone">Телефон</label>
          <input id="booking-phone" type="tel" placeholder="+7 (___) ___-__-__" value={values.phone} onChange={(event) => updateValue('phone', event.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'booking-phone-error' : undefined} />
          {errors.phone && <p id="booking-phone-error" role="alert">{errors.phone}</p>}
        </div>
        <div className={styles.field}>
          <label htmlFor="booking-master">Мастер</label>
          <select id="booking-master" value={values.master} onChange={(event) => updateValue('master', event.target.value)} aria-invalid={Boolean(errors.master)} aria-describedby={errors.master ? 'booking-master-error' : undefined}>
            <option value="">Выберите мастера</option>
            {orderedMasters.map((master) => <option key={master.id} value={master.id}>{getMasterLabel(master)}</option>)}
          </select>
          {errors.master && <p id="booking-master-error" role="alert">{errors.master}</p>}
        </div>
        <div className={styles.field}>
          <label htmlFor="booking-procedure">Процедура</label>
          <select id="booking-procedure" value={values.procedure} onChange={(event) => updateValue('procedure', event.target.value)} aria-invalid={Boolean(errors.procedure)} aria-describedby={errors.procedure ? 'booking-procedure-error' : undefined}>
            <option value="">Выберите процедуру</option>
            {categories.map((category) => <optgroup key={category.title} label={category.title}>{category.services.map(([service]) => <option key={service} value={`${category.title}::${service}`}>{service}</option>)}</optgroup>)}
          </select>
          {errors.procedure && <p id="booking-procedure-error" role="alert">{errors.procedure}</p>}
        </div>
      </div>
      <button className={styles.submit} type="submit">Перейти к записи</button>
      <p className={styles.note}>После выбора мы перенаправим вас в DIKIDI для подтверждения времени.</p>
    </form>
  );
}
