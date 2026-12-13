
async function updateStatus() {
  const statusElement = document.getElementById('bot-status');

  if (!statusElement) return;

  try {
    const response = await fetch('/api/status');
    const data = await response.json();

    statusElement.textContent = data.connected
      ? 'CONNECTED'
      : 'DISCONNECTED';

    statusElement.dataset.status = data.connected
      ? 'online'
      : 'offline';
  } catch (error) {
    statusElement.textContent = 'SERVER OFFLINE';
    statusElement.dataset.status = 'offline';
  }
}

updateStatus();
setInterval(updateStatus, 5000);
