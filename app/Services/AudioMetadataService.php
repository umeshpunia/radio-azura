<?php

namespace App\Services;

use getID3;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Extracts comprehensive audio metadata using james-heinrich/getID3.
 *
 * Supports: MP3, WAV, FLAC, AAC, OGG, M4A
 * Extracts: ID3v1/ID3v2 tags, technical data, and embedded cover art.
 */
class AudioMetadataService
{
    /**
     * Allowed audio MIME types for security validation.
     */
    private const ALLOWED_MIME_TYPES = [
        'audio/mpeg',       // MP3
        'audio/mp3',
        'audio/wav',        // WAV
        'audio/x-wav',
        'audio/wave',
        'audio/flac',       // FLAC
        'audio/x-flac',
        'audio/aac',        // AAC
        'audio/aacp',
        'audio/ogg',        // OGG
        'audio/vorbis',
        'audio/mp4',        // M4A
        'audio/x-m4a',
        'audio/x-aac',
    ];

    private const ALLOWED_EXTENSIONS = [
        'mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a',
    ];

    /**
     * Validate that the uploaded file is a legitimate audio file.
     * Uses server-side MIME detection — never trusts client metadata.
     */
    public function validateAudioFile(UploadedFile $file): array
    {
        $errors = [];

        // Check extension
        $ext = strtolower($file->getClientOriginalExtension());
        if (!in_array($ext, self::ALLOWED_EXTENSIONS)) {
            $errors[] = "Unsupported file extension: .{$ext}";
        }

        // Check actual MIME type (server-detected, not client-provided)
        $detectedMime = $file->getMimeType();
        if (!in_array($detectedMime, self::ALLOWED_MIME_TYPES)) {
            $errors[] = "Invalid MIME type detected: {$detectedMime}";
        }

        // Check file size (max 100MB)
        if ($file->getSize() > 100 * 1024 * 1024) {
            $errors[] = 'File exceeds maximum size of 100MB.';
        }

        // Ensure the file is not executable
        if (is_executable($file->getRealPath())) {
            $errors[] = 'File appears to be executable and was rejected.';
        }

        return $errors;
    }

    /**
     * Extract full metadata from an audio file on disk.
     *
     * @param  string  $absolutePath  Full filesystem path to the audio file.
     * @param  string  $storageDisk   The Laravel filesystem disk name.
     * @return array{
     *   tags: array,
     *   technical: array,
     *   cover_art: array|null,
     *   raw_comments: array
     * }
     */
    public function extract(string $absolutePath, string $storageDisk = 'local'): array
    {
        if (!file_exists($absolutePath)) {
            throw new \RuntimeException("Audio file not found: {$absolutePath}");
        }

        $getID3 = new getID3();

        // Performance: set encoding to UTF-8, skip unnecessary modules
        $getID3->setOption(['encoding' => 'UTF-8']);

        $info = $getID3->analyze($absolutePath);

        // Merge all tag formats (ID3v2 takes priority over ID3v1, then Vorbis/APE)
        \getid3_lib::CopyTagsToComments($info);

        $tags = $this->normalizeTags($info);
        $technical = $this->extractTechnicalData($info, $absolutePath);
        $coverArt = $this->extractCoverArt($info, $storageDisk);

        return [
            'tags' => $tags,
            'technical' => $technical,
            'cover_art' => $coverArt,
            'raw_comments' => $info['comments_html'] ?? [],
        ];
    }

    /**
     * Normalize tags across all tag formats (ID3v1, ID3v2, Vorbis, APE).
     * getID3's CopyTagsToComments merges everything into $info['comments'].
     */
    private function normalizeTags(array $info): array
    {
        $comments = $info['comments'] ?? [];

        // Also check tags_html and various tag sources for completeness
        $id3v2 = $info['tags']['id3v2'] ?? [];
        $id3v1 = $info['tags']['id3v1'] ?? [];
        $vorbis = $info['tags']['vorbiscomment'] ?? [];

        return [
            'title' => $this->getTag($comments, 'title')
                ?? $this->getTagFromSource($id3v2, 'title')
                ?? $this->getTagFromSource($id3v1, 'title'),

            'artist' => $this->getTag($comments, 'artist')
                ?? $this->getTagFromSource($id3v2, 'artist')
                ?? $this->getTagFromSource($id3v1, 'artist'),

            'album' => $this->getTag($comments, 'album')
                ?? $this->getTagFromSource($id3v2, 'album')
                ?? $this->getTagFromSource($id3v1, 'album'),

            'genre' => $this->getTag($comments, 'genre')
                ?? $this->getTagFromSource($id3v2, 'genre')
                ?? $this->getTagFromSource($id3v1, 'genre'),

            'year' => $this->getTag($comments, 'year')
                ?? $this->getTag($comments, 'date')
                ?? $this->getTagFromSource($id3v2, 'year')
                ?? $this->getTagFromSource($id3v1, 'year'),

            'track_number' => $this->getTag($comments, 'track_number')
                ?? $this->getTag($comments, 'tracknumber')
                ?? $this->getTagFromSource($id3v2, 'track_number'),

            'composer' => $this->getTag($comments, 'composer')
                ?? $this->getTagFromSource($id3v2, 'composer'),
        ];
    }

