
require("dotenv").config();

const express = require("express");
const path = require("path");
const pino = require("pino");
const QRCode = require("qrcode");

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const app = express();
const PORT = process.env.PORT || 3000;
const AUTH_DIR = process.env.AUTH_DIR || "auth_info";

app.use(express.json());

// Folder website
const publicPath = path.join(__dirname, "public");
app.use(express.static(publicPath));

// Halaman utama
app.get("/", (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

let sock;
let status = "Belum terhubung";
let qr = "";

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState(AUTH_DIR);

  sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["SYIDZ BOT", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr: newQR } = update;

    if (newQR) {
      qr = await QRCode.toDataURL(newQR);
      status = "Menunggu scan QR";
    }

    if (connection === "open") {
      status = "Terhubung";
      qr = "";
    }

    if (connection === "close") {
      status = "Terputus";

      if (
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut
      ) {
        setTimeout(startBot, 5000);
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const jid = msg.key.remoteJid;
      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      if (text === ".ping") {
        await sock.sendMessage(jid, {
          text: "Pong! SYIDZ BOT aktif."
        });
      }

      if (text === ".menu") {
        await sock.sendMessage(jid, {
          text: "SYIDZ BOT\n\n.menu - Menu bot\n.ping - Cek bot"
        });
      }
    }
  });
}

app.get("/api/status", (req, res) => {
  res.json({ status, qr });
});

app.post("/api/connect", (req, res) => {
  res.json({
    message: "Bot sedang memulai koneksi."
  });
});

app.get("/health", (req, res) => {
  res.send("OK");
});

app.listen(PORT, () => {
  console.log("SYIDZ BOT berjalan di port " + PORT);
  startBot().catch(console.error);
});
