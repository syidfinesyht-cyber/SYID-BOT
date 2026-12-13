
import { config } from './config.js';

export async function handleCommand(sock, msg) {
  const jid = msg.key.remoteJid;

  const body =
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    '';

  if (!body.startsWith(config.prefix)) return;

  const args = body.slice(config.prefix.length).trim().split(/\s+/);
  const command = args.shift()?.toLowerCase();

  const sender = msg.key.participant || jid;
  const senderNumber = sender.split('@')[0];

  const isOwner = config.owner.includes(senderNumber);

  const reply = async (text) => {
    await sock.sendMessage(jid, { text }, { quoted: msg });
  };

  switch (command) {
    case 'menu':
      return reply(
        `╭━━━「 ${config.name} 」━━━╮
│ Prefix: ${config.prefix}
│ Mode: ${config.mode}
│ Language: Indonesia
│
│ .menu
│ .ping
│ .owner
│ .runtime
╰━━━━━━━━━━━━━━━━━━╯`
      );

    case 'ping':
      return reply('🏓 SYID-BOT aktif!');

    case 'owner':
      return reply(`Owner: ${config.bot.author}`);

    case 'runtime':
      return reply('SYID-BOT sedang berjalan.');

    default:
      if (isOwner) {
        return reply(`Command owner "${command}" belum tersedia.`);
      }
      return reply('Command tidak ditemukan. Ketik .menu');
  }
}
