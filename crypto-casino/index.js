const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const dbPromise = require('./db/database');

const app = express();
app.use(express.json());
app.use(express.static('public'));

app.use(session({
  secret: 'secret',
  resave: false,
  saveUninitialized: true
}));

// ✅ Inscription
app.post('/register', async (req, res) => {
  const db = await dbPromise;
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  try {
    await db.run('INSERT INTO users (username, password, balance) VALUES (?, ?, 0)', [username, hashed]);
    const user = await db.get('SELECT id FROM users WHERE username = ?', [username]);
    req.session.userId = user.id;
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Nom déjà utilisé' });
  }
});

// ✅ Connexion
app.post('/login', async (req, res) => {
  const db = await dbPromise;
  const { username, password } = req.body;
  const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);

  if (user && await bcrypt.compare(password, user.password)) {
    req.session.userId = user.id;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Identifiants incorrects' });
  }
});

// ✅ Afficher balance
app.get('/balance', async (req, res) => {
  const db = await dbPromise;
  if (!req.session.userId) return res.status(401).json({ error: 'Non connecté' });

  const user = await db.get('SELECT balance FROM users WHERE id = ?', [req.session.userId]);
  res.json({ balance: user.balance });
});

// ✅ Dice Game
app.post('/play-dice', async (req, res) => {
  const db = await dbPromise;
  if (!req.session.userId) return res.status(401).json({ error: 'Non connecté' });

  const { betAmount, winThreshold } = req.body;
  const bet = parseFloat(betAmount);
  const threshold = parseFloat(winThreshold);

  // ✅ Autorise mise à 0, mais jamais négative
  if (isNaN(bet) || bet < 0 || isNaN(threshold) || threshold < 1 || threshold > 99) {
    return res.status(400).json({ error: 'Paramètres invalides' });
  }

  const user = await db.get('SELECT balance FROM users WHERE id = ?', [req.session.userId]);
  if (!user) {
    return res.status(400).json({ error: 'Utilisateur non trouvé' });
  }

  // ✅ Empêche que le solde devienne négatif
  const projectedBalance = user.balance - bet;
  if (projectedBalance < 0) {
    return res.status(400).json({ error: 'Fonds insuffisants' });
  }

  const roll = Math.random() * 100;
  const win = roll > threshold;

  let payout = 0;
  if (win) {
    const multiplier = 100 / (100 - threshold); // Gain selon risque
    payout = bet * multiplier * 0.99; // House edge de 1%
  }

  const newBalance = user.balance - bet + payout;
  await db.run('UPDATE users SET balance = ? WHERE id = ?', [newBalance, req.session.userId]);

  res.json({
    roll: roll.toFixed(2),
    win,
    payout: payout.toFixed(6),
    newBalance: newBalance.toFixed(6)
  });
});
app.get('/api/user', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Non connecté' });
  const db = await dbPromise;
  const user = await db.get('SELECT username, balance FROM users WHERE id = ?', [req.session.userId]);
  res.json(user);
});


// ✅ Lancement serveur

app.listen(3000, () => {
  console.log('✅ Serveur en ligne sur http://localhost:3000');
});
