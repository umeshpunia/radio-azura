<?php

namespace App\Http\Controllers;

use App\Models\EmailLog;
use Illuminate\Http\Request;

class EmailTrackingController extends Controller
{
    /**
     * Track email opens via a 1x1 transparent pixel.
     */
    public function track(string $token)
    {
        $log = EmailLog::where('tracking_token', $token)->first();

        if ($log && $log->status !== 'opened') {
            $log->update([
                'status' => 'opened',
                'opened_at' => now(),
            ]);
        }

        // Return a 1x1 transparent GIF
        $pixel = base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');

        return response($pixel, 200, [
            'Content-Type' => 'image/gif',
            'Content-Length' => strlen($pixel),
            'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
            'Pragma' => 'no-cache',
        ]);
    }
}
