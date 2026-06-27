<script lang="ts">
    const menuItems = [
        { id: 'home', label: 'Home', href: '/' },
        { id: 'books', label: 'Books', href: '/books' },
        { id: 'ranking', label: 'Ranking', href: '/ranking' },
        { id: 'clubs', label: 'Clubs', href: '/clubs' },
        { id: 'profile', label: 'Profile', href: '/user/me' },
        { id: 'recommendations', label: 'Recommendations', href: '/recommendations' },
    ];
</script>

<header class="navbar-wrapper" role="navigation" aria-label="Main navigation">
    <div class="brand">
        <h1>Borecco</h1>
    </div>

    <nav class="nav-links">
        {#each menuItems as item}
            <a class="nav-link" href={item.href}>{item.label}</a>
        {/each}
    </nav>
</header>

<style>
    .navbar-wrapper {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 1.25rem;
        height: 54px;
        background: #0f0f12;
        box-shadow: 0 1px 0 rgba(255,255,255,0.02);
        min-height: 60px;
    }

    .brand h1 {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 600;
        color: #f8f8fb;
        letter-spacing: 0.4px;
    }

    .nav-links {
        display: flex;
        gap: 1.25rem;
        align-items: center;
    }

    .nav-link {
        color: #d6d6db;
        text-decoration: none;
        padding: 0.35rem 0.5rem;
        border-radius: 6px;
        font-weight: 500;
        transition: background 0.12s, color 0.12s;
    }

    .nav-link:hover {
        background: rgba(255,255,255,0.03);
        color: #fff;
    }

    @media (max-width: 640px) {
        .nav-links { gap: 0.75rem; }
        .brand h1 { font-size: 1rem; }
    }
</style>