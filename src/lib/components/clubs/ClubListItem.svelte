

<script lang="ts"> 

    import type { ClubDTO } from "$lib/dtos/club_dtos";

    interface Props {
        club: ClubDTO;
    }

    const { club } : Props = $props();

    // Convert hex color to rgba for gradient effect
    function hexToRgba(hex: string, alpha: number = 0.15): string {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
</script>

<div 
    class="club-card" 
    style="--club-color: {club.hexRepresentativeColor};"
>
    <div class="club-color-bar" style="background: {club.hexRepresentativeColor};"></div>
    
    <div class="club-content">
        <div class="club-top">
            <span class="club-code">{club.code}</span>
            <span class="club-members">{club.membersCount} members</span>
        </div>
        
        <h4 class="club-name">{club.name}</h4>
        <p class="club-desc">{club.description}</p>
        
        <div class="club-bottom">
            <span class="club-score">Score: {club.totalScore}</span>
            <button class="club-action" style="--club-color: {club.hexRepresentativeColor};">
                Explore
            </button>
        </div>
    </div>
</div>

<style>
    .club-card {
        background: rgba(255, 255, 255, 0.03);
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.06);
        transition: all 0.3s ease;
        height: 100%;
        min-width: 250px;
    }

    .club-card:hover {
        border-color: var(--club-color);
        box-shadow: 0 40px 20px rgba(0, 0, 0, 0.3);
        transform: translateY(-2px);
        padding: 0.5rem 1.2rem 1.2rem;
    }

    .club-color-bar {
        height: 3px;
        width: 100%;
        opacity: 0.8;
    }

    .club-content {
        padding: 1rem 1.25rem 1.25rem;
        display: flex;
        flex-direction: column;
        height: calc(100% - 3px);
    }

    .club-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }

    .club-code {
        font-size: 0.6rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: rgba(255, 255, 255, 0.4);
        background: rgba(255, 255, 255, 0.05);
        padding: 0.15rem 0.5rem;
        border-radius: 4px;
    }

    .club-members {
        font-size: 0.7rem;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.5);
    }

    .club-name {
        font-size: 1rem;
        font-weight: 700;
        color: white;
        margin: 0 0 0.25rem 0;
        line-height: 1.3;
    }

    .club-desc {
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.5);
        line-height: 1.5;
        margin: 0 0 0.75rem 0;
        flex: 1;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .club-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 0.75rem;
        border-top: 1px solid rgba(255, 255, 255, 0.04);
    }

    .club-score {
        font-size: 0.7rem;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.3);
    }

    .club-action {
        font-size: 0.65rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        padding: 0.25rem 0.75rem;
        border: none;
        border-radius: 4px;
        background: var(--club-color);
        color: white;
        opacity: 0.7;
        transition: all 0.2s ease;
        cursor: pointer;
    }

    .club-action:hover {
        opacity: 1;
        transform: scale(1.02);
    }
</style>