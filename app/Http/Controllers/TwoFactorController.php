<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Crypt;

class TwoFactorController extends Controller
{
    /**
     * Generate a new TOTP secret and return QR code data.
     */
    public function setup(Request $request): JsonResponse
    {
        $user = $request->user();

        // Generate a 20-byte base32 secret
        $secret = $this->generateBase32Secret();

        // Store encrypted secret (not yet enabled)
        $user->two_factor_secret = Crypt::encryptString($secret);
        $user->save();

        // Build otpauth:// URI for QR code
        $appName = rawurlencode(config('app.name', 'RadioAzura'));
        $email = rawurlencode($user->email);
        $otpauthUrl = "otpauth://totp/{$appName}:{$email}?secret={$secret}&issuer={$appName}&digits=6&period=30";

        return response()->json([
            'secret' => $secret,
            'qr_url' => "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" . urlencode($otpauthUrl),
            'otpauth_url' => $otpauthUrl,
        ]);
    }

    /**
     * Verify the TOTP code and enable 2FA.
     */
    public function enable(Request $request): JsonResponse
    {
        $request->validate(['code' => 'required|string|size:6']);

        $user = $request->user();
        $secret = Crypt::decryptString($user->two_factor_secret);

        if (!$this->verifyTotp($secret, $request->code)) {
            return response()->json(['message' => 'Invalid verification code.'], 422);
        }

        // Generate recovery codes
        $recoveryCodes = collect(range(1, 8))->map(fn() => strtoupper(Str::random(4) . '-' . Str::random(4)))->toArray();

        $user->two_factor_enabled = true;
        $user->two_factor_recovery_codes = Crypt::encryptString(json_encode($recoveryCodes));
        $user->save();

        return response()->json([
            'message' => 'Two-factor authentication enabled.',
            'recovery_codes' => $recoveryCodes,
        ]);
    }

    /**
     * Disable 2FA.
     */
    public function disable(Request $request): JsonResponse
    {
        $request->validate(['password' => 'required|current_password']);

        $user = $request->user();
        $user->two_factor_secret = null;
        $user->two_factor_enabled = false;
        $user->two_factor_recovery_codes = null;
        $user->save();

        return response()->json(['message' => 'Two-factor authentication disabled.']);
    }

    /**
     * Verify a 2FA code during login.
     */
    public function verify(Request $request): JsonResponse
    {
        $request->validate(['code' => 'required|string']);

        $user = $request->user();

        if (!$user->two_factor_enabled || !$user->two_factor_secret) {
            return response()->json(['message' => '2FA not enabled.'], 400);
        }

        $secret = Crypt::decryptString($user->two_factor_secret);
        $code = $request->code;

        // Check TOTP
        if ($this->verifyTotp($secret, $code)) {
            $request->session()->put('two_factor_verified', true);
            return response()->json(['message' => 'Verified.']);
        }

        // Check recovery codes
        if ($user->two_factor_recovery_codes) {
            $codes = json_decode(Crypt::decryptString($user->two_factor_recovery_codes), true);
            if (in_array($code, $codes)) {
                // Remove used recovery code
                $codes = array_values(array_filter($codes, fn($c) => $c !== $code));
                $user->two_factor_recovery_codes = Crypt::encryptString(json_encode($codes));
                $user->save();

                $request->session()->put('two_factor_verified', true);
                return response()->json(['message' => 'Verified with recovery code.', 'remaining_codes' => count($codes)]);
            }
        }

        return response()->json(['message' => 'Invalid code.'], 422);
    }

    /**
     * Get current 2FA status.
     */
    public function status(Request $request): JsonResponse
    {
        $user = $request->user();
        return response()->json([
            'enabled' => (bool) $user->two_factor_enabled,
        ]);
    }

    // ---------- TOTP helpers ----------

    private function generateBase32Secret(int $length = 32): string
    {
        $chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        $secret = '';
        for ($i = 0; $i < $length; $i++) {
            $secret .= $chars[random_int(0, 31)];
        }
        return $secret;
    }

    private function verifyTotp(string $secret, string $code, int $window = 1): bool
    {
        $timestamp = floor(time() / 30);

        for ($i = -$window; $i <= $window; $i++) {
            $expected = $this->generateTotp($secret, $timestamp + $i);
            if (hash_equals($expected, $code)) {
                return true;
            }
        }
        return false;
    }

    private function generateTotp(string $base32Secret, int $counter): string
    {
        $key = $this->base32Decode($base32Secret);
        $time = pack('N*', 0, $counter);
        $hash = hash_hmac('sha1', $time, $key, true);
        $offset = ord(substr($hash, -1)) & 0x0F;
        $code = (
            ((ord($hash[$offset]) & 0x7F) << 24) |
            ((ord($hash[$offset + 1]) & 0xFF) << 16) |
            ((ord($hash[$offset + 2]) & 0xFF) << 8) |
            (ord($hash[$offset + 3]) & 0xFF)
        ) % 1000000;

        return str_pad((string) $code, 6, '0', STR_PAD_LEFT);
    }

    private function base32Decode(string $input): string
    {
        $map = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        $input = strtoupper(rtrim($input, '='));
        $binaryString = '';

        foreach (str_split($input) as $char) {
            $binaryString .= str_pad(decbin(strpos($map, $char)), 5, '0', STR_PAD_LEFT);
        }

        $output = '';
        foreach (str_split($binaryString, 8) as $byte) {
            if (strlen($byte) === 8) {
                $output .= chr(bindec($byte));
            }
        }

        return $output;
    }
}
