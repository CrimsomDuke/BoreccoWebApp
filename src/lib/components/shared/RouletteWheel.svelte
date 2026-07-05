<script lang="ts">
    import { onMount, onDestroy } from 'svelte';

    interface Props {
        items: string[];
        onComplete?: (index: number, item: string) => void;
        size?: number;
        colors?: string[];
        duration?: number;
    }

    const {
        items,
        onComplete = () => {},
        size = 400,
        colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
            '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
        ],
        duration = 4000
    }: Props = $props();

    let spinning = $state(false);
    let rotation = $state(0);
    let selectedIndex = $state(-1);
    let animationId: number | null = null;
    let startTime: number | null = null;
    let startRotation: number = 0;

    const segmentAngle = 360 / items.length;
    const containerSize = size;
    const radius = size / 2;

    function getSegmentColor(index: number): string {
        return colors[index % colors.length];
    }

    function spin() {
        if (spinning || items.length === 0) return;
        
        spinning = true;
        selectedIndex = -1;
        startRotation = rotation % 360;
        startTime = null;

        // Random target: at least 5 full rotations + random position
        const extraSpins = 5 + Math.random() * 5;
        const targetRotation = startRotation + extraSpins * 360 + Math.random() * 360;
        
        const startRotationValue = rotation;
        const targetRotationValue = targetRotation;
        const startTimeValue = performance.now();

        function animate(time: number) {
            if (!startTimeValue) return;
            
            const elapsed = time - startTimeValue;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out cubic
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentRotation = startRotationValue + (targetRotationValue - startRotationValue) * easeOut;
            
            rotation = currentRotation;
            
            if (progress < 1) {
                animationId = requestAnimationFrame(animate);
            } else {
                rotation = targetRotationValue;
                spinning = false;
                
                // Calculate which segment is selected (pointer is at top)
                const normalizedRotation = ((360 - (rotation % 360)) + 360) % 360;
                selectedIndex = Math.floor(normalizedRotation / segmentAngle) % items.length;
                
                onComplete(selectedIndex, items[selectedIndex]);
                animationId = null;
            }
        }

        animationId = requestAnimationFrame(animate);
    }

    function reset() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        spinning = false;
        rotation = 0;
        selectedIndex = -1;
    }

    onDestroy(() => {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    });
</script>

<div class="roulette-container" style="--size: {containerSize}px;">
    <div class="wheel-wrapper">
        <div class="wheel" style="transform: rotate({rotation}deg);">
            {#each items as item, index}
                <div 
                    class="segment"
                    style="
                        --color: {getSegmentColor(index)};
                        --rotation: {index * segmentAngle}deg;
                        transform: rotate(var(--rotation)) skewY(-{90 - segmentAngle / 2}deg);
                        background: var(--color);
                    "
                >
                    <span class="segment-text">
                        {item.length > 15 ? item.slice(0, 15) + '...' : item}
                    </span>
                </div>
            {/each}
        </div>
        
        <div class="pointer">▼</div>
    </div>

    <div class="controls">
        <button on:click={spin} disabled={spinning || items.length === 0}>
            {spinning ? 'Spinning...' : 'Spin!'}
        </button>
        <button on:click={reset} disabled={!spinning && selectedIndex === -1}>
            Reset
        </button>
    </div>

    {#if selectedIndex >= 0}
        <div class="result">
            <p>Selected: <strong>{items[selectedIndex]}</strong></p>
        </div>
    {/if}
</div>

<style>
    .roulette-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.5rem;
        padding: 1rem;
    }

    .wheel-wrapper {
        position: relative;
        width: var(--size);
        height: var(--size);
    }

    .wheel {
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;
        border: 4px solid rgba(255,255,255,0.2);
        box-shadow: 0 0 40px rgba(0,0,0,0.3);
        transition: none;
    }

    .segment {
        position: absolute;
        top: 0;
        left: 50%;
        width: 50%;
        height: 50%;
        transform-origin: 0% 100%;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding-top: 15px;
        border: 1px solid rgba(255,255,255,0.15);
        overflow: hidden;
    }

    .segment-text {
        transform: rotate(90deg);
        font-size: 0.8rem;
        font-weight: 600;
        color: white;
        text-shadow: 0 1px 3px rgba(0,0,0,0.3);
        white-space: nowrap;
        padding: 0 2px;
    }

    .pointer {
        position: absolute;
        top: -15px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 2.5rem;
        color: #FFD700;
        z-index: 10;
        filter: drop-shadow(0 0 8px rgba(255,215,0,0.6));
        line-height: 1;
    }

    .controls {
        display: flex;
        gap: 1rem;
    }

    .controls button {
        padding: 0.6rem 2rem;
        font-size: 1rem;
        font-weight: 600;
        border: none;
        border-radius: 50px;
        cursor: pointer;
        transition: all 0.2s ease;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    .controls button:first-child {
        background: linear-gradient(135deg, #FF6B6B, #FF4757);
        color: white;
        box-shadow: 0 4px 15px rgba(255,71,87,0.3);
    }

    .controls button:first-child:hover:not(:disabled) {
        transform: scale(1.05);
        box-shadow: 0 6px 25px rgba(255,71,87,0.4);
    }

    .controls button:last-child {
        background: rgba(255,255,255,0.1);
        color: rgba(255,255,255,0.6);
        border: 1px solid rgba(255,255,255,0.2);
    }

    .controls button:last-child:hover:not(:disabled) {
        background: rgba(255,255,255,0.2);
        color: white;
    }

    .controls button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        transform: none !important;
    }

    .result {
        padding: 0.75rem 1.5rem;
        background: rgba(255,215,0,0.1);
        border: 1px solid rgba(255,215,0,0.2);
        border-radius: 8px;
        color: #FFD700;
        animation: fadeIn 0.5s ease;
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: scale(0.9); }
        to { opacity: 1; transform: scale(1); }
    }
</style>