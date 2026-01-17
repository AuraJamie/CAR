const video = document.getElementById('v0');
const wrapper = document.getElementById('smooth-wrapper');
const heightProvider = document.getElementById('height-provider');

/**
 * Ultra-Smooth Frame-Accurate Scroll Engine (V8.2)
 * Optimized for luxury automotive video backgrounds.
 * FIXED: Footer anchoring using robust height detection.
 */

const EASE = 0.06;
const EPSILON = 0.001;

let targetY = 0;
let currentY = 0;
let maxScroll = 0;
let videoDuration = 0;

function updateDimensions() {
    // We get the height of the main content + footer
    const contentHeight = wrapper.offsetHeight;

    // Total virtual scroll distance = exact content height
    heightProvider.style.height = `${contentHeight}px`;
    maxScroll = Math.max(0, contentHeight - window.innerHeight);
}

window.addEventListener('scroll', () => {
    targetY = window.scrollY;
}, { passive: true });

function syncVideo(time) {
    if (video.readyState >= 2 && videoDuration > 0) {
        const clampedTime = Math.min(Math.max(0, time), videoDuration - 0.01);
        if (Math.abs(video.currentTime - clampedTime) > 0.005) {
            video.currentTime = clampedTime;
        }
    }
}

function tick() {
    const diff = targetY - currentY;

    if (Math.abs(diff) > EPSILON) {
        currentY += diff * EASE;
    } else {
        currentY = targetY;
    }

    // 1. Smoothly transform the visual wrapper
    wrapper.style.transform = `translate3d(0, -${currentY}px, 0)`;

    // 2. Sticky Hero logic - fades out and glides up
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        const fadeThreshold = window.innerHeight * 0.8;
        if (currentY < fadeThreshold) {
            const progress = currentY / fadeThreshold;
            heroContent.style.transform = `translate3d(0, ${currentY * 0.7}px, 0)`;
            heroContent.style.opacity = 1 - progress;
            heroContent.style.visibility = 'visible';
        } else {
            heroContent.style.opacity = 0;
            heroContent.style.visibility = 'hidden';
        }
    }

    // 3. Cinematic Video Sync
    if (maxScroll > 0) {
        const dur = videoDuration || video.duration;
        if (dur > 0) {
            const scrubProgress = currentY / maxScroll;
            // Map the video duration across the entire scrollable area
            // We use 8 seconds of footage now for a longer, more detailed scrub
            const targetVideoTime = scrubProgress * Math.min(dur, 8);
            syncVideo(targetVideoTime);
        }
    }

    requestAnimationFrame(tick);
}

// Polyfill/Helper for initial load
window.addEventListener('load', () => {
    videoDuration = video.duration;

    // Poll for changes in layout (fonts/images) for the first 3 seconds
    let attempts = 0;
    const poll = setInterval(() => {
        updateDimensions();
        attempts++;
        if (attempts > 15) clearInterval(poll);
    }, 200);

    window.scrollTo(0, 0);
    targetY = 0;
    currentY = 0;
    requestAnimationFrame(tick);
});

video.addEventListener('loadedmetadata', () => {
    videoDuration = video.duration;
    updateDimensions();
});

window.addEventListener('resize', updateDimensions);

// Initial Video Setup
video.pause();
video.muted = true;
video.playsInline = true;
video.preload = "auto";
