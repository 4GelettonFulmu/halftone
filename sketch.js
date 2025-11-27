let video;
let handPose;
let hands = [];
let statusElement;

// Halftone settings
let dotSize = 8;
let dotSpacing = 10;
let contractionAmount = 0;
let targetContraction = 0;

// Fist detection
let wasFist = false;
let isFist = false;

// Particles for burst effect
let particles = [];

// Canvas dimensions
const canvasWidth = 640;
const canvasHeight = 480;

function preload() {
    // Load the handPose model
    handPose = ml5.handPose({flipped: true});
}

function setup() {
    let canvas = createCanvas(canvasWidth, canvasHeight);
    canvas.parent('canvas-container');

    // Create video capture
    video = createCapture(VIDEO);
    video.size(canvasWidth, canvasHeight);
    video.hide();

    statusElement = document.getElementById('status');

    // Start detecting hands
    handPose.detectStart(video, gotHands);

    setTimeout(() => {
        statusElement.textContent = 'Ready! Make a fist to interact.';
    }, 2000);
}

function draw() {
    background(20);

    // Update contraction smoothly
    contractionAmount = lerp(contractionAmount, targetContraction, 0.1);

    // Draw halftone effect
    drawHalftone();

    // Update and draw particles
    updateParticles();

    // Check for fist state changes
    checkFistTransition();
}

function gotHands(results) {
    hands = results;

    // Detect if fist is clenched
    if (hands.length > 0) {
        isFist = detectFist(hands[0]);
    } else {
        isFist = false;
    }

    // Update target contraction based on fist state
    if (isFist) {
        targetContraction = 1.0;
    } else {
        targetContraction = 0.0;
    }
}

function detectFist(hand) {
    // Get landmarks
    const landmarks = hand.keypoints;

    // Index: 0 = wrist, 4 = thumb tip, 8 = index tip, 12 = middle tip, 16 = ring tip, 20 = pinky tip
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];

    // Calculate distances from fingertips to wrist
    const indexDist = dist(indexTip.x, indexTip.y, wrist.x, wrist.y);
    const middleDist = dist(middleTip.x, middleTip.y, wrist.x, wrist.y);
    const ringDist = dist(ringTip.x, ringTip.y, wrist.x, wrist.y);
    const pinkyDist = dist(pinkyTip.x, pinkyTip.y, wrist.x, wrist.y);

    // Calculate average distance
    const avgDist = (indexDist + middleDist + ringDist + pinkyDist) / 4;

    // Get palm base reference (landmark 9 - middle finger base)
    const palmBase = landmarks[9];
    const palmDist = dist(palmBase.x, palmBase.y, wrist.x, wrist.y);

    // If fingertips are close to palm (ratio is small), it's a fist
    const ratio = avgDist / palmDist;

    return ratio < 1.5; // Threshold for fist detection
}

function checkFistTransition() {
    // Detect when fist is released (transition from fist to open hand)
    if (wasFist && !isFist && contractionAmount > 0.5) {
        createBurst();
        statusElement.textContent = 'Burst! 💥';
        setTimeout(() => {
            statusElement.textContent = 'Ready! Make a fist to interact.';
        }, 1000);
    } else if (isFist && !wasFist) {
        statusElement.textContent = 'Fist detected! Contracting...';
    }

    wasFist = isFist;
}

function drawHalftone() {
    video.loadPixels();

    for (let y = 0; y < canvasHeight; y += dotSpacing) {
        for (let x = 0; x < canvasWidth; x += dotSpacing) {
            // Get pixel color from video (flipped horizontally)
            let flippedX = canvasWidth - x;
            let index = (flippedX + y * canvasWidth) * 4;

            let r = video.pixels[index];
            let g = video.pixels[index + 1];
            let b = video.pixels[index + 2];
            let a = video.pixels[index + 3];

            // Skip if transparent/no content
            if (a < 10) continue;

            // Calculate brightness
            let brightness = (r + g + b) / 3;

            // Map brightness to dot size
            let size = map(brightness, 0, 255, dotSpacing * 0.9, 2);

            // Apply contraction effect
            if (contractionAmount > 0) {
                let centerX = canvasWidth / 2;
                let centerY = canvasHeight / 2;

                // Calculate distance from center
                let dx = x - centerX;
                let dy = y - centerY;

                // Apply contraction - pull dots toward center
                let contractionFactor = 1 - contractionAmount * 0.4;
                let newX = centerX + dx * contractionFactor;
                let newY = centerY + dy * contractionFactor;

                // Increase dot size during contraction for visual effect
                size *= (1 + contractionAmount * 0.3);

                // Draw the halftone dot in black and white
                fill(brightness);
                noStroke();
                circle(newX, newY, size);
            } else {
                // Normal halftone rendering
                fill(brightness);
                noStroke();
                circle(x, y, size);
            }
        }
    }
}

function createBurst() {
    // Create particles from the current halftone positions
    video.loadPixels();

    for (let y = 0; y < canvasHeight; y += dotSpacing * 2) {
        for (let x = 0; x < canvasWidth; x += dotSpacing * 2) {
            // Get pixel color from video (flipped)
            let flippedX = canvasWidth - x;
            let index = (flippedX + y * canvasWidth) * 4;

            let r = video.pixels[index];
            let g = video.pixels[index + 1];
            let b = video.pixels[index + 2];
            let a = video.pixels[index + 3];

            // Only create particles where there's content
            if (a > 10) {
                let brightness = (r + g + b) / 3;

                // Only create particles from darker areas (body silhouette)
                if (brightness < 180) {
                    // Calculate position with contraction applied
                    let centerX = canvasWidth / 2;
                    let centerY = canvasHeight / 2;
                    let dx = x - centerX;
                    let dy = y - centerY;
                    let contractionFactor = 1 - contractionAmount * 0.4;
                    let startX = centerX + dx * contractionFactor;
                    let startY = centerY + dy * contractionFactor;

                    // Create particle with random colorful colors
                    particles.push({
                        x: startX,
                        y: startY,
                        vx: random(-8, 8),
                        vy: random(-8, 8),
                        size: random(5, 15),
                        color: color(random(100, 255), random(100, 255), random(100, 255)),
                        life: 255,
                        rotation: random(TWO_PI)
                    });
                }
            }
        }
    }
}

function updateParticles() {
    // Update and draw all particles
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];

        // Update position
        p.x += p.vx;
        p.y += p.vy;

        // Apply gravity
        p.vy += 0.3;

        // Add some drag
        p.vx *= 0.98;
        p.vy *= 0.98;

        // Update rotation
        p.rotation += 0.1;

        // Fade out
        p.life -= 3;

        // Draw particle as a square
        push();
        translate(p.x, p.y);
        rotate(p.rotation);
        fill(red(p.color), green(p.color), blue(p.color), p.life);
        noStroke();
        rectMode(CENTER);
        rect(0, 0, p.size, p.size);
        pop();

        // Remove dead particles
        if (p.life <= 0 || p.y > canvasHeight + 50) {
            particles.splice(i, 1);
        }
    }
}
