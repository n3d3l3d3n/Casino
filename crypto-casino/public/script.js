let autoBetRunning = false;

async function playDice(betAmount, threshold, isAuto = false) {
  const res = await fetch('/play-dice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ betAmount, winThreshold: threshold })
  });

  const result = await res.json();

  if (res.ok) {
    showDiceAnimation(result.roll);
    updateBalance(result.newBalance);
    updateResult(result);
    updateHistory(result);
    return result;
  } else {
    if (!isAuto) alert(result.error);
    return null;
  }
}

function showDiceAnimation(roll) {
  const anim = document.getElementById('diceAnimation');
  anim.style.display = 'block';
  anim.textContent = '🎲';
  setTimeout(() => {
    anim.textContent = `🎯 ${parseFloat(roll).toFixed(2)}`;
  }, 500);
  setTimeout(() => {
    anim.style.display = 'none';
  }, 1500);
}

function updateBalance(balance) {
  document.getElementById('balance').textContent = parseFloat(balance).toFixed(6);
}

function updateResult(result) {
  document.getElementById('diceResult').innerHTML = `
    🎯 Résultat : ${result.roll}<br>
    ${result.win ? '✅ Gagné !' : '❌ Perdu'}<br>
    Gain : ${result.payout} BTC<br>
    Nouveau solde : ${result.newBalance} BTC
  `;
}

function updateHistory(result) {
  const history = document.getElementById('diceHistory');
  const li = document.createElement('li');
  li.textContent = `🎯 ${result.roll} | ${result.win ? '✅ Gagné' : '❌ Perdu'} | +${result.payout} BTC`;
  history.prepend(li);
  if (history.children.length > 100) {
    history.removeChild(history.lastChild);
  }
}

async function startAutoBet() {
  autoBetRunning = true;

  let rounds = parseInt(document.getElementById('autoRounds').value);
  let increaseOnWin = parseFloat(document.getElementById('increaseOnWin').value);
  let increaseOnLoss = parseFloat(document.getElementById('increaseOnLoss').value);
  let stopProfit = parseFloat(document.getElementById('stopProfit').value) || null;
  let stopLoss = parseFloat(document.getElementById('stopLoss').value) || null;

  let baseBet = parseFloat(document.getElementById('betAmount').value);
  let threshold = parseFloat(document.getElementById('threshold').value);
  let currentBet = baseBet;
  const initialBalance = parseFloat(document.getElementById('balance').textContent);

  for (let i = 0; i < rounds; i++) {
    if (!autoBetRunning) break;

    const result = await playDice(currentBet, threshold, true);
    if (!result) break;

    const balance = parseFloat(result.newBalance);
    const profit = balance - initialBalance;

    if (stopProfit && profit >= stopProfit) break;
    if (stopLoss && profit <= -stopLoss) break;

    if (result.win) {
      currentBet = increaseOnWin ? baseBet * (1 + increaseOnWin / 100) : baseBet;
    } else {
      currentBet = increaseOnLoss ? currentBet * (1 + increaseOnLoss / 100) : baseBet;
    }

    await new Promise(resolve => setTimeout(resolve, 1000)); // Pause de 1 seconde entre chaque pari
  }

  autoBetRunning = false;
}

function stopAutoBet() {
  autoBetRunning = false;
  alert("⛔ Auto Bet arrêté.");
}

function toggleAutoBet() {
  const config = document.getElementById('autoConfig');
  config.style.display = config.style.display === 'none' ? 'block' : 'none';
}

async function register() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();
  if (res.ok) {
    // Stocker le nom d'utilisateur dans localStorage après l'inscription
    localStorage.setItem("username", username);
    window.location.href = "game.html"; // Redirige vers la page de jeu
  } else {
    alert(data.error || "Erreur inscription");
  }
}

async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();
  if (res.ok) {
    // Stocker le nom d'utilisateur dans localStorage après la connexion réussie
    localStorage.setItem("username", username);
    window.location.href = "game.html"; // Redirige vers la page de jeu
  } else {
    alert(data.error || "Erreur connexion");
  }
}

async function getBalance() {
  const res = await fetch("/balance");
  const data = await res.json();
  if (res.ok) {
    updateBalance(data.balance);
  }
}

function showGame() {
  document.getElementById("auth-section").style.display = "none";
  document.getElementById("game-section").style.display = "block";
  document.getElementById("diceGame").style.display = "block";
}

function launchDice() {
  const betAmount = parseFloat(document.getElementById('betAmount').value);
  const threshold = parseFloat(document.getElementById('threshold').value);

  if (isNaN(betAmount) || isNaN(threshold)) {
    alert("Veuillez entrer un montant valide et un seuil.");
    return;
  }

  playDice(betAmount, threshold);
}
