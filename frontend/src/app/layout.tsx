import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Apex Terminal — Reservas',
  description: 'Módulo de reservas do terminal de aviação executiva Apex Terminal',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-obsidian text-alabaster antialiased">
        {children}
      </body>
    </html>
  );
}
