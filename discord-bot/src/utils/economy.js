function getOrCreateEco(client, userId, guildId = 'global') {
  const gid = guildId || 'global';
  let eco = client.db.prepare('SELECT * FROM economy WHERE user_id = ? AND guild_id = ?').get(userId, gid);
  if (!eco) {
    client.db.prepare('INSERT INTO economy (user_id, guild_id, wallet, bank, bank_limit, daily_streak) VALUES (?, ?, 500, 0, 50000, 0)').run(userId, gid);
    eco = client.db.prepare('SELECT * FROM economy WHERE user_id = ? AND guild_id = ?').get(userId, gid);
  }
  return eco;
}
function addCoins(client, userId, guildId, amount) {
  const gid = guildId || 'global';
  getOrCreateEco(client, userId, gid);
  client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(amount, userId, gid);
}
function removeCoins(client, userId, guildId, amount) {
  addCoins(client, userId, guildId, -Math.abs(amount));
}
module.exports = { getOrCreateEco, addCoins, removeCoins };
