<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Mail\AccountBlockedNotification;
use App\Mail\WelcomeAccountMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use App\Services\QuotaEnforcementService;
use Inertia\Inertia;

class UserController extends Controller
{
    protected $quotaService;

    public function __construct(QuotaEnforcementService $quotaService)
    {
        $this->quotaService = $quotaService;
    }
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->hasRole('Super Admin')) {
            // Super Admins see all users
            $users = User::with(['roles.permissions', 'stations', 'adminQuota'])
                ->withCount('teamMembers')
                ->latest()
                ->paginate(15);
        } else {
            // Admins see themselves + users attached to their admin_id (their team)
            $users = User::with('roles.permissions')
                ->where('id', $user->id)
                ->orWhere('admin_id', $user->id)
                ->latest()
                ->paginate(15);
        }

        return Inertia::render('Admin/Users', [
            'users' => $users,
            'canCreateAdmin' => $user->hasRole('Super Admin'),
        ]);
    }

    public function teamMembers(Request $request, User $admin)
    {
        // Security check
        if (!$request->user()->hasRole('Super Admin')) {
            abort(403);
        }

        $users = User::where('admin_id', $admin->id)
            ->with('roles')
            ->latest()
            ->paginate(15);

        return Inertia::render('Admin/TeamView', [
            'admin' => $admin,
            'users' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('Super Admin');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'role' => 'required|string|exists:roles,name',
            // Optional fields for Admin creation
            'radio_name' => 'nullable|string|max:255',
            'max_storage_gb' => 'nullable|integer|min:1',
            'max_stations' => 'nullable|integer|min:1',
            'max_team_members' => 'nullable|integer|min:0',
            'storage_driver' => 'nullable|string|in:local,s3',
            'expires_at' => 'nullable|date',
        ]);

        // Security check: Only Super Admins can assign 'Admin' or 'Super Admin'
        if (!$isSuperAdmin && in_array($validated['role'], ['Admin', 'Super Admin'])) {
            abort(403, 'Unauthorized to create this role.');
        }

        // Auto-generate a random password
        $plainPassword = Str::password(12);

        $newUser = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($plainPassword),
            // If an Admin creates this user, link them as a Team Member.
            'admin_id' => $isSuperAdmin ? null : $user->id,
        ]);

        $newUser->assignRole($validated['role']);

        // Admin Specific Initialization (Quotas, Station, Mount Point & Credentials)
        if ($isSuperAdmin && $validated['role'] === 'Admin') {
            // Setup Quota and Storage using Service
            $this->quotaService->setupNewAdmin($newUser, [
                'max_storage_gb' => $validated['max_storage_gb'] ?? 10,
                'storage_driver' => $validated['storage_driver'] ?? 'local',
                'expires_at' => $validated['expires_at'] ?? null,
                'max_stations' => $validated['max_stations'] ?? 1,
                'max_team_members' => $validated['max_team_members'] ?? 5,
            ]);

            // Always create a Radio Station for the Admin
            $stationName = !empty($validated['radio_name']) ? $validated['radio_name'] : $newUser->name . "'s Radio";
            $station = $newUser->stations()->create([
                'name' => $stationName,
                'is_active' => true,
            ]);

            // Generate unique 5-character alphanumeric mount point path
            do {
                $mountPath = '/' . strtolower(Str::random(5));
            } while (\App\Models\MountPoint::where('path', $mountPath)->exists());

            // Auto-generate source password for broadcasting software
            $sourcePassword = Str::random(16);

            // Create the mount point with connection credentials
            $station->mountPoints()->create([
                'path' => $mountPath,
                'status' => 'assigned',
                'format' => 'mp3',
                'bitrate' => 128,
                'is_default' => true,
                'max_listeners' => 100,
                'source_password' => $sourcePassword,
                'is_active' => true,
            ]);
        }

        // Send welcome email with credentials
        Mail::to($newUser->email)->send(new WelcomeAccountMail($newUser, $plainPassword));

        return redirect()->back()->with('success', "Account for {$newUser->name} created! Login credentials sent to {$newUser->email}.");
    }

    public function update(Request $request, User $user)
    {
        $currentUser = $request->user();
        $isSuperAdmin = $currentUser->hasRole('Super Admin');

        // Security: standard Admins can only edit their own team members
        if (!$isSuperAdmin && $user->admin_id !== $currentUser->id) {
            abort(403, 'Unauthorized to edit this user.');
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8|confirmed',
            'role' => 'required|string|exists:roles,name',
            // Optional Admin fields
            'radio_name' => 'nullable|string|max:255',
            'max_storage_gb' => 'nullable|integer|min:1',
            'storage_driver' => 'nullable|string|in:local,s3',
            'expires_at' => 'nullable|date',
        ]);

        if (!$isSuperAdmin && in_array($validated['role'], ['Admin', 'Super Admin'])) {
            abort(403, 'Unauthorized to assign this role.');
        }

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        
        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        if ($user->roles->pluck('name')->first() !== $validated['role']) {
            $user->syncRoles([$validated['role']]);
        }

        // Admin Specific Updates
        if ($isSuperAdmin && $validated['role'] === 'Admin') {
            $user->adminQuota()->updateOrCreate([], [
                'max_storage_gb' => $validated['max_storage_gb'] ?? 10,
                'storage_driver' => $validated['storage_driver'] ?? 'local',
                'expires_at' => $validated['expires_at'],
            ]);

            if (!empty($validated['radio_name'])) {
                $station = $user->stations()->first();
                if ($station) {
                    $station->update(['name' => $validated['radio_name']]);
                } else {
                    $user->stations()->create(['name' => $validated['radio_name'], 'is_active' => true]);
                }
            }
        }

        return redirect()->back()->with('success', 'User profile successfully updated!');
    }

    public function destroy(Request $request, User $user)
    {
        $currentUser = $request->user();
        $isSuperAdmin = $currentUser->hasRole('Super Admin');

        // Prevent self-deletion
        if ($currentUser->id === $user->id) {
            abort(400, 'You cannot delete your own account from here.');
        }

        // Security: standard Admins can only delete their own team members
        if (!$isSuperAdmin && $user->admin_id !== $currentUser->id) {
            abort(403, 'Unauthorized to delete this user.');
        }

        $user->delete();

        return redirect()->back()->with('success', 'User successfully deleted.');
    }

    public function resetPassword(Request $request, User $user)
    {
        if (!$request->user()->hasRole('Super Admin')) {
            abort(403);
        }

        $status = Password::broker()->sendResetLink(['email' => $user->email]);

        return $status === Password::RESET_LINK_SENT
            ? back()->with('success', 'Password reset link sent to ' . $user->email)
            : back()->withErrors(['email' => __($status)]);
    }

    public function block(Request $request, User $user)
    {
        if (!$request->user()->hasRole('Super Admin')) {
            abort(403);
        }

        // Block the admin
        $user->update(['is_active' => false]);

        // Block all team members
        User::where('admin_id', $user->id)->update(['is_active' => false]);

        // Disable all stations
        $user->stations()->update(['is_active' => false]);

        // Send Email
        Mail::to($user->email)->send(new AccountBlockedNotification($user));

        return redirect()->back()->with('success', "Account for {$user->name} and their team has been blocked.");
    }
}
