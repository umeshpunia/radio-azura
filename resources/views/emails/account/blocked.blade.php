@component('mail::message')
# Account Suspended

Hello {{ $name }},

Your Radio Azura account and all related network stations have been administratively disabled. 

For the next 30 days, your data will remain securely archived on our servers. However, **your account and all its data will be permanently deleted after 30 days** if the suspension is not lifted.

If you believe this is an error, please contact the system administrator immediately.

Thanks,<br>
The {{ config('app.name') }} Team
@endcomponent
