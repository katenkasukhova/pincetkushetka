import './globals.css';
import type { Metadata } from 'next';

const title = 'Студия эстетики «Пинцет и кушетка»';
const description = 'Студия эстетики: брови и ресницы. Онлайн-запись через ДИКИДИ.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    type: 'website',
    locale: 'ru_RU',
  },
  twitter: {
    card: 'summary',
    title,
    description,
  },
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="ru"><body>{children}</body></html>; }
