
const statusText = document.getElementById("status");
const connectButton = document.getElementById("connect");

const numberInput = document.getElementById("number");
const codeDisplay = document.getElementById("pairing-code");

async function checkStatus() {
  try {
    const response = await fetch("/api/status");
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

  connectButton.disabled = true;
  statusText.textContent = "Meminta pairing code...";

  try {
    const response = await fetch("/api/connect", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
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
  } finally {
    connectButton.disabled = false;
  }
});

checkStatus();
setInterval(checkStatus, 3000);
