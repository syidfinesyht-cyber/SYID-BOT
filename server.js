
require("dotenv").config();

const express = require("express");
const path = require("path");
const pino = require("pino");
const crypto = require("crypto");

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const app = express();
const PORT = process.env.PORT || 3000;
const AUTH_DIR = process.env.AUTH_DIR || "auth_info";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

let sock = null;
let status = "Belum terhubung";
let pairingCode = "";

function isAdmin(req) {
  const password = req.headers["x-admin-password"];

  if (!ADMIN_PASSWORD || !password) return false;

  const a = Buffer.from(String(password));
  const b = Buffer.from(ADMIN_PASSWORD);

  return a.length === b.length &&
    crypto.timingSafeEqual(a, b);
}

async function startBot() {
  if (sock) return sock;

  const { state, saveCreds } =
    await useMultiFileAuthState(AUTH_DIR);

  sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["SYIDZ BOT", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "connecting") {
      status = "Menghubungkan...";
    }

    if (connection === "open") {
      status = "Terhubung";
      pairingCode = "";
    }

    if (connection === "close") {
      status = "Terputus";
      sock = null;
      pairingCode = "";

      const code =
        lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        setTimeout(() => {
          startBot().catch(console.error);
        }, 5000);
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

  return sock;
}

app.get("/api/status", (req, res) => {
  res.json({
    status,
    pairingCode: isAdmin(req) ? pairingCode : ""
  });
});

app.post("/api/connect", async (req, res) => {
  if (!isAdmin(req)) {
    return res.status(401).json({
      message: "Akses admin ditolak."
    });
  }

  try {
    let number = String(req.body.number || "");
    number = number.replace(/\D/g, "");

    if (!/^[1-9][0-9]{9,14}$/.test(number)) {
      return res.status(400).json({
        message: "Format nomor tidak valid."
      });
    }

    if (status === "Terhubung") {
      return res.json({
        message: "WhatsApp sudah terhubung."
      });
    }

    const socket = await startBot();
    const code = await socket.requestPairingCode(number);

    pairingCode = code;
    status = "Menunggu penautan";

    res.json({ pairingCode: code });

  } catch (error) {
    console.error(error);
    status = "Gagal membuat pairing code";

    res.status(500).json({
      message: "Gagal membuat pairing code."
    });
  }
});

app.get("/health", (req, res) => {
  res.send("OK");
});

app.listen(PORT, () => {
  console.log("SYIDZ BOT berjalan di port " + PORT);
});
