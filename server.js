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
