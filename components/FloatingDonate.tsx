'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HeartIcon } from '@/components/Icons';

export default function FloatingDonate() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;

  return (
    <Link
      href="/get-involved#donate"
      className="fixed bottom-5 left-5 z-50 inline-flex min-h-14 items-center gap-2 rounded-full bg-[#F5B301] px-5 py-3 font-bold text-gray-950 shadow-lg transition-transform hover:scale-105 hover:bg-gold-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-gold/50"
      aria-label="Donate to TePC"
    >
      <HeartIcon className="h-5 w-5" />
      <span>Donate</span>
    </Link>
  );
}
