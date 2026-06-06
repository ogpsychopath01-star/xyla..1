const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('whitelist').setDescription('Manage the AntiNuke/AutoMod whitelist')
    .addSubcommand(s => s.setName('add').setDescription('Add user to whitelist').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addStringOption(o => o.setName('type').setDescription('Type').setRequired(true).addChoices({ name: 'AntiNuke', value: 'antinuke' }, { name: 'AutoMod', value: 'automod' }, { name: 'Both', value: 'both' })))
    .addSubcommand(s => s.setName('remove').setDescription('Remove user from whitelist').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addStringOption(o => o.setName('type').setDescription('Type').setRequired(true).addChoices({ name: 'AntiNuke', value: 'antinuke' }, { name: 'AutoMod', value: 'automod' }, { name: 'Both', value: 'both' })))
    .addSubcommand(s => s.setName('list').setDescription('View whitelisted users')),
  guildOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== interaction.guild.ownerId) return interaction.reply({ content: '❌ Only the server owner can manage whitelist.', ephemeral: true });
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'add') {
      const user = interaction.options.getUser('user');
      const type = interaction.options.getString('type');
      if (type === 'antinuke' || type === 'both') { try { client.db.prepare('INSERT INTO antinuke_whitelist (guild_id, user_id) VALUES (?, ?)').run(gid, user.id); } catch {} }
      if (type === 'automod' || type === 'both') { try { client.db.prepare('INSERT INTO automod_whitelist (guild_id, type, target_id) VALUES (?, ?, ?)').run(gid, 'user', user.id); } catch {} }
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Whitelisted').setColor(0x57F287).setDescription(`${user} added to **${type}** whitelist`).setTimestamp()] });
    }
    if (sub === 'remove') {
      const user = interaction.options.getUser('user');
      const type = interaction.options.getString('type');
      if (type === 'antinuke' || type === 'both') client.db.prepare('DELETE FROM antinuke_whitelist WHERE guild_id = ? AND user_id = ?').run(gid, user.id);
      if (type === 'automod' || type === 'both') client.db.prepare('DELETE FROM automod_whitelist WHERE guild_id = ? AND type = ? AND target_id = ?').run(gid, 'user', user.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Removed').setColor(0xED4245).setDescription(`${user} removed from **${type}** whitelist`).setTimestamp()] });
    }
    if (sub === 'list') {
      const an = client.db.prepare('SELECT user_id FROM antinuke_whitelist WHERE guild_id = ?').all(gid);
      const am = client.db.prepare("SELECT target_id FROM automod_whitelist WHERE guild_id = ? AND type = 'user'").all(gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Whitelist').setColor(0x5865F2).addFields({ name: '🔰 AntiNuke', value: an.length ? an.map(u => `<@${u.user_id}>`).join(', ') : 'None', inline: false }, { name: '🤖 AutoMod', value: am.length ? am.map(u => `<@${u.target_id}>`).join(', ') : 'None', inline: false }).setTimestamp()] });
    }
  },
};
