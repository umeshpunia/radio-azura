<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class SetupWizardCommand extends Command
{
    protected $signature = 'radio:setup {--check : Only check dependencies without setup}';
    protected $description = 'Interactive first-run setup wizard for Radio Azura';

    private array $requirements = [
        'extensions' => ['pdo_mysql', 'gd', 'zip', 'mbstring', 'openssl', 'json', 'curl', 'fileinfo', 'tokenizer', 'xml'],
        'binaries' => ['ffmpeg', 'ffprobe'],
    ];

    public function handle(): int
    {
        $this->info('');
        $this->info('  ╔══════════════════════════════════╗');
        $this->info('  ║   Radio Azura Setup Wizard       ║');
        $this->info('  ╚══════════════════════════════════╝');
        $this->info('');

        // Step 1: Check PHP extensions
        $this->line('Step 1/5: Checking PHP extensions...');
        $extensionOk = true;
        foreach ($this->requirements['extensions'] as $ext) {
            if (extension_loaded($ext)) {
                $this->line("  ✓ {$ext}");
            } else {
                $this->warn("  ✗ {$ext} — MISSING");
                $extensionOk = false;
            }
        }

        // Step 2: Check external binaries
        $this->line('');
        $this->line('Step 2/5: Checking external binaries...');
        foreach ($this->requirements['binaries'] as $binary) {
            $found = $this->binaryExists($binary);
            if ($found) {
                $this->line("  ✓ {$binary}");
            } else {
                $this->warn("  ✗ {$binary} — not found in PATH");
            }
        }

        // Check Icecast
        $icecast = $this->binaryExists('icecast2') || $this->binaryExists('icecast');
        $this->line($icecast ? '  ✓ icecast' : '  ⚠ icecast — not found (required for streaming)');

        // Check Liquidsoap
        $liquidsoap = $this->binaryExists('liquidsoap');
        $this->line($liquidsoap ? '  ✓ liquidsoap' : '  ⚠ liquidsoap — not found (required for Auto-DJ)');

        if ($this->option('check')) {
            $this->info('');
            $this->info('Dependency check complete. Use `radio:setup` without --check to run full setup.');
            return $extensionOk ? self::SUCCESS : self::FAILURE;
        }

        // Step 3: APP_KEY
        $this->line('');
        $this->line('Step 3/5: Checking APP_KEY...');
        if (empty(config('app.key'))) {
            $this->call('key:generate');
            $this->line('  ✓ APP_KEY generated.');
        } else {
            $this->line('  ✓ APP_KEY already set.');
        }

        // Step 4: Migrations
        $this->line('');
        $this->line('Step 4/5: Running database migrations...');
        $this->call('migrate', ['--force' => true]);

        // Step 5: Create Super Admin
        $this->line('');
        $this->line('Step 5/5: Creating Super Admin account...');

        $existingAdmin = User::role('Super Admin')->first();
        if ($existingAdmin) {
            $this->line("  ✓ Super Admin already exists: {$existingAdmin->email}");
        } else {
            $name = $this->ask('Admin name', 'Super Admin');
            $email = $this->ask('Admin email');
            $password = $this->secret('Admin password');

            $user = User::create([
                'name' => $name,
                'email' => $email,
                'password' => Hash::make($password),
                'email_verified_at' => now(),
            ]);
            $user->assignRole('Super Admin');

            $this->line("  ✓ Super Admin created: {$email}");
        }

        $this->info('');
        $this->info('🎉 Radio Azura setup complete!');
        $this->info('Run `php artisan serve` to start the development server.');
        return self::SUCCESS;
    }

    private function binaryExists(string $binary): bool
    {
        $command = PHP_OS_FAMILY === 'Windows'
            ? "where {$binary} 2>NUL"
            : "which {$binary} 2>/dev/null";

        exec($command, $output, $exitCode);
        return $exitCode === 0;
    }
}
