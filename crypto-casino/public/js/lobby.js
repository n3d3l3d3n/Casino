window.addEventListener('DOMContentLoaded', () => {
  fetch('/api/user', { credentials: 'include' })
    .then(res => {
      if (!res.ok) throw new Error("Non connecté");
      return res.json();
    })
    .then(data => {
      document.getElementById('user-name').textContent = data.username;
      document.getElementById('balance').textContent = `${data.balance} BTC`;
    })
    .catch(() => {
      window.location.href = '/login.html';
    });
});
