<?php

namespace App\Listeners;

use App\Models\EmailLog;
use App\Models\User;
use Illuminate\Mail\Events\MessageSent;
use Illuminate\Support\Str;

class LogSentEmail
{
    /**
     * Handle the event.
     */
    public function handle(MessageSent $event): void
    {
        $message = $event->message;

        $toAddresses = $message->getTo();
        $toEmail = '';
        foreach ($toAddresses as $address) {
            $toEmail = $address->getAddress();
            break;
        }

        $subject = $message->getSubject() ?? 'No Subject';
        $mailableClass = $event->data['__mailable_class'] ?? get_class($event->message);

        // Find user by email
        $user = User::where('email', $toEmail)->first();

        // Generate tracking token
        $trackingToken = Str::uuid()->toString();

        EmailLog::create([
            'user_id' => $user?->id,
            'to_email' => $toEmail,
            'subject' => $subject,
            'mailable_class' => $mailableClass,
            'status' => 'sent',
            'tracking_token' => $trackingToken,
        ]);
    }
}
