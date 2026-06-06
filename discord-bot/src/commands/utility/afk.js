const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('afk').setDescription('Set or remove your AFK status')
    .addStringOption(o => o.setName('reason').setDescription('AFK reason').setMaxLength(150)),
  async execute(client, interaction) {
    const reason = interaction.options.getString('reason') || 'AFK';
    const existing = client.db.prepare('SELECT * FROM afk WHERE user_id = ?').get(interaction.user.id);
    if (existing) {
      client.db.prepare('DELETE FROM afk WHERE user_id = ?').run(interaction.user.id);
      const gone = Math.floor((Date.now() - existing.set_at) / 60000);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AFK Removed').setColor(0x57F287).setDescription(`Welcome back! You were AFK for **${gone} minute${gone !== 1 ? 's' : ''}**.`).setTimestamp()] });
    }
    client.db.prepare('INSERT INTO afk (user_id, reason, set_at) VALUES (?, ?, ?)').run(interaction.user.id, reason, Date.now());
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('💤 AFK Set').setColor(0x5865F2).setDescription(`You are now AFK: **${reason}**\nI'll let people know when they mention you.`).setTimestamp()] });
  },
};
