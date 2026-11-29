<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Kode OTP Jualin</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF7FC; margin: 0; padding: 24px; color: #1F1235; }
    .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 20px; border: 1px solid #EAE2F2; padding: 36px 32px; }
    .header { text-align: center; margin-bottom: 24px; }
    .logo { font-size: 24px; font-weight: 800; color: #5E369C; letter-spacing: -0.5px; }
    .badge { display: inline-block; background-color: #F5EFFC; color: #5E369C; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; border: 1px solid #CE93D8; margin-top: 8px; }
    .title { font-size: 20px; font-weight: 800; color: #1F1235; margin-top: 16px; margin-bottom: 8px; }
    .desc { font-size: 13px; line-height: 1.6; color: #6E5D85; }
    .otp-box { background: #FAF7FC; border: 2px dashed #CE93D8; border-radius: 16px; padding: 20px; text-align: center; margin: 28px 0; }
    .otp-code { font-family: monospace, Courier, sans-serif; font-size: 36px; font-weight: 900; letter-spacing: 10px; color: #5E369C; }
    .footer { text-align: center; font-size: 11px; color: #8A7A9E; margin-top: 28px; border-top: 1px solid #EAE2F2; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">Jualin.</div>
      <div class="badge">Student Marketplace</div>
      <h2 class="title">{{ $purpose }}</h2>
      <p class="desc">Gunakan kode verifikasi berikut untuk melanjutkan proses pada akun Jualin Anda. Kode ini hanya berlaku selama 10 menit.</p>
    </div>

    <div class="otp-box">
      <div class="otp-code">{{ $otp }}</div>
    </div>

    <p class="desc" style="font-size: 12px; text-align: center;">
      <strong>Penting:</strong> Jangan berikan kode OTP ini kepada siapa pun termasuk pihak yang mengatasnamakan Jualin.
    </p>

    <div class="footer">
      &copy; {{ date('Y') }} Jualin - Marketplace Mahasiswa Se-Indonesia.
    </div>
  </div>
</body>
</html>
