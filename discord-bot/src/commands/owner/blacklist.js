const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('blacklist').setDescription('[OWNER] Manage bot blacklist')
    .addSubcommand(s => s.setName('add').setDescription('Blacklist a user').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason')))
    .addSubcommand(s => s.setName('remove').setDescription('Remove from blacklist').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('View blacklist')),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const sub = interaction.options.getSubcommand();
    if (sub === 'add') {
      const user = interaction.options.getUser('user');
      const reason = interaction.options.getString('reason') || 'No reason';
      client.db.prepare('INSERT OR REPLACE INTO blacklist (user_id, reason, added_at) VALUES (?, ?, ?)').run(user.id, reason, Date.now());
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🚫 Blacklisted').setColor(0xED4245).setDescription(`${user.tag} has been blacklisted.\nReason: ${reason}`).setTimestamp()], ephemeral: true });
    }
    if (sub === 'remove') {
      const user = interaction.options.getUser('user');
      client.db.prepare('DELETE FROM blacklist WHERE user_id = ?').run(user.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Removed').setColor(0x57F287).setDescription(`${user.tag} removed from blacklist.`).setTimestamp()], ephemeral: true });
    }
    if (sub === 'list') {
      const list = client.db.prepare('SELECT * FROM blacklist ORDER BY added_at DESC LIMIT 20').all();
      if (!list.length) return interaction.reply({ content: '❌ Blacklist is empty.', ephemeral: true });
      const lines = await Promise.all(list.map(async b => { const u = await client.users.fetch(b.user_id).catch(() => ({ tag: 'Unknown' })); return `${u.tag} (${b.user_id}) — ${b.reason}`; }));
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🚫 Blacklist').setDescription(lines.join('\n')).setColor(0xED4245).setTimestamp()], ephemeral: true });
    }
  },
};
