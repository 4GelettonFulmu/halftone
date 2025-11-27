# Interactive Webcam Halftone

An interactive art installation that transforms your webcam feed into a dynamic black and white halftone effect with hand gesture controls.

## Features

- **Live Webcam Capture**: Real-time video processing using your computer's webcam
- **Halftone Rendering**: Your body is rendered in a beautiful black and white halftone dot pattern
- **Fist Detection**: Machine learning-powered hand pose detection recognizes when you clench your fist
- **Contraction Effect**: When you make a fist, the halftone dots contract inward toward the center
- **Particle Burst**: When you release your fist, colorful halftone squares explode outward in all directions with physics-based animation

## How It Works

1. The program captures live video from your webcam
2. ML5.js hand pose detection tracks your hand movements in real-time
3. The video is processed and rendered as halftone dots based on brightness values
4. When you clench your fist:
   - The halftone pattern contracts inward
   - Dots are pulled toward the center of the screen
5. When you release your fist:
   - Hundreds of colorful square particles burst out from your body
   - Particles have physics (velocity, gravity, rotation) for realistic motion

## Technologies Used

- **p5.js**: Creative coding framework for graphics and webcam handling
- **ML5.js**: Machine learning library for hand pose detection (built on TensorFlow.js)
- **HTML5/CSS3**: Modern web interface
- **JavaScript**: Core application logic

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, or Safari)
- A working webcam
- Internet connection (for loading ML5.js and p5.js libraries)

### Installation

1. Clone this repository:
   ```bash
   git clone <repository-url>
   cd halftone
   ```

2. Serve the files using a local web server. You can use any of these methods:

   **Using Python 3:**
   ```bash
   python -m http.server 8000
   ```

   **Using Python 2:**
   ```bash
   python -m SimpleHTTPServer 8000
   ```

   **Using Node.js (http-server):**
   ```bash
   npx http-server -p 8000
   ```

   **Using PHP:**
   ```bash
   php -S localhost:8000
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:8000
   ```

4. Allow webcam access when prompted

### Usage

1. Position yourself in front of the webcam so your upper body is visible
2. Wait for the hand detection model to load (status will update to "Ready!")
3. Make a fist with either hand to activate the contraction effect
4. Release your fist to trigger the colorful particle burst
5. Experiment with different poses and movements!

## Tips for Best Results

- Ensure good lighting so the webcam can clearly see your body and hands
- Position yourself about 2-3 feet from the camera
- Try different backgrounds for varying visual effects
- Make clear, deliberate fist gestures for best detection
- Experiment with multiple bursts by repeatedly clenching and releasing

## Customization

You can modify the following parameters in `sketch.js`:

- `dotSize`: Base size of halftone dots (default: 8)
- `dotSpacing`: Spacing between dots (default: 10)
- `contractionAmount`: Intensity of the contraction effect (0-1)
- Particle colors in the `createBurst()` function
- Detection threshold in `detectFist()` function

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ⚠️ Limited support (depends on webcam access)

## Troubleshooting

**Webcam not working:**
- Make sure you've granted webcam permissions
- Check if another application is using the webcam
- Try refreshing the page

**Hand detection not working:**
- Ensure your hand is clearly visible in the frame
- Try better lighting
- Make sure your fist gesture is clear and deliberate

**Performance issues:**
- Close other browser tabs
- Try reducing the canvas size in the code
- Ensure your computer meets the minimum requirements

## License

MIT License - feel free to use and modify for your projects!

## Credits

Created with p5.js and ML5.js
