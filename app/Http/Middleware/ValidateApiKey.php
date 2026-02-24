<?php

namespace App\Http\Middleware;

use App\Models\ApiKey;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class ValidateApiKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $key = $request->header('X-API-Key') ?? $request->query('api_key');

        if (!$key) {
            return response()->json([
                'error' => 'API key is required.',
                'message' => 'Provide your API key via the X-API-Key header or api_key query parameter.',
            ], 401);
        }

        $apiKey = ApiKey::where('key', $key)->first();

        if (!$apiKey) {
            Log::channel('security')->warning('Invalid API key attempted', [
                'ip' => $request->ip(),
                'key_prefix' => substr($key, 0, 8),
            ]);

            return response()->json([
                'error' => 'Invalid API key.',
            ], 403);
        }

        if (!$apiKey->isValid()) {
            return response()->json([
                'error' => 'API key is inactive or expired.',
            ], 403);
        }

        // Record usage
        $apiKey->recordUsage();

        // Attach to request for downstream use
        $request->attributes->set('api_key', $apiKey);

        return $next($request);
    }
}
