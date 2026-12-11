
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from '@whiskeysockets/baileys';

import qrcode from 'qrcode-terminal';

async function iniciarBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState('./sessao');

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', ({ connection, qr, lastDisconnect }) => {
    if (qr) {
      console.log('ESCANEIE O QR CODE:');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      console.log('ZHARK BOT CONECTADO!');
    }

    if (connection === 'close') {
      const status = lastDisconnect?.error?.output?.statusCode;

      if (status !== DisconnectReason.loggedOut) {
        iniciarBot();
      } else {
        console.log('Sessão encerrada. Conecte novamente.');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const jid = msg.key.remoteJid;
      const texto =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text || '';

      const comando = texto.trim().toLowerCase();

      if (comando === '/menu') {
        await sock.sendMessage(jid, {
          text: `╭━━━〔 ZHARK BOT 〕━━━╮
┃
┃ ⚡ /menu
┃ 🏓 /ping
┃ 👑 /dono
┃ 🤖 /info
┃
╰━━━━━━━━━━━━━━━━━━╯`
        });
      }

      if (comando === '/ping') {
        await sock.sendMessage(jid, {
          text: '🏓 Pong! ZHARK BOT está online.'
        });
      }

      if (comando === '/dono') {
        await sock.sendMessage(jid, {
          text: '👑 Dono: Thaylor'
        });
      }

      if (comando === '/info') {
        await sock.sendMessage(jid, {
          text: '🤖 ZHARK BOT\nVersão: 1.0\nStatus: Online'
        });
      }
    }
  });
}

iniciarBot();
