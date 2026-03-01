import { confirmAction } from '@/lib/alerts';
import { Head } from '@inertiajs/react';
import { useState, useRef, useCallback, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAudioStore, actions as audioActions, type AudioTrack } from '@/stores/audio-store';
import axios from 'axios';
import {
    Folder, FileAudio, UploadCloud, Trash2, Search, X, Play, Pause,
    Music, ArrowUp, ArrowDown, CheckCircle2,
    Loader2, Clock, ListPlus, MoreHorizontal,
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';

declare function route(name: string, params?: any): string;

type QueueItem = {
    id: string;
    file: File;
    status: 'waiting' | 'uploading' | 'done' | 'failed';
    progress: number;
    media?: any;
    error?: string;
};

type SortDir = 'desc' | 'asc';

// Convert a media item to an AudioTrack for the global player
function toAudioTrack(item: any): AudioTrack {
    return {
        id: item.id,
        title: item.title || item.path?.split('/').pop() || 'Untitled',
        artist: item.artist || 'Unknown Artist',
        album: item.album || '',
        genre: item.genre || '',
        duration: item.duration,
        streamUrl: `/admin/media/${item.id}/stream`,
        coverUrl: item.cover_url || null,
    };
}

export default function AdminMedia({ media, playlists }: { media: any; playlists: any[] }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard()?.url || '#' },
        { title: 'Media Library', href: '#' },
    ];

    // ─── State ───
    const [searchQuery, setSearchQuery] = useState('');
    const [sortDir, setSortDir] = useState<SortDir>('desc');
    const [mediaList, setMediaList] = useState<any[]>(media.data);
    const [queue, setQueue] = useState<QueueItem[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadingRef = useRef(false);

    // Global audio store
    const { track: currentTrack, isPlaying } = useAudioStore();

    // Sync playlist with global player whenever mediaList or sort changes
    useEffect(() => {
        const sorted = getSortedList(mediaList);
        audioActions.setPlaylist(sorted.map(toAudioTrack));
    }, [mediaList, sortDir]);

    // ─── Helpers ───
    const fmtTime = (s: number) => {
        if (!s || isNaN(s)) return '0:00';
        const mins = Math.floor(s / 60);
        const secs = Math.floor(s % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatSize = (bytes: number) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const genId = () => Math.random().toString(36).slice(2, 10);

    const getSortedList = (list: any[]) => {
        return [...list].sort((a: any, b: any) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return sortDir === 'desc' ? dateB - dateA : dateA - dateB;
        });
    };

    // ─── Play via global player ───
    const playTrack = (item: any) => {
        audioActions.play(toAudioTrack(item));
    };

    // ─── Selection ───
    const toggleSelect = (id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id); else next.add(id);
            return next;
        });
    };

    const toggleSelectAll = () => {
        const filtered = getFilteredMedia();
        if (selectedIds.size === filtered.length) setSelectedIds(new Set());
        else setSelectedIds(new Set(filtered.map((m: any) => m.id)));
    };

    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        if (!(await confirmAction("Confirm Action", `Delete ${selectedIds.size} track(s)?`))) return;
        for (const id of selectedIds) {
            try { await axios.delete(`/admin/media/${id}`); } catch {}
        }
        setMediaList(prev => prev.filter(i => !selectedIds.has(i.id)));
        setSelectedIds(new Set());
    };

    // ─── Queue ───
    const addFilesToQueue = useCallback((files: FileList | File[]) => {
        const newItems: QueueItem[] = Array.from(files)
            .filter(f => /\.(mp3|wav|ogg|aac|flac|m4a)$/i.test(f.name))
            .map(file => ({ id: genId(), file, status: 'waiting' as const, progress: 0 }));
        if (newItems.length === 0) return;
        setQueue(prev => [...prev, ...newItems]);
    }, []);

    const removeFromQueue = (id: string) => setQueue(prev => prev.filter(i => i.id !== id));

    const processQueue = useCallback(async () => {
        if (uploadingRef.current) return;
        uploadingRef.current = true;
        setIsUploading(true);

        const processNext = async () => {
            let nextItem: QueueItem | undefined;
            setQueue(prev => {
                nextItem = prev.find(i => i.status === 'waiting');
                if (nextItem) return prev.map(i => i.id === nextItem!.id ? { ...i, status: 'uploading' as const } : i);
                return prev;
            });
            await new Promise(r => setTimeout(r, 50));
            if (!nextItem) { uploadingRef.current = false; setIsUploading(false); return; }

            const itemId = nextItem.id;
            const formData = new FormData();
            formData.append('file', nextItem.file);

            try {
                const res = await axios.post('/admin/media', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    onUploadProgress: (e) => {
                        const pct = e.total ? Math.round((e.loaded * 100) / e.total) : 0;
                        setQueue(prev => prev.map(i => i.id === itemId ? { ...i, progress: pct } : i));
                    },
                });
                setQueue(prev => prev.map(i => i.id === itemId ? { ...i, status: 'done', progress: 100, media: res.data.media } : i));
                setMediaList(prev => [res.data.media, ...prev]);
            } catch (err: any) {
                setQueue(prev => prev.map(i => i.id === itemId ? { ...i, status: 'failed', error: err.response?.data?.message || 'Failed' } : i));
            }
            await processNext();
        };
        await processNext();
    }, []);

    // ─── Drag & Drop ───
    const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(true); };
    const handleDragLeave = () => setIsDragOver(false);
    const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setIsDragOver(false); if (e.dataTransfer.files.length) addFilesToQueue(e.dataTransfer.files); };
    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files?.length) { addFilesToQueue(e.target.files); e.target.value = ''; } };

    // ─── Actions ───
    const handleDelete = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Delete this track?'))) return;
        try { await axios.delete(`/admin/media/${id}`); setMediaList(prev => prev.filter(i => i.id !== id)); } catch { alert('Failed.'); }
    };

    const handleAddToPlaylist = async (mediaId: string, playlistId: string) => {
        try {
            const res = await axios.post(`/admin/media/${mediaId}/playlist`, { playlist_id: playlistId });
            alert(res.data.message || 'Added!');
        } catch (err: any) { alert(err.response?.data?.message || 'Failed.'); }
    };

    // ─── Filter & Sort ───
    const getFilteredMedia = () => mediaList
        .filter((item: any) =>
            (item.title?.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (item.artist?.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (item.album?.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (item.path?.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .sort((a: any, b: any) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return sortDir === 'desc' ? dateB - dateA : dateA - dateB;
        });

    const filteredMedia = getFilteredMedia();
    const hasQueueItems = queue.length > 0;
    const doneCount = queue.filter(i => i.status === 'done').length;
    const uploadingCount = queue.filter(i => i.status === 'uploading').length;
    const waitingCount = queue.filter(i => i.status === 'waiting').length;
    const allSelected = filteredMedia.length > 0 && selectedIds.size === filteredMedia.length;
    const hasActiveTrack = currentTrack !== null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Media Library" />

            <div className={`flex flex-col gap-6 p-6 ${hasActiveTrack ? 'pb-24' : ''}`}>
                {/* Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-neutral-900 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400"><Music size={24} /></div>
                        <div>
                            <h2 className="text-xl font-bold leading-none tracking-tight">Media Library</h2>
                            <p className="text-sm text-neutral-500 mt-1">{mediaList.length} track{mediaList.length !== 1 ? 's' : ''}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {selectedIds.size > 0 && (
                            <Button variant="destructive" size="sm" onClick={handleBulkDelete} className="cursor-pointer">
                                <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete {selectedIds.size}
                            </Button>
                        )}
                        <Button onClick={() => fileInputRef.current?.click()} className="bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer">
                            <UploadCloud className="mr-2 h-4 w-4" /> Choose Files
                        </Button>
                    </div>
                    <input ref={fileInputRef} type="file" className="hidden" multiple accept=".mp3,.wav,.ogg,.aac,.flac,.m4a" onChange={handleFileInput} />
                </div>

                {/* Drop Zone */}
                <div
                    onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex flex-col items-center justify-center py-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 ${isDragOver ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 scale-[1.01]' : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 hover:border-neutral-300'}`}
                >
                    <UploadCloud className={`h-8 w-8 mb-2 ${isDragOver ? 'text-indigo-500' : 'text-neutral-300'}`} />
                    <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{isDragOver ? 'Drop files here...' : 'Drag & drop audio files, or click to browse'}</p>
                    <p className="text-xs text-neutral-400 mt-1">MP3, WAV, OGG, AAC, FLAC — max 50MB each</p>
                </div>

                {/* Upload Queue */}
                {hasQueueItems && (
                    <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-neutral-800">
                            <div className="flex items-center gap-3">
                                <h3 className="text-sm font-bold">Upload Queue</h3>
                                <span className="text-xs text-neutral-500">
                                    {doneCount > 0 && <span className="text-green-600 mr-2">✓{doneCount}</span>}
                                    {uploadingCount > 0 && <span className="text-indigo-600 mr-2">↑{uploadingCount}</span>}
                                    {waitingCount > 0 && <span className="text-neutral-400">⏳{waitingCount}</span>}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                {!isUploading && queue.some(i => i.status === 'waiting') && (
                                    <Button size="sm" onClick={processQueue} className="bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer h-8">
                                        <UploadCloud className="mr-1.5 h-3.5 w-3.5" /> Start Upload
                                    </Button>
                                )}
                                <Button size="sm" variant="ghost" onClick={() => setQueue(prev => prev.filter(i => i.status === 'uploading'))} className="h-8 cursor-pointer">Clear</Button>
                            </div>
                        </div>
                        <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-52 overflow-y-auto">
                            {queue.map(item => (
                                <div key={item.id} className="flex items-center gap-3 px-4 py-2">
                                    <div className="flex-shrink-0">
                                        {item.status === 'done' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                                        {item.status === 'uploading' && <Loader2 className="h-4 w-4 text-indigo-500 animate-spin" />}
                                        {item.status === 'waiting' && <Clock className="h-4 w-4 text-neutral-400" />}
                                        {item.status === 'failed' && <X className="h-4 w-4 text-red-500" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{item.file.name}</p>
                                        <p className="text-[10px] text-neutral-400">{formatSize(item.file.size)}</p>
                                    </div>
                                    <div className="w-28 flex-shrink-0">
                                        {item.status === 'uploading' && (
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                                                    <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${item.progress}%` }} />
                                                </div>
                                                <span className="text-xs font-mono text-indigo-600 w-8 text-right">{item.progress}%</span>
                                            </div>
                                        )}
                                        {item.status === 'done' && <span className="text-xs text-green-600 font-medium">Uploaded</span>}
                                        {item.status === 'waiting' && <span className="text-xs text-neutral-400">Waiting</span>}
                                        {item.status === 'failed' && <span className="text-xs text-red-500">{item.error}</span>}
                                    </div>
                                    {item.status === 'waiting' && (
                                        <button onClick={() => removeFromQueue(item.id)} className="flex-shrink-0 p-1 text-neutral-400 hover:text-red-500"><X className="h-4 w-4" /></button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Search & Sort */}
                <div className="flex items-center justify-between gap-4">
                    <div className="relative w-full max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
                        <Input type="text" placeholder="Search title, artist, album..." className="pl-9 h-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" onClick={() => setSortDir(d => d === 'desc' ? 'asc' : 'desc')} className="cursor-pointer h-9 gap-1.5">
                            {sortDir === 'desc' ? <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUp className="h-3.5 w-3.5" />}
                            {sortDir === 'desc' ? 'Newest' : 'Oldest'}
                        </Button>
                        <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider whitespace-nowrap">{filteredMedia.length} track{filteredMedia.length !== 1 ? 's' : ''}</p>
                    </div>
                </div>

                {/* Media Table */}
                <div className="rounded-md border bg-white dark:bg-neutral-900 overflow-hidden">
                    <div className="w-full overflow-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-neutral-50/50 dark:bg-neutral-800/50">
                                    <th className="h-10 px-3 w-10">
                                        <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} className="rounded border-neutral-300 cursor-pointer" />
                                    </th>
                                    <th className="h-10 px-3 w-10"></th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Title</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500 hidden md:table-cell">Artist</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500 hidden lg:table-cell">Album</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500 hidden lg:table-cell">Genre</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500">Duration</th>
                                    <th className="h-10 px-4 text-left font-medium text-neutral-500 hidden md:table-cell">Size</th>
                                    <th className="h-10 px-4 text-right font-medium text-neutral-500">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredMedia.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="h-32 text-center">
                                            <div className="flex flex-col items-center gap-2 text-neutral-400">
                                                <Folder className="h-10 w-10 text-neutral-300" />
                                                <p className="text-sm font-medium">No media found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredMedia.map((item: any) => {
                                        const isActive = currentTrack?.id === item.id;
                                        return (
                                            <tr
                                                key={item.id}
                                                className={`border-b transition-colors group cursor-pointer ${isActive ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : 'hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50'}`}
                                            >
                                                <td className="p-3 align-middle" onClick={(e) => e.stopPropagation()}>
                                                    <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggleSelect(item.id)} className="rounded border-neutral-300 cursor-pointer" />
                                                </td>
                                                <td className="p-3 align-middle" onClick={() => playTrack(item)}>
                                                    <div className="relative w-10 h-10 rounded overflow-hidden flex-shrink-0 group/play">
                                                        {item.cover_url ? (
                                                            <img src={item.cover_url} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                                                                <FileAudio className="h-4 w-4 text-neutral-400" />
                                                            </div>
                                                        )}
                                                        <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${isActive && isPlaying ? 'opacity-100' : 'opacity-0 group-hover/play:opacity-100'}`}>
                                                            {isActive && isPlaying ? <Pause className="h-4 w-4 text-white" /> : <Play className="h-4 w-4 text-white ml-0.5" />}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4 align-middle" onClick={() => playTrack(item)}>
                                                    <p className={`font-medium truncate max-w-xs ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>
                                                        {item.title || item.path?.split('/').pop() || 'Untitled'}
                                                    </p>
                                                    <p className="text-[10px] text-neutral-400 mt-0.5 flex items-center gap-1.5">
                                                        {item.format && <span className="uppercase font-semibold">{item.format}</span>}
                                                        {item.bitrate && <span>{Math.round(item.bitrate / 1000)}kbps</span>}
                                                        {item.sample_rate && <span>{(item.sample_rate / 1000).toFixed(1)}kHz</span>}
                                                        {item.channels && <span>{item.channels === 2 ? 'Stereo' : item.channels === 1 ? 'Mono' : `${item.channels}ch`}</span>}
                                                    </p>
                                                </td>
                                                <td className="p-4 align-middle text-neutral-500 hidden md:table-cell" onClick={() => playTrack(item)}>{item.artist || '—'}</td>
                                                <td className="p-4 align-middle text-neutral-500 hidden lg:table-cell" onClick={() => playTrack(item)}>{item.album || '—'}</td>
                                                <td className="p-4 align-middle text-neutral-500 hidden lg:table-cell" onClick={() => playTrack(item)}>
                                                    {item.genre ? <span className="inline-flex rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 px-2 py-0.5 text-[10px] font-semibold">{item.genre}</span> : '—'}
                                                </td>
                                                <td className="p-4 align-middle text-neutral-500 whitespace-nowrap" onClick={() => playTrack(item)}>{item.duration_formatted || fmtTime(item.duration)}</td>
                                                <td className="p-4 align-middle text-neutral-500 whitespace-nowrap hidden md:table-cell" onClick={() => playTrack(item)}>{formatSize(item.filesize)}</td>
                                                <td className="p-4 align-middle text-right" onClick={(e) => e.stopPropagation()}>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer"><MoreHorizontal className="h-4 w-4" /></Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuItem className="cursor-pointer" onClick={() => playTrack(item)}>
                                                                <Play className="mr-2 h-4 w-4" /> {isActive && isPlaying ? 'Pause' : 'Play'}
                                                            </DropdownMenuItem>
                                                            {playlists?.length > 0 && (
                                                                <DropdownMenuSub>
                                                                    <DropdownMenuSubTrigger className="cursor-pointer">
                                                                        <ListPlus className="mr-2 h-4 w-4" /> Add to Playlist
                                                                    </DropdownMenuSubTrigger>
                                                                    <DropdownMenuSubContent>
                                                                        {playlists.map((pl: any) => (
                                                                            <DropdownMenuItem key={pl.id} className="cursor-pointer" onClick={() => handleAddToPlaylist(item.id, pl.id)}>{pl.name}</DropdownMenuItem>
                                                                        ))}
                                                                    </DropdownMenuSubContent>
                                                                </DropdownMenuSub>
                                                            )}
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive" onClick={() => handleDelete(item.id)}>
                                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {media.last_page > 1 && (
                    <div className="flex items-center justify-center"><p className="text-sm text-neutral-500">Page {media.current_page} of {media.last_page}</p></div>
                )}
            </div>
        </AppLayout>
    );
}
