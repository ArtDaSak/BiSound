import { getAllTracks, getTrackById, putTrack } from '@/lib/idb';

export type Track = {
  id: string;
  title: string;
  mimeType: string;
  createdAt: number;
};

export async function addLocalTrack(file: File): Promise<Track> {
  const id = crypto.randomUUID();
  const record = {
    id,
    title: file.name.replace(/\.[^/.]+$/, ''),
    mimeType: file.type || 'audio/mpeg',
    createdAt: Date.now(),
    blob: file
  };

  await putTrack(record);
  return { id: record.id, title: record.title, mimeType: record.mimeType, createdAt: record.createdAt };
}

export async function listTracks(): Promise<Track[]> {
  const all = await getAllTracks();
  return all.map(({ blob: _blob, ...meta }) => meta);
}

export async function getTrackBlob(id: string): Promise<{ meta: Track; blob: Blob } | undefined> {
  const record = await getTrackById(id);
  if (!record) return undefined;
  const { blob, ...meta } = record;
  return { meta, blob };
}
