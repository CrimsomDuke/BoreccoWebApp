<script lang="ts">

    const menuItems = [
        { id: "home", label: "Home", href: "/" },
        { id: "about", label: "About", href: "/about" },
        { id: "contact", label: "Contact", href: "/contact" }
    ]
</script>

<nav>
    <div class="logo">
        <h1>Borecco</h1>
    </div>

    {#each menuItems as item}
        <a href={item.href} class="nav-link">{item.label}</a>
    {/each}
</nav>

<style>
    nav {
        display: flex;
        align-items: center;
        padding: 16px 24px;
        background-color: #2a2a2f;
    }

    .logo h1 {
        font-size: 1.5rem;
    }

    .nav-link {
        margin-left: 16px;
        color: #ffffff;
        text-decoration: none;
    }

    .nav-link:hover {
        text-decoration: underline;
    }
</style>