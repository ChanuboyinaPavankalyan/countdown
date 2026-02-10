const express = require('express');
const GIFEncoder = require('gif-encoder-2');
const { createCanvas } = require('canvas');
const app = express();

// If canvas still fails, use this alternative approach:
// We'll create a simpler version that works on Windows

app.get('/countdown-gif', async (req, res) => {
    try {
        const targetDateParam = req.query.target || '2026-02-20T23:59:59';
        const targetDate = new Date(targetDateParam).getTime();
        const now = Date.now();
        const totalSeconds = Math.floor((targetDate - now) / 1000);

        if (totalSeconds <= 0) {
            return res.send('Event expired');
        }

        const width = 600;
        const height = 200;
        const frames = 60;

        const encoder = new GIFEncoder(width, height);
        encoder.setDelay(1000);
        encoder.setRepeat(0);
        encoder.start();

        for (let i = 0; i < frames; i++) {
            const canvas = createCanvas(width, height);
            const ctx = canvas.getContext('2d');
            
            const currentSeconds = totalSeconds - i;
            const days = Math.floor(currentSeconds / 86400);
            const hours = Math.floor((currentSeconds % 86400) / 3600);
            const minutes = Math.floor((currentSeconds % 3600) / 60);
            const seconds = currentSeconds % 60;

            // Draw
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = '#fff';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('TIME REMAINING', width / 2, 50);

            ctx.fillStyle = '#e74c3c';
            ctx.font = 'bold 48px Arial';
            ctx.fillText(`${String(days).padStart(2, '0')}:${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`, width / 2, 120);

            ctx.fillStyle = '#aaa';
            ctx.font = '14px Arial';
            ctx.fillText('DAYS    HOURS    MINS     SECS', width / 2, 160);

            encoder.addFrame(ctx);
        }

        encoder.finish();

        res.set('Content-Type', 'image/gif');
        res.send(Buffer.from(encoder.out.data));

    } catch (error) {
        console.error(error);
        res.status(500).send('Error');
    }
});

app.listen(3000, () => console.log('Server on 3000'));