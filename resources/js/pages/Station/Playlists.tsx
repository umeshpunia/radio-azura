import { Head, usePage } from '@inertiajs/react';
import { ListMusic, Plus, Settings2, Trash2, GripVertical, AlertCircle, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { confirmAction } from '@/lib/alerts';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

export default function StationPlaylists({ station }: { station: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Manage Stations', href: '/stations' },
        { title: station.name, href: `/station/${station.id}` },
        { title: 'Playlists', href: '#' },
    ];

    const [playlists, setPlaylists] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newPlaylistName, setNewPlaylistName] = useState('');
    const [newPlaylistType, setNewPlaylistType] = useState('default');
    const [newPlaylistIsFallback, setNewPlaylistIsFallback] = useState(false);

    useEffect(() => {
        fetchPlaylists();
    }, []);

    const fetchPlaylists = async () => {
        try {
            const res = await fetch(`/api/stations/${station.id}/playlists`);
            if (!res.ok) throw new Error('Failed to fetch playlists');
            const data = await res.json();
            setPlaylists(data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreatePlaylist = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/stations/${station.id}/playlists`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    name: newPlaylistName,
                    type: newPlaylistType,
                    is_enabled: true,
                    is_fallback: newPlaylistIsFallback,
                    weight: 3,
                }),
            });

            if (res.ok) {
                setNewPlaylistName('');
                setNewPlaylistIsFallback(false);
                fetchPlaylists();
            }
        } catch (error) {
            console.error('Failed to create playlist', error);
        }
    };

    const handleDeletePlaylist = async (playlistId: string) => {
        if (!(await confirmAction('Delete Playlist?', 'Are you sure you want to delete this playlist? This will not delete the media files.'))) return;

        try {
            const res = await fetch(`/api/stations/${station.id}/playlists/${playlistId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            if (res.ok) fetchPlaylists();
        } catch (error) {
            console.error('Failed to delete playlist', error);
        }
    };

    const handleSetFallback = async (playlist: any) => {
        try {
            const res = await fetch(`/api/stations/${station.id}/playlists/${playlist.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    is_fallback: true,
                }),
            });

            if (res.ok) fetchPlaylists();
        } catch (error) {
            console.error('Failed to set fallback', error);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Playlists - ${station.name}`} />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold leading-none tracking-tight">Playlists & Scheduling</h2>
                        <p className="text-sm text-neutral-500">Manage rotation rules, schedule shows, and organize station media.</p>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-[300px_1fr]">
                    {/* Create Form Sidebar */}
                    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-6 dark:border-neutral-800 dark:bg-neutral-900 h-fit">
                        <h3 className="mb-4 text-lg font-semibold flex items-center gap-2">
                            <Plus className="h-5 w-5" /> New Playlist
                        </h3>
                        <form onSubmit={handleCreatePlaylist} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Playlist Name</Label>
                                <Input
                                    id="name"
                                    value={newPlaylistName}
                                    onChange={(e) => setNewPlaylistName(e.target.value)}
                                    placeholder="e.g. Heavy Rotation"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="type">Rotation Type</Label>
                                <select
                                    id="type"
                                    value={newPlaylistType}
                                    onChange={(e) => setNewPlaylistType(e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-neutral-900"
                                >
                                    <option value="default">Standard Rotation</option>
                                    <option value="scheduled">Scheduled Time Slot</option>
                                    <option value="jingle">Jingles & Drops</option>
                                    <option value="custom">Custom Logic</option>
                                </select>
                            </div>
                            <div className="flex items-center space-x-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="is_fallback"
                                    checked={newPlaylistIsFallback}
                                    onChange={(e) => setNewPlaylistIsFallback(e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600 dark:border-gray-600 dark:bg-neutral-800"
                                />
                                <Label htmlFor="is_fallback" className="text-sm cursor-pointer">Set as Fallback Playlist</Label>
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading || !newPlaylistName}>
                                Create Playlist
                            </Button>
                        </form>
                    </div>

                    {/* Playlists List */}
                    <div className="flex flex-col gap-4">
                        {isLoading ? (
                            <div className="flex h-40 items-center justify-center rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                                <p className="text-sm text-neutral-500">Loading playlists...</p>
                            </div>
                        ) : playlists.length === 0 ? (
                            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
                                <ListMusic className="mx-auto mb-4 h-8 w-8 text-neutral-400" />
                                <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">No playlists yet</h3>
                                <p className="mt-1 text-sm text-neutral-500 max-w-sm">Create a playlist to organize your media and define your station's sound.</p>
                            </div>
                        ) : (
                            playlists.map(playlist => (
                                <div key={playlist.id} className="group relative flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                            <ListMusic size={24} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-lg font-semibold">{playlist.name}</h3>
                                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${playlist.is_enabled ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'}`}>
                                                    {playlist.is_enabled ? 'Active' : 'Disabled'}
                                                </span>
                                                {playlist.is_fallback && (
                                                    <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400">
                                                        <ShieldCheck className="mr-1 h-3 w-3" /> Fallback
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-1 flex items-center gap-4 flex-wrap text-sm text-neutral-500">
                                                <span className="capitalize">{playlist.type} Rotation</span>
                                                <span>•</span>
                                                <span>Weight: {playlist.weight}</span>
                                                <span>•</span>
                                                <span className="font-medium text-neutral-700 dark:text-neutral-300">{playlist.media_count || 0} tracks</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                                        {!playlist.is_fallback && (
                                            <Button variant="outline" size="sm" onClick={() => handleSetFallback(playlist)}>
                                                <ShieldCheck className="mr-2 h-4 w-4 text-indigo-500" /> Set Fallback
                                            </Button>
                                        )}
                                        <Button variant="outline" size="sm">
                                            <Settings2 className="mr-2 h-4 w-4" /> Manage
                                        </Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDeletePlaylist(playlist.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
