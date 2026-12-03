'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';
import { org } from '@/lib/utils';

type DonationType = 'local' | 'international';
type Currency = 'TZS' | 'USD' | 'EUR' | 'GBP';
type Designation = 'where_most_needed' | 'programme' | 'project';
type BankSettingKey =
  | 'nmb_account_name'
  | 'nmb_account_number'
  | 'nmb_swift'
  | 'nmb_bic'
  | 'nmb_bank_address';

const suggestedAmounts = [
  { usd: 10, tzs: 20000 },
  { usd: 25, tzs: 50000 },
  { usd: 50, tzs: 100000 },
  { usd: 100, tzs: 200000 },
];

const designations: { value: Designation; label: 'whereNeeded' | 'programme' | 'project' }[] = [
  { value: 'where_most_needed', label: 'whereNeeded' },
  { value: 'programme', label: 'programme' },
  { value: 'project', label: 'project' },
];

export default function DonationPageClient({
  bankDetails,
}: {
  bankDetails: Record<BankSettingKey, { value_en: string; value_sw: string }>;
}) {
  const { language, t } = useLanguage();
  const [donationType, setDonationType] = useState<DonationType>('local');
  const [currency, setCurrency] = useState<Currency>('TZS');
  const [amount, setAmount] = useState('');
  const [designation, setDesignation] = useState<Designation>('where_most_needed');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [copyStatus, setCopyStatus] = useState<{ key: string; copied: boolean } | null>(null);

  function changeDonationType(type: DonationType) {
    setDonationType(type);
    setCurrency(type === 'local' ? 'TZS' : 'USD');
  }

  function settingValue(key: BankSettingKey) {
    const localizedKey = language === 'sw' ? 'value_sw' : 'value_en';
    return bankDetails[key][localizedKey] || bankDetails[key].value_en || t('donation.notProvided');
  }

  async function copyValue(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus({ key, copied: true });
    } catch {
      setCopyStatus({ key, copied: false });
    }
  }

  async function submitNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('submitting');
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      amount: formData.get('amount'),
      currency: formData.get('currency'),
      designation: formData.get('designation'),
      transaction_reference: formData.get('transaction_reference'),
      website: formData.get('website'),
    };

    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        setStatus('error');
        return;
      }
      form.reset();
      setAmount('');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white';
  const accountName = settingValue('nmb_account_name');
  const accountNumber = settingValue('nmb_account_number');
  const swift = settingValue('nmb_swift');
  const bic = settingValue('nmb_bic');
  const bankAddress = settingValue('nmb_bank_address');

  function detail(label: string, value: string, copyKey?: string): ReactNode {
    return (
      <div className="flex min-w-0 items-center justify-between gap-3 border-b border-gray-200 py-3 last:border-b-0 dark:border-gray-700">
        <div className="min-w-0">
          <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
          <dd className="break-words font-semibold text-gray-900 dark:text-white">{value}</dd>
        </div>
        {copyKey && value !== t('donation.notProvided') && (
          <button
            type="button"
            onClick={() => void copyValue(copyKey, value)}
            className="shrink-0 rounded-lg border border-primary px-3 py-1.5 text-sm font-semibold text-primary hover:bg-green-50 dark:text-green-300 dark:hover:bg-gray-800"
          >
            {copyStatus?.key === copyKey
              ? copyStatus.copied
                ? t('donation.copied')
                : t('donation.copyError')
              : t('donation.copy')}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <section className="relative isolate overflow-hidden bg-primary-dark text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=2000&q=85")',
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gray-950/65" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-gold">TePC – Tanzania</p>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight sm:text-5xl">
            {t('donation.title')}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-green-50">
            {t('donation.subtitle')}
          </p>
          <p className="mt-3 max-w-2xl text-green-50">{t('donation.intro')}</p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <section aria-labelledby="bank-details-heading" className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-8">
          <h2 id="bank-details-heading" className="text-2xl font-bold text-primary-dark dark:text-green-300">
            {donationType === 'local' ? t('donation.localDetails') : t('donation.internationalDetails')}
          </h2>
          <div className="mt-5 inline-flex w-full rounded-xl bg-gray-100 p-1 dark:bg-gray-800" role="tablist" aria-label="Donation type">
            {(['local', 'international'] as const).map((type) => (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={donationType === type}
                onClick={() => changeDonationType(type)}
                className={`flex-1 rounded-lg px-3 py-3 text-sm font-semibold transition-colors sm:text-base ${
                  donationType === type
                    ? 'bg-primary text-white shadow'
                    : 'text-gray-700 hover:bg-white dark:text-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {type === 'local' ? t('donation.localTab') : t('donation.internationalTab')}
              </button>
            ))}
          </div>
          <dl className="mt-5 divide-y divide-gray-200 dark:divide-gray-700">
            {donationType === 'local' ? (
              <>
                {detail(t('donation.accountName'), accountName)}
                {detail(t('donation.bankName'), t('donation.localBank'))}
                {detail(t('donation.accountNumber'), accountNumber, 'account-number')}
                {detail(t('donation.currency'), 'TZS')}
              </>
            ) : (
              <>
                {detail(t('donation.beneficiaryName'), accountName)}
                {detail(t('donation.bankName'), t('donation.internationalBank'))}
                {detail(t('donation.swift'), swift, 'swift')}
                {detail(t('donation.bic'), bic, 'bic')}
                {detail(t('donation.accountNumber'), accountNumber, 'account-number')}
                {detail(t('donation.currency'), 'USD / EUR / GBP')}
                {detail(t('donation.bankAddress'), bankAddress)}
              </>
            )}
          </dl>
        </section>

        <section aria-labelledby="designation-heading" className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-8">
          <h2 id="designation-heading" className="text-2xl font-bold text-primary-dark dark:text-green-300">
            {t('donation.designationHeading')}
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">{t('donation.designationIntro')}</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {designations.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 font-semibold transition-colors ${
                  designation === option.value
                    ? 'border-primary bg-green-50 text-primary-dark dark:bg-gray-800 dark:text-green-300'
                    : 'border-gray-200 hover:border-primary dark:border-gray-700'
                }`}
              >
                <input
                  type="radio"
                  name="designation-choice"
                  value={option.value}
                  checked={designation === option.value}
                  onChange={() => setDesignation(option.value)}
                  className="h-4 w-4 accent-primary"
                />
                {t(`donation.${option.label}`)}
              </label>
            ))}
          </div>
        </section>

        <section aria-labelledby="suggested-heading" className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-8">
          <h2 id="suggested-heading" className="text-2xl font-bold text-primary-dark dark:text-green-300">
            {t('donation.suggestedHeading')}
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">{t('donation.suggestedIntro')}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {suggestedAmounts.map((suggestion) => {
              const selectedAmount = donationType === 'local' ? suggestion.tzs : suggestion.usd;
              const selectedCurrency = donationType === 'local' ? 'TZS' : 'USD';
              const selected =
                amount === String(selectedAmount) && currency === selectedCurrency;
              return (
                <button
                  key={suggestion.usd}
                  type="button"
                  onClick={() => {
                    setAmount(String(selectedAmount));
                    setCurrency(selectedCurrency);
                  }}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3 py-4 font-bold transition-colors ${
                    selected
                      ? 'border-primary bg-primary text-white'
                      : 'border-gray-300 text-gray-800 hover:border-primary hover:bg-green-50 dark:border-gray-600 dark:text-white dark:hover:bg-gray-800'
                  }`}
                >
                  ${suggestion.usd} / TZS ${suggestion.tzs.toLocaleString()}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="notify-heading" className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-8">
          <h2 id="notify-heading" className="text-2xl font-bold text-primary-dark dark:text-green-300">
            {t('donation.notifyHeading')}
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">{t('donation.notifyIntro')}</p>
          <form onSubmit={submitNotification} className="mt-6 space-y-5">
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px"
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="donation-name" className="mb-1 block text-sm font-semibold">{t('donation.nameLabel')}</label>
                <input id="donation-name" name="name" required maxLength={200} autoComplete="name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="donation-email" className="mb-1 block text-sm font-semibold">{t('donation.emailLabel')}</label>
                <input id="donation-email" name="email" type="email" required maxLength={254} autoComplete="email" className={inputClass} />
              </div>
              <div>
                <label htmlFor="donation-amount" className="mb-1 block text-sm font-semibold">{t('donation.amountLabel')}</label>
                <div className="flex gap-2">
                  <input
                    id="donation-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    max="1000000000"
                    required
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    className={inputClass}
                  />
                  <select
                    name="currency"
                    aria-label={t('donation.currency')}
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value as Currency)}
                    className={`${inputClass} w-28 shrink-0 px-2`}
                  >
                    {(donationType === 'local' ? ['TZS'] : ['USD', 'EUR', 'GBP']).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="donation-reference" className="mb-1 block text-sm font-semibold">{t('donation.transactionReference')}</label>
                <input id="donation-reference" name="transaction_reference" required maxLength={200} className={inputClass} />
              </div>
            </div>
            <input type="hidden" name="designation" value={designation} />
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'submitting' ? t('donation.submitting') : t('donation.submit')}
            </button>
            {status === 'success' && <p role="status" className="rounded-lg bg-green-50 p-4 font-semibold text-primary dark:bg-gray-800">{t('donation.success')}</p>}
            {status === 'error' && <p role="alert" className="rounded-lg bg-red-50 p-4 font-semibold text-red-700">{t('donation.error')}</p>}
          </form>
        </section>

        <section className="rounded-2xl bg-green-50 p-6 text-center dark:bg-gray-900">
          <h2 className="text-xl font-bold text-primary-dark dark:text-green-300">{t('donation.assistanceHeading')}</h2>
          <p className="mt-2 text-gray-700 dark:text-gray-200">
            {t('donation.assistanceText')}{' '}
            <Link href={`mailto:${org.emails[0]}`} className="font-semibold text-primary underline dark:text-green-300">
              {t('donation.assistanceEmail')}
            </Link>
          </p>
          <a
            href={org.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-dark"
          >
            {t('buttons.whatsapp')}
          </a>
        </section>
      </main>
    </>
  );
}
