const express = require('express');
const { createCanvas } = require('canvas');
const GIFEncoder = require('gifencoder');
const app = express();

app.get('/countdown-gif', (req, res) => {
    try {
        console.log('Generating GIF countdown...');
        
        // Get target date from query parameter
        const targetDateParam = req.query.target || req.query.t || '2026-02-20T23:59:59';
        const targetDate = new Date(targetDateParam).getTime();
        const now = Date.now();
        const totalDiff = targetDate - now;
        
        // Calculate starting time
        let totalSeconds = Math.floor(totalDiff / 1000);
        
        if (totalSeconds <= 0) {
            return sendExpiredImage(res);
        }
        
        // GIF Settings
        const width = 600;
        const height = 200;
        const frameDuration = 60; // 60 frames = 60 seconds of animation
        
        // Initialize GIF encoder
        const encoder = new GIFEncoder(width, height);
        
        // Pipe the GIF to response
        encoder.createReadStream().pipe(res);
        
        // GIF settings
        encoder.start();
        encoder.setRepeat(0);      // 0 = loop forever
        encoder.setDelay(1000);    // 1000ms = 1 second per frame
        encoder.setQuality(10);    // 10 = good quality (1-20, lower = better)
        
        // Generate 60 frames (60 seconds of countdown)
        for (let i = 0; i < frameDuration; i++) {
            const canvas = createCanvas(width, height);
            const ctx = canvas.getContext('2d');
            
            // Calculate time for this specific frame
            const currentSeconds = totalSeconds - i;
            const days = Math.floor(currentSeconds / (60 * 60 * 24));
            const hours = Math.floor((currentSeconds % (60 * 60 * 24)) / (60 * 60));
            const minutes = Math.floor((currentSeconds % (60 * 60)) / 60);
            const seconds = currentSeconds % 60;
            
            // Background gradient
            const gradient = ctx.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, '#1a1a2e');
            gradient.addColorStop(1, '#16213e');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
            
            // Title
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('⏰ LIMITED TIME OFFER', width / 2, 40);
            
            // Time boxes
            const boxWidth = 110;
            const boxHeight = 80;
            const spacing = 20;
            const startX = (width - (4 * boxWidth + 3 * spacing)) / 2;
            const startY = 65;
            
            const timeUnits = [
                { value: days, label: 'DAYS', color: '#e74c3c' },
                { value: hours, label: 'HOURS', color: '#e67e22' },
                { value: minutes, label: 'MINS', color: '#f39c12' },
                { value: seconds, label: 'SECS', color: '#27ae60' }
            ];
            
            timeUnits.forEach((unit, index) => {
                const x = startX + (index * (boxWidth + spacing));
                
                // Box shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
                ctx.fillRect(x + 4, startY + 4, boxWidth, boxHeight);
                
                // Box background
                ctx.fillStyle = '#2d3436';
                roundRect(ctx, x, startY, boxWidth, boxHeight, 10);
                
                // Box border
                ctx.strokeStyle = unit.color;
                ctx.lineWidth = 3;
                roundRectStroke(ctx, x, startY, boxWidth, boxHeight, 10);
                
                // Number
                ctx.fillStyle = unit.color;
                ctx.font = 'bold 38px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(String(unit.value).padStart(2, '0'), x + boxWidth / 2, startY + 50);
                
                // Label
                ctx.fillStyle = '#bdc3c7';
                ctx.font = 'bold 12px Arial';
                ctx.fillText(unit.label, x + boxWidth / 2, startY + 70);
            });
            
            // Add frame to GIF
            encoder.addFrame(ctx);
            
            // Log progress
            if (i % 10 === 0) {
                console.log(`Generated frame ${i + 1}/${frameDuration}`);
            }
        }
        
        // Finish encoding
        encoder.finish();
        console.log('GIF generation complete!');
        
        // Set headers
        res.set({
            'Content-Type': 'image/gif',
            'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
            'Access-Control-Allow-Origin': '*'
        });
        
    } catch (error) {
        console.error('Error generating GIF:', error);
        res.status(500).send('Error generating countdown GIF');
    }
});

// Helper function: rounded rectangle fill
function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
}

// Helper function: rounded rectangle stroke
function roundRectStroke(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.stroke();
}

// Send static "expired" image
function sendExpiredImage(res) {
    const canvas = createCanvas(600, 200);
    const ctx = canvas.getContext('2d');
    
    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 200);
    
    // Text
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('OFFER EXPIRED!', 300, 115);
    
    res.set('Content-Type', 'image/png');
    res.send(canvas.toBuffer('image/png'));
}

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        message: 'GIF Countdown Server Running'
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.send(`
        <h1>GIF Countdown Server</h1>
        <p>Usage: <code>/countdown-gif?target=2026-02-20T23:59:59</code></p>
        <h3>Test it:</h3>
        <img src="/countdown-gif?target=2026-02-20T23:59:59" alt="Countdown" style="border: 2px solid #ccc;" />
        <p><small>Note: GIF generation takes 10-20 seconds. Please wait...</small></p>
    `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('═══════════════════════════════════════════');
    console.log('🎬 GIF Countdown Server Started!');
    console.log('═══════════════════════════════════════════');
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🎯 Test: http://localhost:${PORT}/countdown-gif?target=2026-02-20T23:59:59`);
    console.log(`💚 Health: http://localhost:${PORT}/health`);
    console.log('═══════════════════════════════════════════');
});