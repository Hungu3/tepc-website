import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const currencies = new Set(['TZS', 'USD', 'EUR', 'GBP']);
const designations = new Set(['where_most_needed', 'programme', 'project']);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'A valid JSON body is required.' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'A valid notification is required.' }, { status: 400 });
  }

  const { name, email, amount, currency, designation, transaction_reference, website } = body as Record<string, unknown>;
  if (typeof website === 'string' && website.length > 0) {
    return NextResponse.json({ error: 'Invalid notification.' }, { status: 400 });
  }

  const numericAmount = typeof amount === 'string' ? Number(amount) : NaN;
  if (
    typeof name !== 'string' || name.trim().length === 0 || name.length > 200 ||
    typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 1000000000 ||
    typeof currency !== 'string' || !currencies.has(currency) ||
    typeof designation !== 'string' || !designations.has(designation) ||
    typeof transaction_reference !== 'string' || transaction_reference.trim().length === 0 || transaction_reference.length > 200
  ) {
    return NextResponse.json({ error: 'Please provide valid donation notification details.' }, { status: 400 });
  }

  const { error } = await createClient().from('donation_notifications').insert({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    amount: numericAmount,
    currency,
    designation,
    transaction_reference: transaction_reference.trim(),
  });

  if (error) {
    console.error('Unable to save donation notification:', error.message);
    return NextResponse.json({ error: 'Unable to save your donation notification.' }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
