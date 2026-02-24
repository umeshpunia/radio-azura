<?php

namespace App\Services;

use App\Models\Media;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * Handles audio file upload, storage, and metadata extraction.
 * Uses AudioMetadataService (getID3) for comprehensive tag reading.
 */
class MediaService
{
    public function __construct(
        private readonly AudioMetadataService $metadataService
    ) {}

    /**
     * Process an uploaded audio file for an Admin user.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function processUpload(User $admin, UploadedFile $file, string $targetDirectory = ''): Media
    {
        // ── Security validation ──
        $validationErrors = $this->metadataService->validateAudioFile($file);
        if (!empty($validationErrors)) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'file' => $validationErrors,
            ]);
        }

        // ── Storage path setup ──
        $adminQuota = $admin->adminQuota;
        $storageDriver = $adminQuota->storage_driver ?? 'local';
        $rootPath = $adminQuota->storage_root_path;

        $baseRelPath = empty($targetDirectory) ? '' : trim($targetDirectory, '/') . '/';
        $fullStorePath = "{$rootPath}/media/{$baseRelPath}";

        // ── Deduplicate filename ──
        $filename = $file->getClientOriginalName();
        $uniqueFilename = $filename;
        $counter = 1;
        while (Storage::disk($storageDriver)->exists("{$fullStorePath}{$uniqueFilename}")) {
            $pathInfo = pathinfo($filename);
            $uniqueFilename = $pathInfo['filename'] . "_{$counter}." . ($pathInfo['extension'] ?? '');
            $counter++;
        }

        // ── Save file to disk ──
        $storedPath = $file->storeAs($fullStorePath, $uniqueFilename, $storageDriver);

        // ── Extract metadata ──
        $metadata = $this->extractMetadata($storageDriver, $storedPath);

        // ── Fallback title to filename if not in tags ──
        if (empty($metadata['tags']['title'])) {
            $metadata['tags']['title'] = pathinfo($filename, PATHINFO_FILENAME);
        }

        // ── Create database record ──
        $media = Media::create([
            'user_id' => $admin->id,
            'path' => "{$baseRelPath}{$uniqueFilename}",
            // Tags
            'title' => $metadata['tags']['title'],
            'artist' => $metadata['tags']['artist'],
            'album' => $metadata['tags']['album'],
            'genre' => $metadata['tags']['genre'],
            'year' => $metadata['tags']['year'],
            'track_number' => $metadata['tags']['track_number'],
            'composer' => $metadata['tags']['composer'],
            // Technical
            'duration' => $metadata['technical']['duration'],
            'duration_formatted' => $metadata['technical']['duration_formatted'],
            'bitrate' => $metadata['technical']['bitrate'],
            'sample_rate' => $metadata['technical']['sample_rate'],
            'channels' => $metadata['technical']['channels'],
            'channel_mode' => $metadata['technical']['channel_mode'],
            'filesize' => $metadata['technical']['filesize'],
            'mime_type' => $metadata['technical']['mime_type'],
            'format' => $metadata['technical']['format'],
            'encoder' => $metadata['technical']['encoder'],
            'bitrate_mode' => $metadata['technical']['bitrate_mode'],
            // Cover art
            'art_path' => $metadata['cover_art']['path'] ?? null,
        ]);

        return $media;
    }

    /**
     * Extract metadata from a file already stored on disk.
     */
    private function extractMetadata(string $driver, string $storedPath): array
    {
        // Default fallback structure
        $defaults = [
            'tags' => [
                'title' => null, 'artist' => null, 'album' => null,
                'genre' => null, 'year' => null, 'track_number' => null,
                'composer' => null,
            ],
            'technical' => [
                'duration' => 0, 'duration_formatted' => '0:00',
                'bitrate' => null, 'sample_rate' => null, 'channels' => null,
                'channel_mode' => null, 'filesize' => 0, 'mime_type' => null,
                'format' => null, 'encoder' => null, 'bitrate_mode' => null,
            ],
            'cover_art' => null,
        ];

        // getID3 requires a local filesystem path
        if ($driver !== 'local') {
            // For S3/remote storage, download to temp first
            try {
                $tempPath = tempnam(sys_get_temp_dir(), 'media_');
                file_put_contents($tempPath, Storage::disk($driver)->get($storedPath));
                $result = $this->metadataService->extract($tempPath, 'public');
                @unlink($tempPath);
                return $result;
            } catch (\Throwable $e) {
                Log::warning("Metadata extraction failed for remote file: {$storedPath}", [
                    'error' => $e->getMessage(),
                ]);
                return $defaults;
            }
        }

        try {
            $absolutePath = Storage::disk($driver)->path($storedPath);
            return $this->metadataService->extract($absolutePath, 'public');
        } catch (\Throwable $e) {
            Log::warning("Metadata extraction failed: {$storedPath}", [
                'error' => $e->getMessage(),
            ]);
            return $defaults;
        }
    }
}