    /**
     * Extract technical audio data.
     */
    private function extractTechnicalData(array $info, string $absolutePath): array
    {
        $duration = (float) ($info['playtime_seconds'] ?? 0);

        return [
            'duration' => round($duration, 2),
            'duration_formatted' => $info['playtime_string'] ?? $this->formatDuration($duration),
            'bitrate' => isset($info['audio']['bitrate']) ? (int) $info['audio']['bitrate'] : null,
            'sample_rate' => isset($info['audio']['sample_rate']) ? (int) $info['audio']['sample_rate'] : null,
            'channels' => isset($info['audio']['channels']) ? (int) $info['audio']['channels'] : null,
            'channel_mode' => $info['audio']['channelmode'] ?? null,
            'filesize' => filesize($absolutePath),
            'mime_type' => $info['mime_type'] ?? mime_content_type($absolutePath),
            'format' => $info['fileformat'] ?? null,
            'encoder' => $info['audio']['encoder'] ?? ($info['audio']['codec'] ?? null),
            'bitrate_mode' => $info['audio']['bitrate_mode'] ?? null, // cbr / vbr
        ];
    }

    /**
     * Extract and save embedded cover art.
     *
     * @return array{path: string, url: string, mime: string, width: int, height: int}|null
     */
    private function extractCoverArt(array $info, string $storageDisk): ?array
    {
        $imageData = null;
        $imageMime = null;

        // Source 1: comments.picture (most common for ID3v2)
        if (!empty($info['comments']['picture'])) {
            $pic = $info['comments']['picture'][0];
            $imageData = $pic['data'] ?? null;
            $imageMime = $pic['image_mime'] ?? 'image/jpeg';
        }

        // Source 2: id3v2.APIC (direct ID3v2 attached picture)
        if (!$imageData && !empty($info['id3v2']['APIC'])) {
            $apic = $info['id3v2']['APIC'][0];
            $imageData = $apic['data'] ?? null;
            $imageMime = $apic['image_mime'] ?? 'image/jpeg';
        }

        // Source 3: Vorbis comment pictures (FLAC, OGG)
        if (!$imageData && !empty($info['flac']['PICTURE'])) {
            $flacPic = $info['flac']['PICTURE'][0];
            $imageData = $flacPic['data'] ?? null;
            $imageMime = $flacPic['image_mime'] ?? 'image/jpeg';
        }

        if (!$imageData) {
            return null;
        }

        // Determine file extension from MIME
        $extension = match ($imageMime) {
            'image/png' => 'png',
            'image/gif' => 'gif',
            'image/webp' => 'webp',
            default => 'jpg',
        };

        // Save to public covers directory
        $filename = Str::uuid() . ".{$extension}";
        $coverPath = "covers/{$filename}";

        Storage::disk('public')->put($coverPath, $imageData);

        // Get dimensions
        $dimensions = @getimagesizefromstring($imageData);

        return [
            'path' => $coverPath,
            'url' => Storage::disk('public')->url($coverPath),
            'mime' => $imageMime,
            'width' => $dimensions[0] ?? null,
            'height' => $dimensions[1] ?? null,
        ];
    }

    /**
     * Get a tag value from comments array (getID3 stores them as arrays).
     */
    private function getTag(array $comments, string $key): ?string
    {
        if (isset($comments[$key]) && is_array($comments[$key])) {
            $value = trim((string) ($comments[$key][0] ?? ''));
            return $value !== '' ? $value : null;
        }
        return null;
    }

    /**
     * Get a tag value from a specific tag source (id3v1, id3v2, vorbis).
     */
    private function getTagFromSource(array $tags, string $key): ?string
    {
        if (isset($tags[$key]) && is_array($tags[$key])) {
            $value = trim((string) ($tags[$key][0] ?? ''));
            return $value !== '' ? $value : null;
        }
        return null;
    }

    /**
     * Format duration in seconds to H:MM:SS or M:SS.
     */
    private function formatDuration(float $seconds): string
    {
        $hours = (int) floor($seconds / 3600);
        $minutes = (int) floor(($seconds % 3600) / 60);
        $secs = (int) floor($seconds % 60);

        if ($hours > 0) {
            return sprintf('%d:%02d:%02d', $hours, $minutes, $secs);
        }
        return sprintf('%d:%02d', $minutes, $secs);
    }
}
