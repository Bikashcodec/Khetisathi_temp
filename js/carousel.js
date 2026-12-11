const carousel = document.querySelector('.carousel');
const track    = document.querySelector('.carousel-track');
const slides   = document.querySelectorAll('.slide');
const dotsBox  = document.querySelector('.carousel-dots');

// ---------- Easy settings: change these numbers ----------
const IMAGE_TIME = 2500;  // how long each image stays (1000 = 1 second)
const EARLY      = 0.4;   // video starts sliding this many seconds before it ends

let current = 0;      // which slide we are on (0 = first)
let timer;            // used for automatic sliding
let hovering = false; // true while the mouse is over the carousel

// Make one dot for every slide
slides.forEach(function (slide, i) {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    dot.addEventListener('click', function () { goTo(i); });
    dotsBox.appendChild(dot);
});
const dots = document.querySelectorAll('.dot');

// Show a slide by number
function goTo(n) {
    current = (n + slides.length) % slides.length;   // loops around at the ends
    track.style.transform = 'translateX(-' + current * 100 + '%)';

    dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === current);
    });

    // Stop and rewind every video, then play the one on this slide (if any)
    slides.forEach(function (slide) {
        const v = slide.querySelector('video');
        if (v) { v.pause(); v.currentTime = 0; }
    });
    const video = slides[current].querySelector('video');
    if (video) { video.play().catch(function () {}); }

    scheduleNext();
}

// Decide when to move to the next slide
function scheduleNext() {
    clearTimeout(timer);
    if (hovering) return;

    // On a video slide, the video decides when to move on (see below)
    if (slides[current].querySelector('video')) return;

    timer = setTimeout(function () { goTo(current + 1); }, IMAGE_TIME);
}

// Video slides: move on just before the video ends, so it feels instant
slides.forEach(function (slide, i) {
    const v = slide.querySelector('video');
    if (!v) return;

    v.addEventListener('timeupdate', function () {
        const timeLeft = v.duration - v.currentTime;
        if (i === current && !hovering && timeLeft < EARLY) {
            goTo(current + 1);
        }
    });

    // Backup, in case the video ends before the check above runs
    v.addEventListener('ended', function () {
        if (i === current && !hovering) goTo(current + 1);
    });
});

document.querySelector('.next').addEventListener('click', function () { goTo(current + 1); });
document.querySelector('.prev').addEventListener('click', function () { goTo(current - 1); });

// Pause automatic sliding while the mouse is over the carousel
carousel.addEventListener('mouseenter', function () {
    hovering = true;
    clearTimeout(timer);
});

carousel.addEventListener('mouseleave', function () {
    hovering = false;
    const video = slides[current].querySelector('video');
    if (video) {
        // if the video is finished (or nearly), move on right away
        if (video.ended || video.duration - video.currentTime < EARLY) {
            goTo(current + 1);
        }
    } else {
        scheduleNext();
    }
});

goTo(0);