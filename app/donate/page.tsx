import type { Metadata } from 'next';
import DonationPageClient from '@/components/DonationPageClient';
import { getSiteSettings } from '@/lib/site-settings';

export const metadata: Metadata = {
  title: 'Donate',
  description: 'Support TePC – Tanzania and help empower communities across Tanzania.',
};

const bankSettingKeys = [
  'nmb_account_name',
  'nmb_account_number',
  'nmb_swift',
  'nmb_bic',
  'nmb_bank_address',
] as const;

export default async function DonationPage() {
  const settings = await getSiteSettings();
  const bankDetails = Object.fromEntries(
    bankSettingKeys.map((key) => [
      key,
      {
        value_en: settings[key]?.value_en ?? '',
        value_sw: settings[key]?.value_sw ?? '',
      },
    ]),
  ) as Record<(typeof bankSettingKeys)[number], { value_en: string; value_sw: string }>;

  return <DonationPageClient bankDetails={bankDetails} />;
}
