let video;
let mic;
let audioLevel = 0;
let smoothedLevel = 0;

// Halftone settings
let dotSize = 8;
let dotSpacing = 10;

// Vibration effect
let vibrationAmount = 0;
let vibrationSpeed = 0;

// Canvas dimensions
let canvasWidth;
let canvasHeight;

function setup() {
    canvasWidth = windowWidth;
    canvasHeight = windowHeight;

    let canvas = createCanvas(canvasWidth, canvasHeight);
    canvas.parent('canvas-container');

    // Create video capture
    video = createCapture(VIDEO);
    video.size(canvasWidth, canvasHeight);
    video.hide();

    // Create audio input
    mic = new p5.AudioIn();
    mic.start();
}

function draw() {
    background(20);

    // Get audio level and smooth it
    audioLevel = mic.getLevel();
    smoothedLevel = lerp(smoothedLevel, audioLevel, 0.2);

    // Map audio level to vibration amount (0-1 range)
    vibrationAmount = map(smoothedLevel, 0, 0.3, 0, 1);
    vibrationAmount = constrain(vibrationAmount, 0, 1);

    // Update vibration speed based on audio
    vibrationSpeed += smoothedLevel * 50;

    // Draw halftone effect with audio reactivity
    drawHalftone();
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

            // Apply vibration effect based on audio
            let offsetX = 0;
            let offsetY = 0;

            if (vibrationAmount > 0.05) {
                // Create wave-like vibration pattern
                let noiseVal = noise(x * 0.02, y * 0.02, vibrationSpeed * 0.01);
                let angle = noiseVal * TWO_PI;

                // Vibration amplitude increases with audio level
                let amplitude = vibrationAmount * 15;

                offsetX = cos(angle) * amplitude;
                offsetY = sin(angle) * amplitude;

                // Increase dot size during vibration
                size *= (1 + vibrationAmount * 0.5);
            }

            // Calculate final position
            let finalX = x + offsetX;
            let finalY = y + offsetY;

            // Map audio level to color
            let dotColor = getColorForLevel(vibrationAmount, brightness);

            fill(dotColor);
            noStroke();
            circle(finalX, finalY, size);
        }
    }
}

function getColorForLevel(level, brightness) {
    // Map volume level to different colors
    if (level < 0.1) {
        // Very quiet - grayscale (black and white)
        return color(brightness);
    } else if (level < 0.3) {
        // Quiet - blue tones
        let blueAmount = map(level, 0.1, 0.3, 0, 255);
        return color(brightness * 0.5, brightness * 0.7, brightness * 0.5 + blueAmount);
    } else if (level < 0.5) {
        // Medium - green/cyan tones
        let greenAmount = map(level, 0.3, 0.5, 0, 255);
        return color(brightness * 0.3, brightness * 0.5 + greenAmount, brightness * 0.8);
    } else if (level < 0.7) {
        // Loud - yellow/orange tones
        let yellowR = map(level, 0.5, 0.7, brightness * 0.3, 255);
        let yellowG = map(level, 0.5, 0.7, brightness * 0.5, 200);
        return color(yellowR, yellowG, brightness * 0.2);
    } else {
        // Very loud - red/magenta tones
        let redAmount = map(level, 0.7, 1.0, 200, 255);
        let magentaB = map(level, 0.7, 1.0, 0, 150);
        return color(redAmount, brightness * 0.3, magentaB);
    }
}

function windowResized() {
    canvasWidth = windowWidth;
    canvasHeight = windowHeight;
    resizeCanvas(canvasWidth, canvasHeight);
    video.size(canvasWidth, canvasHeight);
}
