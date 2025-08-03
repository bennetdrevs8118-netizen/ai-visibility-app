app.post('/api/save', async (req, res) => {
  const data = req.body;
  console.log("✅ Daten empfangen:");
  console.log(JSON.stringify(data, null, 2));

  fs.appendFileSync('output.txt', JSON.stringify(data, null, 2) + '\n\n');

  // 🔄 an n8n senden
  await fetch('https://bennetdrevs.app.n8n.cloud/webhook/4372c616-efee-425e-be9f-e326e8cf016f', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  res.json({ success: true, message: 'Daten empfangen ✅' });
});
