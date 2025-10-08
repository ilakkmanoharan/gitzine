import Magazine from '@/components/Magazine';
import { fetchMagazineData } from '@/lib/utils';

export default async function Home() {
  const data = await fetchMagazineData();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4">
      <Magazine data={data} />
    </main>
  );
}