import { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Podcast as PodcastIcon, Play, Pause, Clock, Calendar, Rss, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Episode {
    id: string; title: string; description: string | null; audio_url: string | null;
    formatted_duration: string; formatted_size: string; season: number | null;
    episode_number: number | null; published_at: string | null;
}

interface PodcastData {
    id: string; title: string; description: string | null; author: string | null;
    cover_art_url: string | null; rss_url: string; category: string | null;
}

export default function PublicPodcast({ podcast, episodes }: { podcast: PodcastData; episodes: Episode[] }) {
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);

    const togglePlay = (ep: Episode) => {
        if (!ep.audio_url) return;
        if (playingId === ep.id) {
            audioEl?.pause();
            setPlayingId(null);
            return;
        }
        if (audioEl) audioEl.pause();
        const a = new Audio(ep.audio_url);
        a.play();
        a.onended = () => setPlayingId(null);
        setAudioEl(a);
        setPlayingId(ep.id);
    };

    useEffect(() => { return () => { audioEl?.pause(); }; }, [audioEl]);

    return (
        <>
            <Head title={podcast.title} />
            <div className="min-h-screen bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950 text-white">
                {/* Header */}
                <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6">
                    <div className="flex flex-col sm:flex-row items-start gap-8">
                        <div className="h-48 w-48 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-800 flex items-center justify-center shrink-0 shadow-2xl">
                            {podcast.cover_art_url
                                ? <img src={podcast.cover_art_url} alt={podcast.title} className="h-full w-full rounded-2xl object-cover" />
                                : <PodcastIcon className="h-20 w-20 text-white/40" />}
                        </div>
                        <div>
                            <span className="text-xs uppercase tracking-widest text-purple-400 font-bold">Podcast</span>
                            <h1 className="text-4xl font-bold mt-2">{podcast.title}</h1>
                            {podcast.author && <p className="text-lg text-neutral-400 mt-2">by {podcast.author}</p>}
                            {podcast.description && <p className="text-neutral-500 mt-4 leading-relaxed">{podcast.description}</p>}
                            <div className="flex gap-3 mt-6">
                                <a href={podcast.rss_url} target="_blank">
                                    <Button size="sm" variant="outline" className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10">
                                        <Rss className="mr-2 h-4 w-4" /> Subscribe RSS
                                    </Button>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Episodes */}
                <div className="max-w-4xl mx-auto px-4 pb-16 sm:px-6">
                    <h2 className="text-xl font-bold mb-6">{episodes.length} Episode{episodes.length !== 1 ? 's' : ''}</h2>
                    <div className="space-y-3">
                        {episodes.map(ep => (
                            <div key={ep.id} className="group flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                                <button onClick={() => togglePlay(ep)} className="h-12 w-12 rounded-full bg-purple-600 hover:bg-purple-500 flex items-center justify-center shrink-0 transition-colors">
                                    {playingId === ep.id ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                                </button>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        {ep.season && ep.episode_number && <span className="text-[10px] font-bold text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded">S{ep.season} E{ep.episode_number}</span>}
                                        <h3 className="font-medium truncate">{ep.title}</h3>
                                    </div>
                                    <div className="flex gap-3 mt-1 text-xs text-neutral-500">
                                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {ep.formatted_duration}</span>
                                        <span>{ep.formatted_size}</span>
                                        {ep.published_at && <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(ep.published_at).toLocaleDateString()}</span>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
