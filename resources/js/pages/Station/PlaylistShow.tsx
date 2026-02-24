import { Head } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ListMusic, ArrowLeft, Search, GripVertical, Plus, Trash2, Clock, MonitorPlay, Save } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

export default function PlaylistShow({ station, playlist_id }: { station: any; playlist_id: string }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard()?.url || '#' },
        { title: 'Playlists', href: route('station.playlists', station.id) },
        { title: 'Manage Playlist', href: '#' },
    ];

    const [playlist, setPlaylist] = useState<any>(null);
    const [availableMedia, setAvailableMedia] = useState<any[]>([]);
    const [playlistMedia, setPlaylistMedia] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSavingOrder, setIsSavingOrder] = useState(false);

    // DnD state
    const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);

    const fetchPlaylistData = async () => {
        try {
            const [plRes, mediaRes] = await Promise.all([
                axios.get(`/api/stations/${station.id}/playlists/${playlist_id}`),
                axios.get(`/api/stations/${station.id}/media`)
            ]);
            
            setPlaylist(plRes.data);
            setPlaylistMedia(plRes.data.media || []);
            setAvailableMedia(mediaRes.data.data || []);
        } catch (err) {
            console.error('Failed to load playlist', err);
            toast.error('Failed to load playlist data');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPlaylistData();
    }, [station.id, playlist_id]);

    const handleAddTrack = async (mediaId: string) => {
        try {
            await axios.post(`/api/stations/${station.id}/playlists/${playlist_id}/media`, {
                media_id: mediaId,
                weight: 0
            });
            await fetchPlaylistData(); // Reload to get the new pivot ID
            toast.success('Track added to playlist');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to add track');
        }
    };

    const handleRemoveTrack = async (mediaId: string) => {
        try {
            await axios.delete(`/api/stations/${station.id}/playlists/${playlist_id}/media/${mediaId}`);
            setPlaylistMedia(prev => prev.filter(m => m.id !== mediaId));
            toast.success('Track removed');
        } catch (err) {
            toast.error('Failed to remove track');
        }
    };

    const saveOrder = async (newItems: any[]) => {
        setIsSavingOrder(true);
        try {
            const orderPayload = newItems.map((item, index) => ({
                id: item.id,
                sort_order: index + 1
            }));
            
            await axios.post(`/api/stations/${station.id}/playlists/${playlist_id}/media/reorder`, {
                items: orderPayload
            });
            toast.success('Playlist order saved');
        } catch (err) {
            toast.error('Failed to save order');
            await fetchPlaylistData(); // Revert on failure
        } finally {
            setIsSavingOrder(false);
        }
    };

    // --- Drag and Drop Logic ---
    const onDragStart = (e: React.DragEvent, index: number) => {
        setDraggedItemIndex(index);
        e.dataTransfer.effectAllowed = 'move';
        
        // This makes the dragged ghost semi-transparent
        setTimeout(() => {
            const el = document.getElementById(`playlist-item-${index}`);
            if (el) el.style.opacity = '0.5';
        }, 0);
    };

    const onDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        if (draggedItemIndex === null || draggedItemIndex === index) return;
        
        const newItems = [...playlistMedia];
        const draggedItem = newItems[draggedItemIndex];
        
        // Remove item from old index
        newItems.splice(draggedItemIndex, 1);
        // Insert item at new index
        newItems.splice(index, 0, draggedItem);
        
        setDraggedItemIndex(index);
        setPlaylistMedia(newItems);
    };

    const onDragEnd = (e: React.DragEvent) => {
        if (draggedItemIndex !== null) {
            const el = document.getElementById(`playlist-item-${draggedItemIndex}`);
            if (el) el.style.opacity = '1';
        }
        setDraggedItemIndex(null);
        saveOrder(playlistMedia);
    };
    // ---------------------------

    const fmtTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = Math.floor(secs % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const totalDuration = playlistMedia.reduce((acc, track) => acc + (parseFloat(track.duration) || 0), 0);

    const filteredAvailable = availableMedia.filter(m => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (m.title?.toLowerCase().includes(q) || m.artist?.toLowerCase().includes(q) || m.path?.toLowerCase().includes(q));
    }).filter(m => !playlistMedia.some(pm => pm.id === m.id)); // Don't show already added tracks

    if (isLoading) return <AppLayout breadcrumbs={breadcrumbs}><div className="p-8 text-neutral-500">Loading playlist data...</div></AppLayout>;
    if (!playlist) return <AppLayout breadcrumbs={breadcrumbs}><div className="p-8 text-red-500">Playlist not found.</div></AppLayout>;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Manage ${playlist.name}`} />

            <div className="flex flex-col h-[calc(100vh-65px)] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b bg-white dark:bg-neutral-900 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => window.history.back()}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                                <ListMusic className="h-5 w-5 text-indigo-500" />
                                {playlist.name}
                            </h2>
                            <p className="text-xs text-neutral-500 font-medium">
                                {playlist.type} rotation • Weight: {playlist.weight} • {playlistMedia.length} tracks ({fmtTime(totalDuration)})
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Content Split */}
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden border-b border-x mx-6 rounded-b-xl border-t-0 shadow-sm bg-neutral-50 dark:bg-neutral-950">
                    
                    {/* Left Pane: Available Media */}
                    <div className="w-full md:w-1/2 flex flex-col border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
                        <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 flex flex-col gap-3 flex-shrink-0">
                            <h3 className="font-bold text-sm tracking-tight">Available Media</h3>
                            <div className="relative">
                                <Search className="absolute left-2.5 top-2 h-4 w-4 text-neutral-400" />
                                <Input 
                                    className="pl-9 h-8 text-sm bg-neutral-50 dark:bg-neutral-950" 
                                    placeholder="Search library..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-auto p-2">
                            {filteredAvailable.length === 0 ? (
                                <div className="text-center p-8 text-sm text-neutral-400">Library is empty or all tracks added.</div>
                            ) : (
                                <div className="flex flex-col gap-1">
                                    {filteredAvailable.map(track => (
                                        <div key={`avail-${track.id}`} className="flex items-center justify-between p-2 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-md group transition-colors">
                                            <div className="flex flex-col min-w-0 pr-4">
                                                <span className="text-sm font-medium truncate">{track.title || track.path?.split('/').pop()}</span>
                                                <span className="text-[10px] text-neutral-500 truncate">{track.artist || 'Unknown Artist'} • {fmtTime(track.duration)}</span>
                                            </div>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 hover:bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 dark:text-indigo-400" 
                                                onClick={() => handleAddTrack(track.id)}
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Pane: Playlist Tracks */}
                    <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-neutral-950">
                        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-white dark:bg-neutral-900 flex-shrink-0">
                            <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                                Playlist Content 
                                {isSavingOrder && <span className="text-[10px] text-indigo-500 font-normal animate-pulse">(Saving order...)</span>}
                            </h3>
                            <div className="text-xs text-neutral-500 font-medium bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full">
                                {playlistMedia.length} tracks
                            </div>
                        </div>
                        <div className="flex-1 overflow-auto p-3">
                            {playlistMedia.length === 0 ? (
                                <div className="flex flex-col items-center justify-center p-12 text-center h-full">
                                    <ListMusic className="h-10 w-10 text-neutral-300 mb-3" />
                                    <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Playlist is empty</p>
                                    <p className="text-xs text-neutral-400 mt-1">Search the library on the left and click + to add tracks.</p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-1.5 pb-20">
                                    {playlistMedia.map((track, index) => (
                                        <div 
                                            key={`pl-${track.id}_${index}`}
                                            id={`playlist-item-${index}`}
                                            draggable
                                            onDragStart={(e) => onDragStart(e, index)}
                                            onDragOver={(e) => onDragOver(e, index)}
                                            onDragEnd={onDragEnd}
                                            className="flex items-center justify-between p-2.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-sm group cursor-grab active:cursor-grabbing hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
                                        >
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className="text-neutral-300 dark:text-neutral-600 flex-shrink-0 cursor-grab active:cursor-grabbing">
                                                    <GripVertical className="h-4 w-4" />
                                                </div>
                                                <div className="text-[10px] font-mono text-neutral-400 w-4 text-right flex-shrink-0">
                                                    {index + 1}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-sm font-semibold truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                        {track.title || track.path?.split('/').pop()}
                                                    </span>
                                                    <div className="flex items-center gap-2 text-[10px] text-neutral-500 truncate mt-0.5">
                                                        <span>{track.artist || 'Unknown Artist'}</span>
                                                        <span className="opacity-50">•</span>
                                                        <span className="flex items-center font-mono">
                                                            <Clock className="w-3 h-3 mr-0.5 inline" />
                                                            {fmtTime(track.duration)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="h-8 w-8 p-0 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all ml-2" 
                                                onClick={(e) => { e.stopPropagation(); handleRemoveTrack(track.id); }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

declare function route(name: string, params?: any): string;
