<script lang="ts">
    import { onDestroy } from 'svelte';

    interface Props {
        items: string[];
        onStart?: () => void;
        onComplete: (index: number, item: string) => void;
        colors?: string[];
        duration?: number;
        highlightColor?: string;
        itemHeight?: number;
    }

    const {
        items,
        onStart = () => {},
        onComplete = (index, item) => {},
        colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
            '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
            '#F8C471', '#82E0AA', '#F1948A', '#85929E', '#73C6B6'
        ],
        duration = 3000,
        highlightColor = '#FFD700',
        itemHeight = 60
    }: Props = $props();

    let spinning = $state(false);
    let selectedIndex = $state(-1);
    let highlightIndex = $state(0);
    let intervalId: NodeJS.Timeout | null = null;
    let speed = 80; // ms per step, starts fast
    let currentStep = 0;
    let totalSteps = 0;

    function getSegmentColor(index: number): string {
        return colors[index % colors.length];
    }

    function spin() {
        if (spinning || items.length === 0) return;
        
        spinning = true;
        selectedIndex = -1;
        onStart();

        // Calculate random target
        // Minimum 15-25 steps, then random
        const minSteps = 15 + Math.floor(Math.random() * 10);
        const randomOffset = Math.floor(Math.random() * items.length);
        totalSteps = minSteps + randomOffset;
        currentStep = 0;
        speed = 60; // Fast start

        // Start cycling
        let lastTime = performance.now();

        console.log("Spinning started. Total steps:", totalSteps, "Random offset:", randomOffset);
        
        function cycle() {
            if (currentStep >= totalSteps) {
                // Stop spinning
                spinning = false;
                selectedIndex = highlightIndex;
                onComplete(selectedIndex, items[selectedIndex]);
                console.log("Spinning completed. Selected index:", selectedIndex, "Selected item:", items[selectedIndex]);
                intervalId = null;
                return;
            }

            // Move to next item
            highlightIndex = (highlightIndex + 1) % items.length;
            currentStep++;

            // Gradually slow down (decelerate)
            const progress = currentStep / totalSteps;
            // Start fast, end slow
            speed = 60 + (progress * progress) * 400; // 60ms to 460ms

            // Schedule next step
            intervalId = setTimeout(cycle, speed);
        }

        // Start cycling
        cycle();
    }

    function reset() {
        if (intervalId) {
            clearTimeout(intervalId);
            intervalId = null;
        }
        spinning = false;
        selectedIndex = -1;
        highlightIndex = 0;
    }

    onDestroy(() => {
        if (intervalId) {
            clearTimeout(intervalId);
            intervalId = null;
        }
    });
</script>

<div class="selector-container">
    <div class="selector-header">
        <h2>Random Selector</h2>
        <p class="subtitle">Press spin to randomly select an option</p>
    </div>

    <div class="selector-grid" style="--item-height: {itemHeight}px;">
        {#each items as item, index}
            <div 
                class="selector-item {highlightIndex === index ? 'highlighted' : ''}"
                style="
                    background: {getSegmentColor(index)};
                "
            >
                <span class="item-label">{item}</span>
            </div>
        {/each}
    </div>

    <div class="controls">
        <button on:click={spin} disabled={spinning || items.length === 0}>
            {spinning ? 'Selecting...' : 'SPIN'}
        </button>
        <button on:click={reset} disabled={!spinning && selectedIndex === -1}>
            Reset
        </button>
    </div>

    {#if selectedIndex >= 0 && !spinning}
        <div class="result">
            <div class="result-content">
                <span class="result-icon">🎉</span>
                <div>
                    <p class="result-label">Selected:</p>
                    <p class="result-item"><strong>{items[selectedIndex]}</strong></p>
                </div>
            </div>
        </div>
    {/if}
</div>

<style>
    .selector-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 2rem 1rem;
        max-width: 800px;
        margin: 0 auto;
        gap: 1.5rem;
    }

    .selector-header {
        text-align: center;
    }

    .selector-header h2 {
        font-size: 2rem;
        font-weight: 700;
        margin: 0;
        color: white;
    }

    .selector-header .subtitle {
        color: rgba(255, 255, 255, 0.6);
        margin: 0.25rem 0 0 0;
    }

    .selector-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 0.75rem;
        width: 100%;
        max-width: 700px;
        padding: 1rem;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 16px;
        border: 2px solid rgba(255, 255, 255, 0.05);
        min-height: 200px;
        align-content: start;
    }

    .selector-item {
        position: relative;
        padding: 0.75rem 1rem;
        border-radius: 10px;
        border: 3px solid transparent;
        transition: all 0.08s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: var(--item-height);
        cursor: default;
        color: white;
        font-weight: 600;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
        text-align: center;
        word-break: break-word;
    }

    .item-label {
        font-size: 0.9rem;
        line-height: 1.3;
    }

    .highlighted {
        color: #ffffff;
        font-size: 1.5rem;
        scale: 1.1;
        border-radius: 12px;
        border-width: 8px;
        border-color: rgb(255, 0, 0);
    }


    .controls {
        display: flex;
        gap: 1rem;
    }

    .controls button {
        padding: 0.7rem 2.5rem;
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
        box-shadow: 0 4px 15px rgba(255, 71, 87, 0.3);
    }

    .controls button:first-child:hover:not(:disabled) {
        transform: scale(1.05);
        box-shadow: 0 6px 25px rgba(255, 71, 87, 0.4);
    }

    .controls button:last-child {
        background: rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .controls button:last-child:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.2);
        color: white;
    }

    .controls button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        transform: none !important;
    }

    .result {
        padding: 0.75rem 1.5rem;
        background: rgba(255, 215, 0, 0.1);
        border: 1px solid rgba(255, 215, 0, 0.2);
        border-radius: 12px;
        animation: fadeIn 0.5s ease;
        min-width: 280px;
    }

    .result-content {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .result-icon {
        font-size: 2rem;
    }

    .result-label {
        margin: 0;
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: rgba(255, 215, 0, 0.6);
    }

    .result-item {
        margin: 0;
        font-size: 1.1rem;
        color: #FFD700;
    }

    @media (max-width: 768px) {
        .selector-grid {
            grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
            gap: 0.5rem;
            padding: 0.75rem;
        }

        .selector-item {
            min-height: 50px;
            padding: 0.5rem 0.75rem;
        }

        .item-label {
            font-size: 0.75rem;
        }

        .controls button {
            padding: 0.5rem 1.5rem;
            font-size: 0.85rem;
        }
    }
</style>