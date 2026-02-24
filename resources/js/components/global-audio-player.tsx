import { useAudioStore } from '@/stores/audio-store';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, X, FileAudio } from 'lucide-react';

export function GlobalAudioPlayer() {
    const {
        track, isPlaying, currentTime, duration, volume, isMuted,
        togglePlayPause, seekTo, setVolume, toggleMute, next, prev, stop,
    } = useAudioStore();

    if (!track) return null;

    const fmtTime = (s: number) => {
        if (!s || isNaN(s)) return '0:00';
        const mins = Math.floor(s / 60);
        const secs = Math.floor(s % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        seekTo(Math.max(0, Math.min(1, pct)));
    };

    const handleVolume = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const vol = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        setVolume(vol);
    };

    const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div className="fixed bottom-0 left-0 md:left-[var(--sidebar-width,16rem)] right-0 z-50 border-t border-neutral-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:border-neutral-800 dark:bg-neutral-950/95 transition-[left] ease-linear duration-200">
            {/* Seek bar */}
            <div className="h-1 bg-neutral-200 dark:bg-neutral-800 cursor-pointer group" onClick={handleSeek}>
                <div
                    className="h-full bg-indigo-500 relative transition-[width] duration-100"
                    style={{ width: `${pct}%` }}
                >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-indigo-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow" />
                </div>
            </div>

            <div className="flex items-center justify-between px-4 py-2 gap-4">
                {/* Track Info */}
                <div className="flex items-center gap-3 min-w-0 w-1/3">
                    <div className="w-10 h-10 rounded-md bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {track.coverUrl ? (
                            <img src={track.coverUrl} alt="Cover" className="w-full h-full object-cover" />
                        ) : (
                            <FileAudio className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <h4 className="text-sm font-semibold leading-tight truncate">{track.title || 'Untitled'}</h4>
                        <p className="text-xs text-neutral-500 truncate">{track.artist || 'Unknown Artist'}</p>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3">
                    <button onClick={prev} className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                        <SkipBack className="h-4 w-4" />
                    </button>
                    <button
                        onClick={togglePlayPause}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 text-white shadow-sm transition-transform hover:scale-105 active:scale-95 dark:bg-white dark:text-neutral-900"
                    >
                        {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current ml-0.5" />}
                    </button>
                    <button onClick={next} className="p-1.5 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                        <SkipForward className="h-4 w-4" />
                    </button>
                    <span className="text-xs text-neutral-500 font-mono ml-2 whitespace-nowrap">
                        {fmtTime(currentTime)} / {fmtTime(duration)}
                    </span>
                </div>

                {/* Volume + Close */}
                <div className="flex items-center gap-2 w-1/3 justify-end">
                    <button onClick={toggleMute} className="p-1 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors">
                        {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                    <div className="w-24 h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full cursor-pointer" onClick={handleVolume}>
                        <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${isMuted ? 0 : volume * 100}%` }} />
                    </div>
                    <button onClick={stop} className="p-1 ml-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
