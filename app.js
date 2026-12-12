
const status = document.getElementById("status");
const connect = document.getElementById("connect");

async function checkStatus() {
  try {
    const response = await fetch("/api/status");
    const data = await response.json();

    status.textContent = data.status;
  } catch (error) {
    status.textContent = "Server belum terhubung";
  }
}

connect.addEventListener("click", async () => {
  connect.disabled = true;
  connect.textContent = "Menghubungkan...";

  try {
    const response = await fetch("/api/connect", {
      method: "POST"
    });

    const data = await response.json();
    status.textContent = data.message;
  } catch (error) {
    status.textContent = "Gagal menghubungi server";
  }

  connect.disabled = false;
  connect.textContent = "Hubungkan WhatsApp";
});

checkStatus();
setInterval(checkStatus, 5000);
