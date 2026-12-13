
const statusText = document.getElementById("status");
const connectButton = document.getElementById("connect");

async function checkStatus() {
  try {
    const response = await fetch("/api/status");
    const data = await response.json();

    statusText.textContent = data.status;

  } catch (error) {
    statusText.textContent = "Gagal memeriksa koneksi";
  }
}

connectButton.addEventListener("click", async () => {
  try {
    const response = await fetch("/api/connect", {
      method: "POST"
    });

    const data = await response.json();

    statusText.textContent = data.message;

  } catch (error) {
    statusText.textContent = "Koneksi gagal";
  }
});

checkStatus();
setInterval(checkStatus, 5000);
