const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// Serve models from node_modules or a specific folder if needed, 
// but for simplicity we'll assume they are in public/models or loaded from CDN in frontend.
// Actually, let's serve them from a local folder if the user wants, but the plan said CDN or local.
// The reference used CDN. I'll stick to CDN for simplicity unless requested otherwise, 
// but I'll also expose a route just in case.

// Routes

// Register
app.post('/api/register', async (req, res) => {
    const { name, password, descriptors } = req.body;

    if (!name || !password || !descriptors || descriptors.length === 0) {
        return res.status(400).json({ error: 'Missing fields' });
    }

    try {
        const hash = await bcrypt.hash(password, 10);
        const descriptorsJson = JSON.stringify(descriptors);

        const stmt = db.prepare('INSERT INTO users (name, password_hash, descriptors) VALUES (?, ?, ?)');
        stmt.run(name, hash, descriptorsJson, function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ id: this.lastID, message: 'User registered successfully' });
        });
        stmt.finalize();
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Get all users (for loading into face-api matcher on frontend, or we do it on backend)
// Doing recognition on backend with nodejs face-api is possible but heavy. 
// The reference does it on frontend. 
// However, for a secure login, the "Identify" part usually happens by sending the descriptor to the server 
// and the server finding the match, OR the server sends all labeled descriptors to client.
// Sending all descriptors to client is a privacy risk if there are many users.
// But for this prototype, let's send the descriptors to the client to build the FaceMatcher there, 
// as it's easier to implement with the reference provided.
// WAIT, the prompt says "Tela de login deverá reconhecer a facial e logo depois pedir a senha".
// If I send all users' descriptors to the client, anyone can see who is registered.
// A better approach for a real system is sending the descriptor to the server.
// But face-api.js in Node requires canvas/tensorflow-node which might be hard to install in this environment.
// I will stick to the "Frontend Recognition" pattern for now as it's more robust to environment limitations,
// but I will add a warning or note about it.
// Actually, I can just expose an endpoint to get all labeled descriptors.

app.get('/api/users/descriptors', (req, res) => {
    db.all('SELECT name, descriptors FROM users', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        const users = rows.map(row => ({
            label: row.name,
            descriptors: JSON.parse(row.descriptors)
        }));
        res.json(users);
    });
});

// Verify Password
app.post('/api/login', (req, res) => {
    const { name, password } = req.body;

    db.get('SELECT * FROM users WHERE name = ?', [name], async (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'User not found' });
        }

        const match = await bcrypt.compare(password, row.password_hash);
        if (match) {
            res.json({ message: 'Login successful', user: { id: row.id, name: row.name } });
        } else {
            res.status(401).json({ error: 'Invalid password' });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
