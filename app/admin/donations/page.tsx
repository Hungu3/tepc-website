import { requireProfile } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminDonationsPage() {
  const { supabase } = await requireProfile(['admin']);
  const { data, error } = await supabase
    .from('donation_notifications')
    .select('name,email,amount,currency,created_at,transaction_reference')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Unable to load donation notifications:', error.message);
    throw new Error('Unable to load donation notifications.');
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-3xl font-extrabold text-gray-900 dark:text-white">Donations</h1>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Date</th>
              <th className="p-4">Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {(data ?? []).map((donation, index) => (
              <tr key={`${donation.transaction_reference}-${index}`}>
                <td className="p-4 font-semibold">{donation.name}</td>
                <td className="p-4">{donation.email}</td>
                <td className="p-4">{donation.amount} {donation.currency}</td>
                <td className="p-4">{new Date(donation.created_at).toLocaleDateString()}</td>
                <td className="p-4">{donation.transaction_reference}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data?.length && <p className="p-6 text-gray-500">No donation notifications found.</p>}
      </div>
    </div>
  );
}
