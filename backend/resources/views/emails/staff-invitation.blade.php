<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Staff Invitation</title>
</head>
<body style="font-family: Arial, sans-serif; background: #faf5ef; color: #3b2a22; padding: 32px;">
    <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px; border: 1px solid #e7ddd1;">
        <h2 style="margin-top: 0;">Welcome to Morning Ritual, {{ $user->first_name }}!</h2>
        <p>
            An administrator has created a staff account for you with the role of
            <strong>{{ ucfirst($user->role) }}</strong>.
        </p>
        <p>Click the button below to set your password and sign in:</p>
        <p style="margin: 24px 0;">
            <a href="{{ $setupUrl }}"
               style="display: inline-block; background: #4a3328; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
                Set your password
            </a>
        </p>
        <p style="font-size: 13px; color: #6f5b4f;">
            Or copy this link into your browser:<br>
            <a href="{{ $setupUrl }}" style="color: #4a3328; word-break: break-all;">{{ $setupUrl }}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #eee4d8; margin: 24px 0;">
        <p style="font-size: 12px; color: #8c7769;">
            If you were not expecting this invitation, you can safely ignore this email.
        </p>
    </div>
</body>
</html>