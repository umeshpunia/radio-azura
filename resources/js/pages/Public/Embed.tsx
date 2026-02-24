import { Head } from '@inertiajs/react';
import { Play, Pause, Music2, Activity } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function PublicEmbed({ station }: { station: any }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);

    // State for live metadata
    const [nowPlaying, setNowPlaying] = useState<{
        title: string;
        artist: string;
        coverArt: string | null;
        listeners: number;
    }>({
        title: 'Loading Stream...',
        artist: 'Please wait',
        coverArt: station.cover_art_url || null,
        listeners: 0
    });

    useEffect(() => {
        // Initialize Audio context
        if (!audioRef.current!) {
            audioRef.current = new Audio(station.stream_url);
            audioRef.current.volume = 0.8;
        }

        const handleUnload = () => {
            if (sessionId) {
                // Send synchronous disconnect on page exit
                navigator.sendBeacon(`/api/public/stations/${station.id}/heartbeat`, JSON.stringify({
                    action: 'disconnect',
                    session_id: sessionId,
                }));
            }
        };
        window.addEventListener('beforeunload', handleUnload);

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = '';
            }
            window.removeEventListener('beforeunload', handleUnload);
        };
    }, [sessionId]);

    const sendHeartbeat = async (action: 'connect' | 'ping' | 'disconnect') => {
        try {
            const csrfToken = document.head.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const res = await fetch(`/api/public/stations/${station.id}/heartbeat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
                body: JSON.stringify({ action, session_id: sessionId })
            });
            if (res.ok && action === 'connect') {
                const data = await res.json();
                setSessionId(data.session_id);
            }
        } catch (error) {
            console.error('Heartbeat failed', error);
        }
    };

    // Keepalive ping interval
    useEffect(() => {
        if (!isPlaying || !sessionId) return;
        const pingInterval = setInterval(() => {
            sendHeartbeat('ping');
        }, 15000); // ping every 15s

        return () => {
            clearInterval(pingInterval);
        };
    }, [isPlaying, sessionId]);

    const togglePlay = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
            if (sessionId) sendHeartbeat('disconnect');
        } else {
            // Because it's a livestream, we should reload the source so we don't play from buffer history
            audioRef.current.load();
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
                playPromise
                    .then(() => {
                        setIsPlaying(true);
                        sendHeartbeat('connect');
                    })
                    .catch((err) => {
                        console.error("Autoplay prevented:", err);
                        setIsPlaying(false);
                    });
            }
        }
    };

    // Live metadata polling
    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const res = await fetch(`/api/public/stations/${station.id}/now-playing`);
                if (res.ok) {
                    const data = await res.json();
                    
                    if (data.now_playing) {
                        setNowPlaying({
                            title: data.now_playing.title,
                            artist: data.now_playing.artist || station.name,
                            coverArt: data.now_playing.cover_art_url || station.cover_art_url,
                            listeners: data.listeners.current
                        });
                    } else {
                         setNowPlaying({
                            title: 'Broadcast Live',
                            artist: station.name,
                            coverArt: station.cover_art_url,
                            listeners: data.listeners.current
                        });
                    }
                }
            } catch (error) {
                console.error("Failed to fetch now playing data", error);
            }
        };

        fetchMetadata();
        const pollInterval = setInterval(fetchMetadata, 10000);
        return () => clearInterval(pollInterval);
    }, [station.id]);

    return (
        <div className="w-full h-full min-h-[140px] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/10 rounded-xl overflow-hidden shadow-sm flex items-center p-4 gap-4 font-sans text-neutral-900 dark:text-neutral-100">
            <Head title={`${station.name} - Embed`} />

            {/* Compact Cover Art */}
            <div className="relative h-24 w-24 shrink-0 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800 shadow-md">
                {nowPlaying.coverArt ? (
                    <img 
                        src={nowPlaying.coverArt} 
                        alt="Album Art" 
                        className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-105' : 'scale-100'}`}
                    />
                ) : (
                    <div className="flex w-full h-full justify-center items-center text-neutral-300 dark:text-neutral-600">
                        <Music2 className="w-8 h-8" />
                    </div>
                )}
                {isPlaying && (
                    <div className="absolute inset-0 bg-black/20 flex flex-col justify-end p-2 pb-1.5 backdrop-blur-[1px]">
                         <div className="flex items-center gap-1">
                             <span className="relative flex h-1.5 w-1.5">
                                 <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                                 <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500"></span>
                             </span>
                             <span className="text-[9px] font-bold text-white drop-shadow-md">LIVE</span>
                         </div>
                    </div>
                )}
            </div>

            {/* Info & Controls */}
            <div className="flex flex-col flex-1 justify-center min-w-0 pr-2">
                <p className="font-semibold text-lg text-neutral-900 dark:text-white truncate">
                    {nowPlaying.title}
                </p>
                <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 truncate mb-3">
                    {nowPlaying.artist}
                </p>
                
                <div className="flex items-center gap-4">
                    <Button 
                        onClick={togglePlay}
                        className="rounded-full h-10 w-10 shadow-lg shadow-indigo-600/20 bg-indigo-600 hover:bg-indigo-700 text-white transition-transform active:scale-95 flex-shrink-0"
                    >
                        {isPlaying ? (
                            <Pause className="h-4 w-4 fill-current" />
                        ) : (
                            <Play className="h-4 w-4 ml-0.5 fill-current" />
                        )}
                    </Button>
                    
                    <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded-full">
                        <Activity className="h-3 w-3" />
                        {nowPlaying.listeners}
                    </div>
                </div>
            </div>
        </div>
    );
}
