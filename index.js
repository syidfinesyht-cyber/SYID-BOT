
import 'dotenv/config';
import express from 'express';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

let sock;
let qrCode = null;
let connected = false;

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState('./session');

  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: ['SYID-BOT', 'Chrome', '1.0.0']
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      qrCode = await qrcode.toDataURL(qr);
      console.log('QR tersedia di dashboard.');
    }

    if (connection === 'open') {
      connected = true;
      qrCode = null;
      console.log('SYID-BOT berhasil terhubung!');
    }

    if (connection === 'close') {
      connected = false;

      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        setTimeout(startBot, 5000);
      } else {
        console.log('Sesi keluar. Hubungkan ulang secara manual.');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        '';

      if (text.trim() === '.ping') {
        await sock.sendMessage(msg.key.remoteJid, {
          text: '🏓 SYID-BOT aktif!'
        });
      }
    }
  });
}

app.get('/api/status', (req, res) => {
  res.json({
    name: 'SYID-BOT',
    connected,
    status: connected ? 'Connected' : 'Disconnected'
  });
});

app.get('/api/qr', (req, res) => {
  res.json({ qr: qrCode });
});

app.get('/', (req, res) => {
  res.sendFile(process.cwd() + '/public/index.html');
});

app.listen(PORT, () => {
  console.log(`SYID-BOT berjalan di port ${PORT}`);
  startBot().catch(console.error);
});
