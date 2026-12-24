import Papa from 'papaparse';

export async function readSheet(url: string): Promise<Record<string, string>[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load sheet');
  const csv = await response.text();
  return Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true }).data;
}
