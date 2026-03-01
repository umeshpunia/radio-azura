<?php

namespace App\Notifications;

use App\Models\Station;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SongChangedNotification extends Notification
{
    use Queueable;

    public function __construct(
        protected Station $station,
        protected string $title,
        protected string $artist,
    ) {}

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("🎵 Now Playing on {$this->station->name}")
            ->greeting("Song Changed!")
            ->line("**{$this->title}** by **{$this->artist}**")
            ->line("Station: {$this->station->name}")
            ->line("Time: " . now()->setTimezone($this->station->timezone ?? 'UTC')->format('H:i:s'))
            ->action('View Station', url("/station/{$this->station->id}"))
            ->salutation('— Radio Azura');
    }
}
