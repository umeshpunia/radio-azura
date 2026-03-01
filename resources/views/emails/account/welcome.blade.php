<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml">
<head>
    <meta charset="utf-8">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
    <title>Welcome to {{ $appName }}</title>
    <style>
        /* Reset */
        body, table, td, p, a, li, blockquote { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }

        body {
            margin: 0; padding: 0; width: 100%; height: 100%;
            background-color: #f0f2f5;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            color: #1a1a2e;
        }

        .email-wrapper { width: 100%; background-color: #f0f2f5; padding: 40px 0; }
        .email-container { max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }

        .email-header {
            background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #a855f7 100%);
            padding: 48px 40px 40px;
            text-align: center;
        }
        .email-header .logo-icon {
            display: inline-block;
            width: 56px; height: 56px;
            background: rgba(255,255,255,0.2);
            border-radius: 14px;
            line-height: 56px;
            font-size: 28px;
            margin-bottom: 20px;
        }
        .email-header h1 {
            margin: 0; padding: 0;
            font-size: 26px; font-weight: 800;
            color: #ffffff;
            letter-spacing: -0.5px;
        }
        .email-header p {
            margin: 8px 0 0; padding: 0;
            font-size: 15px;
            color: rgba(255,255,255,0.85);
        }

        .email-body { padding: 40px; }
        .email-body p { font-size: 15px; line-height: 1.7; color: #4a4a6a; margin: 0 0 16px; }
        .email-body .greeting { font-size: 17px; font-weight: 600; color: #1a1a2e; }

        .credential-card {
            background: #f8f7ff;
            border: 1px solid #e8e5f8;
            border-radius: 12px;
            padding: 24px;
            margin: 24px 0;
        }
        .credential-card .label {
            display: block;
            font-size: 10px; font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #7c7c9c;
            margin-bottom: 4px;
        }
        .credential-card .value {
            display: block;
            font-size: 15px; font-weight: 600;
            color: #1a1a2e;
            margin-bottom: 16px;
            word-break: break-all;
        }
        .credential-card .value:last-child { margin-bottom: 0; }
        .credential-card .password-value {
            font-family: 'SF Mono', 'Consolas', 'Liberation Mono', Menlo, monospace;
            background: #ffffff;
            border: 1px dashed #d0cde8;
            border-radius: 8px;
            padding: 10px 14px;
            font-size: 16px;
            font-weight: 700;
            color: #4f46e5;
            letter-spacing: 1px;
        }

        .role-badge {
            display: inline-block;
            background: linear-gradient(135deg, #4f46e5, #7c3aed);
            color: #ffffff;
            font-size: 11px; font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            padding: 5px 14px;
            border-radius: 20px;
            margin-bottom: 20px;
        }

        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
            color: #ffffff !important;
            font-size: 15px; font-weight: 700;
            text-decoration: none;
            padding: 14px 36px;
            border-radius: 10px;
            margin: 8px 0 24px;
            letter-spacing: 0.3px;
        }
        .cta-button:hover { opacity: 0.9; }

        .divider { height: 1px; background: #eeedf5; margin: 28px 0; }

        .security-note {
            background: #fffbeb;
            border: 1px solid #fde68a;
            border-radius: 10px;
            padding: 16px 20px;
            font-size: 13px;
            color: #92400e;
            line-height: 1.6;
        }
        .security-note strong { color: #78350f; }

        .email-footer {
            background: #f8f7ff;
            border-top: 1px solid #eeedf5;
            padding: 28px 40px;
            text-align: center;
        }
        .email-footer p { font-size: 12px; color: #9ca3af; margin: 0 0 4px; line-height: 1.6; }
        .email-footer a { color: #6366f1; text-decoration: none; }

        @media only screen and (max-width: 600px) {
            .email-wrapper { padding: 16px !important; }
            .email-container { border-radius: 12px !important; }
            .email-header { padding: 32px 24px 28px !important; }
            .email-header h1 { font-size: 22px !important; }
            .email-body { padding: 28px 24px !important; }
            .credential-card { padding: 20px !important; }
            .email-footer { padding: 24px !important; }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <div class="email-container">

            {{-- Header --}}
            <div class="email-header">
                <img src="{{ asset('logo.png') }}" alt="{{ $appName }}" style="width: 56px; height: 56px; border-radius: 14px; margin-bottom: 20px; object-fit: contain;" />
                <h1>Welcome to {{ $appName }}</h1>
                <p>Your broadcasting account is ready to go</p>
            </div>

            {{-- Body --}}
            <div class="email-body">
                <p class="greeting">Hi {{ $userName }},</p>
                <p>Your account has been created and you're all set to get started. Below are your login credentials — please keep them safe.</p>

                <div style="text-align: center;">
                    <span class="role-badge">{{ $roleName }}</span>
                </div>

                {{-- Credentials Card --}}
                <div class="credential-card">
                    <span class="label">Login URL</span>
                    <span class="value"><a href="{{ $loginUrl }}" style="color: #4f46e5; text-decoration: none;">{{ $loginUrl }}</a></span>

                    <span class="label">Email Address</span>
                    <span class="value">{{ $userEmail }}</span>

                    <span class="label">Temporary Password</span>
                    <div class="password-value">{{ $plainPassword }}</div>
                </div>

                <div style="text-align: center;">
                    <a href="{{ $loginUrl }}" class="cta-button">Sign In to Your Dashboard →</a>
                </div>

                <div class="divider"></div>

                <div class="security-note">
                    <strong>🔒 Security Reminder:</strong> For your safety, please change your password immediately after your first login. Go to <strong>Settings → Security</strong> in your dashboard.
                </div>
            </div>

            {{-- Footer --}}
            <div class="email-footer">
                <p>&copy; {{ date('Y') }} {{ $appName }}. All rights reserved.</p>
                <p>This is an automated message — please do not reply directly.</p>
            </div>

        </div>

        {{-- Tracking pixel for open detection --}}
        <img src="{{ route('email.track', \App\Models\EmailLog::where('to_email', $userEmail)->latest()->first()?->tracking_token ?? 'unknown') }}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;" />

    </div>
</body>
</html>
