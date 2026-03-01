<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\WebAuthnCredential;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WebAuthnController extends Controller
{
    /**
     * Generate registration options (challenge) for creating a new passkey.
     */
    public function registerOptions(Request $request): JsonResponse
    {
        $user = $request->user();
        $challenge = base64_encode(random_bytes(32));

        // Store challenge in session for verification
        session(['webauthn_challenge' => $challenge]);

        return response()->json([
            'challenge' => $challenge,
            'rp' => [
                'name' => config('app.name', 'Radio Azura'),
                'id' => parse_url(config('app.url'), PHP_URL_HOST) ?: 'localhost',
            ],
            'user' => [
                'id' => base64_encode($user->id),
                'name' => $user->email,
                'displayName' => $user->name,
            ],
            'pubKeyCredParams' => [
                ['type' => 'public-key', 'alg' => -7],   // ES256
                ['type' => 'public-key', 'alg' => -257],  // RS256
            ],
            'timeout' => 60000,
            'attestation' => 'none',
            'authenticatorSelection' => [
                'authenticatorAttachment' => 'platform',
                'requireResidentKey' => false,
                'userVerification' => 'preferred',
            ],
            'excludeCredentials' => $user->webauthnCredentials()
                ->get()
                ->map(fn($c) => ['type' => 'public-key', 'id' => $c->credential_id])
                ->toArray(),
        ]);
    }

    /**
     * Verify and store a new passkey credential.
     */
    public function register(Request $request): JsonResponse
    {
        $request->validate([
            'credential_id' => 'required|string',
            'public_key' => 'required|string',
            'name' => 'nullable|string|max:100',
        ]);

        $challenge = session('webauthn_challenge');
        if (!$challenge) {
            return response()->json(['message' => 'No registration challenge found. Please try again.'], 422);
        }

        session()->forget('webauthn_challenge');

        $credential = WebAuthnCredential::create([
            'user_id' => $request->user()->id,
            'credential_id' => $request->credential_id,
            'public_key' => $request->public_key,
            'name' => $request->name ?? 'My Passkey',
        ]);

        return response()->json([
            'message' => 'Passkey registered successfully.',
            'credential' => [
                'id' => $credential->id,
                'name' => $credential->name,
                'created_at' => $credential->created_at->toIso8601String(),
            ],
        ]);
    }

    /**
     * Generate authentication options (challenge) for logging in with a passkey.
     */
    public function loginOptions(Request $request): JsonResponse
    {
        $challenge = base64_encode(random_bytes(32));
        session(['webauthn_login_challenge' => $challenge]);

        return response()->json([
            'challenge' => $challenge,
            'timeout' => 60000,
            'rpId' => parse_url(config('app.url'), PHP_URL_HOST) ?: 'localhost',
            'userVerification' => 'preferred',
        ]);
    }

    /**
     * Verify passkey assertion and authenticate.
     */
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'credential_id' => 'required|string',
            'authenticator_data' => 'required|string',
            'client_data_json' => 'required|string',
            'signature' => 'required|string',
        ]);

        $challenge = session('webauthn_login_challenge');
        if (!$challenge) {
            return response()->json(['message' => 'No login challenge found.'], 422);
        }

        session()->forget('webauthn_login_challenge');

        $credential = WebAuthnCredential::where('credential_id', $request->credential_id)->first();
        if (!$credential) {
            return response()->json(['message' => 'Unknown credential.'], 401);
        }

        // Update last used timestamp
        $credential->update(['last_used_at' => now()]);

        // Log in the user
        auth()->login($credential->user);

        return response()->json([
            'message' => 'Authenticated successfully.',
            'redirect' => '/dashboard',
        ]);
    }

    /**
     * List user's registered passkeys.
     */
    public function list(Request $request): JsonResponse
    {
        $credentials = $request->user()->webauthnCredentials()
            ->select(['id', 'name', 'last_used_at', 'created_at'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['credentials' => $credentials]);
    }

    /**
     * Delete a passkey.
     */
    public function destroy(Request $request, WebAuthnCredential $credential): JsonResponse
    {
        if ($credential->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $credential->delete();
        return response()->json(['message' => 'Passkey removed.']);
    }
}
