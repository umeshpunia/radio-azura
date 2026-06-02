import { Head, usePage } from '@inertiajs/react';
import axios from 'axios';
import { Folder, FileAudio, UploadCloud, Trash2, Search, RefreshCw, Download, FileUp } from 'lucide-react';
import { useState, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';



import { confirmAction, successAlert } from '@/lib/alerts';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

export default function StationMedia({ station }: { station: any }) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: dashboard().url },
        { title: 'Manage Stations', href: '/stations' },
        { title: station.name, href: `/station/${station.id}` },
        { title: 'Media Library', href: '#' },
    ];

    const [mediaItems, setMediaItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const csvInputRef = useRef<HTMLInputElement>(null);

    const fetchMedia = useCallback(async () => {
        setLoading(true);
        try {
            const response = await axios.get(`/api/stations/${station.id}/media`);
            setMediaItems(response.data.data || []);
        } catch (error) {
            console.error("Failed to fetch media", error);
        } finally {
            setLoading(false);
        }
    }, [station.id]);

    useEffect(() => {
        fetchMedia();
    }, [fetchMedia]);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        const formData = new FormData();
        Array.from(files).forEach((file) => formData.append('files[]', file));

        try {
            await axios.post(`/api/stations/${station.id}/media`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            fetchMedia(); // Refresh list after upload
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Failed to upload media. Please check quota limits and file sizes.");
        } finally {
            setUploading(false);
            if (event.target) event.target.value = ''; // Reset input
        }
    };

    const handleExportCsv = () => {
        window.open(`/api/stations/${station.id}/bulk-media/export`, '_blank');
    };

    const handleImportCsv = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('csv', file);
        try {
            const res = await axios.post(`/api/stations/${station.id}/bulk-media/import`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            successAlert(`CSV imported`, `${res.data.updated || 0} tracks updated.`);
            fetchMedia();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'CSV import failed.');
        } finally {
            if (event.target) event.target.value = '';
        }
    };

    const handleDelete = async (mediaId: string) => {
        if (!(await confirmAction('Delete Track?', 'Are you sure you want to delete this track?'))) return;
        
        try {
            await axios.delete(`/api/stations/${station.id}/media/${mediaId}`);
            setMediaItems(items => items.filter(item => item.id !== mediaId));
        } catch (error) {
            console.error("Delete failed", error);
        }
    };

    // Filter by search query
    const filteredMedia = mediaItems.filter(item => 
        (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.artist && item.artist.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const formatDuration = (seconds: number) => {
        if (!seconds) return '--:--';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatSize = (bytes: number) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${station.name} - Media Library`} />

            <div className="flex flex-col gap-6 p-6 h-[calc(100vh-4rem)]">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold leading-none tracking-tight">Media Library</h2>
                        <p className="text-sm text-neutral-500 mt-1">Manage tracks, playlists, and uploaded content.</p>
                    </div>
                    
                    <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                        <div className="relative flex-1 sm:w-64">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
                            <Input
                                type="text"
                                placeholder="Search tracks..."
                                className="pl-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button variant="outline" size="icon" onClick={fetchMedia} disabled={loading} title="Refresh">
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleExportCsv} title="Export metadata as CSV">
                            <Download className="mr-1.5 h-4 w-4" /> CSV Export
                        </Button>
                        <div className="relative">
                            <input type="file" ref={csvInputRef} className="hidden" accept=".csv" onChange={handleImportCsv} />
                            <Button variant="outline" size="sm" onClick={() => csvInputRef.current?.click()} title="Import metadata from CSV">
                                <FileUp className="mr-1.5 h-4 w-4" /> CSV Import
                            </Button>
                        </div>
                        <div className="relative">
                            <input
                                type="file"
                                id="media-upload"
                                className="hidden"
                                multiple
                                accept="audio/mpeg,audio/ogg,audio/flac,audio/aac"
                                onChange={handleFileUpload}
                                disabled={uploading}
                            />
                            <Label htmlFor="media-upload" className={`inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 cursor-pointer ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                <UploadCloud className="mr-2 h-4 w-4" />
                                {uploading ? 'Uploading...' : 'Upload Media'}
                            </Label>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col dark:border-neutral-800 dark:bg-neutral-900 shadow-sm">
                    {/* Media Grid / List */}
                    <div className="flex-1 overflow-auto p-4">
                        {loading && mediaItems.length === 0 ? (
                             <div className="flex h-full items-center justify-center p-8 text-neutral-500">
                                 <RefreshCw className="mr-2 h-5 w-5 animate-spin" /> Loading Library...
                             </div>
                        ) : filteredMedia.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-neutral-500">
                                <Folder className="mx-auto mb-4 h-12 w-12 text-neutral-300 dark:text-neutral-700" />
                                <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-1">No media found</h3>
                                <p className="text-sm">Upload some audio files to get started or adjust your search.</p>
                            </div>
                        ) : (
                            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                {filteredMedia.map((item) => (
                                    <div key={item.id} className="group relative rounded-lg border border-neutral-200 bg-neutral-50 p-3 flex flex-col gap-3 hover:border-indigo-300 hover:shadow-sm transition-all dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-indigo-800">
                                        {/* Thumbnail (Placeholder) */}
                                        <div className="aspect-square w-full rounded-md bg-neutral-200 flex items-center justify-center text-neutral-400 dark:bg-neutral-800">
                                            <FileAudio size={48} strokeWidth={1} />
                                        </div>
                                        
                                        {/* Details */}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-sm truncate" title={item.title || item.path}>{item.title || item.path.split('/').pop()}</p>
                                            <p className="text-xs text-neutral-500 truncate" title={item.artist}>{item.artist || 'Unknown Artist'}</p>
                                        </div>
                                        
                                        {/* Meta & Actions */}
                                        <div className="flex items-center justify-between mt-auto">
                                            <div className="text-[10px] text-neutral-500 font-mono tracking-wider">
                                                {formatDuration(item.duration)} • {formatSize(item.filesize)}
                                            </div>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-7 w-7 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => handleDelete(item.id)}
                                                title="Delete Track"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
