<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jualin - Platform Jual Beli Mahasiswa</title>

    {{-- Icon tab (Favicon) --}}
    <link rel="icon" type="image/png" href="/images/icon-baru.png">

    {{-- Google Fonts: Inter, Space Grotesk, JetBrains Mono --}}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700;800&display=swap" rel="stylesheet">

    {{-- Vite directive untuk React Refresh dan Assets --}}
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/main.tsx'])
</head>
<body class="antialiased bg-[#FAF7FC] text-[#1F1235]">
    <div id="app"></div>
</body>
</html>
