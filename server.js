const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const si = require('systeminformation');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static('public')); // dossier pour HTML/JS/CSS

wss.on('connection', (ws) => {
    console.log('Client connected');

    const sendSystemInfo = async () => {
        const cpu = await si.cpu();
        const mem = await si.mem();
        const os = await si.osInfo();
        const temp = await si.cpuTemperature();
        const uptime = si.time();

        ws.send(JSON.stringify({
            cpu: cpu.brand,
            cores: cpu.cores,
            speed: cpu.speed,
            memTotal: (mem.total / 1024 / 1024 / 1024).toFixed(2) + ' GB',
            memUsed: ((mem.total - mem.available) / 1024 / 1024 / 1024).toFixed(2) + ' GB',
            os: os.distro + ' ' + os.arch,
            temp: temp.main + ' °C',
            uptime: uptime.uptime
        }));
    };

    const interval = setInterval(sendSystemInfo, 2000); // mise à jour toutes les 2s

    ws.on('close', () => {
        clearInterval(interval);
        console.log('Client disconnected');
    });
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
