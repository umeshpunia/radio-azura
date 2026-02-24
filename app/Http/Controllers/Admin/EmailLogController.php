<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EmailLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmailLogController extends Controller
{
    public function index(Request $request)
    {
        $logs = EmailLog::with('user')
            ->latest()
            ->paginate(25);

        return Inertia::render('Admin/EmailLogs', [
            'logs' => $logs,
        ]);
    }
}
