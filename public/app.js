
const statusText = document.getElementById("status");
const connectButton = document.getElementById("connect");
const numberInput = document.getElementById("number");
const codeDisplay = document.getElementById("pairing-code");

let adminPassword = "";

async function checkStatus() {
  try {
    const response = await fetch("/api/status", {
      headers: {
        "x-admin-password": adminPassword
      }
    });

    const data = await response.json();
    statusText.textContent = data.status;

    if (data.pairingCode) {
      codeDisplay.textContent = data.pairingCode;
    }
  } catch (error) {
    statusText.textContent = "Gagal memeriksa koneksi";
  }
}

connectButton.addEventListener("click", async () => {
  const number = numberInput.value.trim();

  if (!number) {
    statusText.textContent = "Masukkan nomor WhatsApp dahulu";
    return;
  }

  const password = prompt("Masukkan password admin:");

  if (!password) return;

  adminPassword = password;

  connectButton.disabled = true;
  statusText.textContent = "Meminta Pairing Code...";

  try {
    const response = await fetch("/api/connect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": adminPassword
      },
      body: JSON.stringify({ number })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Gagal");
    }

    codeDisplay.textContent =
      data.pairingCode || data.message;

    statusText.textContent = "Menunggu penautan";
  } catch (error) {
    statusText.textContent = error.message;
    adminPassword = "";
  } finally {
    connectButton.disabled = false;
  }
});

checkStatus();
setInterval(checkStatus, 3000);
