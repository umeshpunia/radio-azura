import { confirmAction } from '@/lib/alerts';
import { useState, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/ui/glass-card';
import { Podcast as PodcastIcon, Plus, Trash2, Pencil, Rss, Music, Upload, Globe, Eye, EyeOff } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import axios from 'axios';

interface PodcastItem { id: string; title: string; description: string | null; author: string | null; cover_art_url: string | null; rss_url: string; episode_count: number; is_published: boolean; }
interface Episode { id: string; title: string; description: string | null; audio_url: string | null; formatted_duration: string; formatted_size: string; season: number | null; episode_number: number | null; is_published: boolean; published_at: string | null; }

export default function Podcasts({ station }: { station: any }) {
    const [podcasts, setPodcasts] = useState<PodcastItem[]>([]);
    const [selectedPodcast, setSelectedPodcast] = useState<PodcastItem | null>(null);
    const [episodes, setEpisodes] = useState<Episode[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isEpOpen, setIsEpOpen] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', author: '', category: '', website_url: '' });
    const [epForm, setEpForm] = useState({ title: '', description: '', season: '', episode_number: '' });
    const [audioFile, setAudioFile] = useState<File | null>(null);

    useEffect(() => { fetchPodcasts(); }, []);

    const fetchPodcasts = async () => {
        const res = await axios.get(`/api/stations/${station.id}/podcasts`);
        setPodcasts(res.data.data || []);
    };

    const fetchEpisodes = async (podcastId: string) => {
        const res = await axios.get(`/api/stations/${station.id}/podcasts/${podcastId}/episodes`);
        setEpisodes(res.data.data || []);
    };

    const handleCreatePodcast = async (e: React.FormEvent) => {
        e.preventDefault();
        await axios.post(`/api/stations/${station.id}/podcasts`, form);
        setIsOpen(false);
        setForm({ title: '', description: '', author: '', category: '', website_url: '' });
        fetchPodcasts();
    };

    const handleTogglePublish = async (p: PodcastItem) => {
        await axios.put(`/api/stations/${station.id}/podcasts/${p.id}`, { is_published: !p.is_published });
        fetchPodcasts();
    };

    const handleDeletePodcast = async (id: string) => {
        if (!(await confirmAction("Confirm Action", 'Delete this podcast and all episodes?'))) return;
        await axios.delete(`/api/stations/${station.id}/podcasts/${id}`);
        if (selectedPodcast?.id === id) { setSelectedPodcast(null); setEpisodes([]); }
        fetchPodcasts();
    };

    const handleSelectPodcast = (p: PodcastItem) => {
        setSelectedPodcast(p);
        fetchEpisodes(p.id);
    };

    const handleCreateEpisode = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPodcast || !audioFile) return;
        const fd = new FormData();
        fd.append('title', epForm.title);
        fd.append('description', epForm.description);
        if (epForm.season) fd.append('season', epForm.season);
        if (epForm.episode_number) fd.append('episode_number', epForm.episode_number);
        fd.append('audio', audioFile);
        fd.append('is_published', 'true');
        await axios.post(`/api/stations/${station.id}/podcasts/${selectedPodcast.id}/episodes`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        setIsEpOpen(false);
        setEpForm({ title: '', description: '', season: '', episode_number: '' });
        setAudioFile(null);
        fetchEpisodes(selectedPodcast.id);
        fetchPodcasts();
    };

    const handleDeleteEpisode = async (epId: string) => {
        if (!selectedPodcast || !confirm('Delete this episode?')) return;
        await axios.delete(`/api/stations/${station.id}/podcasts/${selectedPodcast.id}/episodes/${epId}`);
        fetchEpisodes(selectedPodcast.id);
        fetchPodcasts();
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Stations', href: '/station/manage' }, { title: station.name, href: `/station/${station.id}` }, { title: 'Podcasts', href: '#' }]}>
            <Head title={`Podcasts — ${station.name}`} />
            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                            <PodcastIcon className="h-8 w-8 text-primary" /> Podcasts
                        </h1>
                        <p className="mt-2 text-muted-foreground">Manage podcasts and episodes for {station.name}.</p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> New Podcast</Button></DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Create Podcast</DialogTitle><DialogDescription>Set up a new podcast show.</DialogDescription></DialogHeader>
                            <form onSubmit={handleCreatePodcast} className="grid gap-4 py-4">
                                <div className="grid gap-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required placeholder="My Awesome Podcast" /></div>
                                <div className="grid gap-2"><Label>Description</Label><Input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="What's it about?" /></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2"><Label>Author</Label><Input value={form.author} onChange={e => setForm({...form, author: e.target.value})} placeholder="Your name" /></div>
                                    <div className="grid gap-2"><Label>Category</Label><Input value={form.category} onChange={e => setForm({...form, category: e.target.value})} placeholder="Technology" /></div>
                                </div>
                                <div className="grid gap-2"><Label>Website URL</Label><Input value={form.website_url} onChange={e => setForm({...form, website_url: e.target.value})} placeholder="https://..." /></div>
                                <div className="flex justify-end gap-2 mt-2"><Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button><Button type="submit">Create</Button></div>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
                    {/* Podcast List */}
                    <div className="space-y-3">
                        {podcasts.length === 0 ? (
                            <GlassCard className="p-8 text-center border-dashed">
                                <PodcastIcon className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                                <p className="text-sm text-muted-foreground">No podcasts yet.</p>
                            </GlassCard>
                        ) : podcasts.map(p => (
                            <GlassCard key={p.id} onClick={() => handleSelectPodcast(p)}
                                className={`p-4 cursor-pointer transition-all hover:ring-2 hover:ring-primary/30 ${selectedPodcast?.id === p.id ? 'ring-2 ring-primary' : ''}`}>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-sm truncate">{p.title}</h3>
                                        <p className="text-xs text-muted-foreground mt-1">{p.episode_count} episode{p.episode_count !== 1 ? 's' : ''}</p>
                                    </div>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border shrink-0 ${p.is_published ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20'}`}>
                                        {p.is_published ? 'Live' : 'Draft'}
                                    </span>
                                </div>
                            </GlassCard>
                        ))}
                    </div>

                    {/* Podcast Detail / Episodes */}
                    <div>
                        {selectedPodcast ? (
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h2 className="text-xl font-bold">{selectedPodcast.title}</h2>
                                        <div className="flex gap-3 mt-2">
                                            <a href={selectedPodcast.rss_url} target="_blank" className="text-xs text-primary flex items-center gap-1 hover:underline"><Rss className="h-3 w-3" /> RSS Feed</a>
                                            <button onClick={() => handleTogglePublish(selectedPodcast)} className="text-xs flex items-center gap-1 hover:underline text-muted-foreground">
                                                {selectedPodcast.is_published ? <><EyeOff className="h-3 w-3" /> Unpublish</> : <><Eye className="h-3 w-3" /> Publish</>}
                                            </button>
                                            <button onClick={() => handleDeletePodcast(selectedPodcast.id)} className="text-xs text-destructive flex items-center gap-1 hover:underline"><Trash2 className="h-3 w-3" /> Delete</button>
                                        </div>
                                    </div>
                                    <Dialog open={isEpOpen} onOpenChange={setIsEpOpen}>
                                        <DialogTrigger asChild><Button size="sm"><Upload className="mr-2 h-4 w-4" /> Add Episode</Button></DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader><DialogTitle>Add Episode</DialogTitle><DialogDescription>Upload a new podcast episode.</DialogDescription></DialogHeader>
                                            <form onSubmit={handleCreateEpisode} className="grid gap-4 py-4">
                                                <div className="grid gap-2"><Label>Title</Label><Input value={epForm.title} onChange={e => setEpForm({...epForm, title: e.target.value})} required /></div>
                                                <div className="grid gap-2"><Label>Description</Label><Input value={epForm.description} onChange={e => setEpForm({...epForm, description: e.target.value})} /></div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="grid gap-2"><Label>Season</Label><Input type="number" value={epForm.season} onChange={e => setEpForm({...epForm, season: e.target.value})} /></div>
                                                    <div className="grid gap-2"><Label>Episode #</Label><Input type="number" value={epForm.episode_number} onChange={e => setEpForm({...epForm, episode_number: e.target.value})} /></div>
                                                </div>
                                                <div className="grid gap-2"><Label>Audio File</Label><Input type="file" accept="audio/*" onChange={e => setAudioFile(e.target.files?.[0] || null)} required /></div>
                                                <div className="flex justify-end gap-2 mt-2"><Button type="button" variant="outline" onClick={() => setIsEpOpen(false)}>Cancel</Button><Button type="submit">Upload</Button></div>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                </div>

                                <div className="space-y-3">
                                    {episodes.length === 0 ? (
                                        <GlassCard className="p-12 text-center border-dashed">
                                            <Music className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                                            <p className="text-sm text-muted-foreground">No episodes yet. Upload your first episode.</p>
                                        </GlassCard>
                                    ) : episodes.map(ep => (
                                        <GlassCard key={ep.id} className="p-4 flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                                    <Music className="h-5 w-5 text-primary" />
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        {ep.season && ep.episode_number && <span className="text-[10px] font-bold text-muted-foreground">S{ep.season}E{ep.episode_number}</span>}
                                                        <h4 className="font-medium text-sm truncate">{ep.title}</h4>
                                                    </div>
                                                    <div className="flex gap-3 text-xs text-muted-foreground mt-0.5">
                                                        <span>{ep.formatted_duration}</span>
                                                        <span>{ep.formatted_size}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 shrink-0">
                                                {ep.audio_url && <a href={ep.audio_url} target="_blank"><Button variant="outline" size="sm"><Globe className="h-4 w-4" /></Button></a>}
                                                <Button variant="destructive" size="sm" onClick={() => handleDeleteEpisode(ep.id)}><Trash2 className="h-4 w-4" /></Button>
                                            </div>
                                        </GlassCard>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <GlassCard className="p-16 text-center">
                                <PodcastIcon className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-muted-foreground">Select a podcast</h3>
                                <p className="text-sm text-muted-foreground/60 mt-1">Choose a podcast from the left or create a new one.</p>
                            </GlassCard>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
