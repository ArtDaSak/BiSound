export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];
  updatedAt: number;
};

export type LastSelection = {
  leftTrackId?: string;
  rightTrackId?: string;
  leftOffsetMs: number;
  rightOffsetMs: number;
  leftVolume: number;
  rightVolume: number;
};

const playlistsKey = 'bisound.playlists';
const lastKey = 'bisound.lastSelection';

export function loadPlaylists(): Playlist[] {
  try {
    const raw = localStorage.getItem(playlistsKey);
    if (!raw) return [];
    return JSON.parse(raw) as Playlist[];
  } catch {
    return [];
  }
}

export function savePlaylists(playlists: Playlist[]): void {
  localStorage.setItem(playlistsKey, JSON.stringify(playlists));
}

export function loadLastSelection(): LastSelection {
  try {
    const raw = localStorage.getItem(lastKey);
    if (!raw) {
      return { leftOffsetMs: 0, rightOffsetMs: 0, leftVolume: 1, rightVolume: 1 };
    }
    return JSON.parse(raw) as LastSelection;
  } catch {
    return { leftOffsetMs: 0, rightOffsetMs: 0, leftVolume: 1, rightVolume: 1 };
  }
}

export function saveLastSelection(value: LastSelection): void {
  localStorage.setItem(lastKey, JSON.stringify(value));
}

export function addTrackToPlaylist(playlistId: string, trackId: string): Playlist[] {
  const playlists = loadPlaylists();
  const updated = playlists.map((p) => {
    if (p.id === playlistId && !p.trackIds.includes(trackId)) {
      return { ...p, trackIds: [...p.trackIds, trackId], updatedAt: Date.now() };
    }
    return p;
  });
  savePlaylists(updated);
  return updated;
}

export function removeTrackFromPlaylist(playlistId: string, trackId: string): Playlist[] {
  const playlists = loadPlaylists();
  const updated = playlists.map((p) => {
    if (p.id === playlistId) {
      return { ...p, trackIds: p.trackIds.filter((id) => id !== trackId), updatedAt: Date.now() };
    }
    return p;
  });
  savePlaylists(updated);
  return updated;
}
