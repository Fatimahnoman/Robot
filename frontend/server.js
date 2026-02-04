// frontend/server.js - Simple static file server for the frontend
const express = require('express');
const path = require('path');
const app = express();
const PORT = 8080;

// Serve static files from the ui directory
app.use(express.static(path.join(__dirname, 'ui')));

// Route to serve the main index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'ui', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Robot UI server running on http://localhost:${PORT}`);
    console.log('Backend API should be running on http://localhost:3000');
});