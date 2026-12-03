<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    @php
        $seoData = $seo ?? [
            'title' => 'Jualin (Jualinn) - Marketplace Mahasiswa & Jual Beli COD Kampus',
            'description' => 'Jualin (Jualinn) adalah marketplace mahasiswa Indonesia untuk jual beli kebutuhan kuliah, buku, alat lab, barang kos, dan jasa freelance. 0% komisi, COD aman di kampus & langsung chat WhatsApp.',
            'canonical' => 'https://jualinn.my.id/',
            'robots' => 'index, follow',
            'ogType' => 'website',
            'ogImage' => 'https://jualinn.my.id/images/logobaru.png',
            'jsonLd' => [],
            'ssrHtml' => '',
        ];
    @endphp
    <title>{{ $seoData['title'] }}</title>
    <meta name="description" content="{{ $seoData['description'] }}">
    <meta name="robots" content="{{ $seoData['robots'] ?? 'index, follow' }}">
    <link rel="canonical" href="{{ $seoData['canonical'] }}">

    {{-- Open Graph --}}
    <meta property="og:site_name" content="Jualin">
    <meta property="og:type" content="{{ $seoData['ogType'] ?? 'website' }}">
    <meta property="og:title" content="{{ $seoData['title'] }}">
    <meta property="og:description" content="{{ $seoData['description'] }}">
    <meta property="og:url" content="{{ $seoData['canonical'] }}">
    <meta property="og:image" content="{{ $seoData['ogImage'] ?? 'https://jualinn.my.id/images/logobaru.png' }}">
    <meta property="og:locale" content="id_ID">

    {{-- Twitter Card --}}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $seoData['title'] }}">
    <meta name="twitter:description" content="{{ $seoData['description'] }}">
    <meta name="twitter:image" content="{{ $seoData['ogImage'] ?? 'https://jualinn.my.id/images/logobaru.png' }}">

    {{-- JSON-LD Structured Data --}}
    @foreach ($seoData['jsonLd'] ?? [] as $schema)
        <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
    @endforeach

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
    @if (!empty($seoData['ssrHtml']))
        <noscript>{!! $seoData['ssrHtml'] !!}</noscript>
    @endif
</body>
</html>
