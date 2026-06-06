const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('suggestion').setDescription('Manage suggestion system settings')
    .addSubcommand(s => s.setName('setup').setDescription('Setup suggestion channel').addChannelOption(o => o.setName('channel').setDescription('Suggestion channel').setRequired(true)))
    .addSubcommand(s => s.setName('approve').setDescription('Approve a suggestion').addStringOption(o => o.setName('id').setDescription('Message ID').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason')))
    .addSubcommand(s => s.setName('deny').setDescription('Deny a suggestion').addStringOption(o => o.setName('id').setDescription('Message ID').setRequired(true)).addStringOption(o => o.setName('reason').setDescription('Reason')))
    .addSubcommand(s => s.setName('disable').setDescription('Disable suggestions'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'setup') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('INSERT INTO suggestion_config (guild_id, channel_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?').run(gid, ch.id, ch.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Suggestions Setup').setColor(0x57F287).setDescription(`Suggestion channel set to ${ch}`).setTimestamp()] });
    }
    if (sub === 'approve' || sub === 'deny') {
      const msgId = interaction.options.getString('id');
      const reason = interaction.options.getString('reason') || 'No reason provided';
      const s = client.db.prepare('SELECT * FROM suggestions WHERE message_id = ? AND guild_id = ?').get(msgId, gid);
      if (!s) return interaction.reply({ content: '❌ Suggestion not found.', ephemeral: true });
      const ch = interaction.guild.channels.cache.get(s.channel_id);
      const msg = ch ? await ch.messages.fetch(msgId).catch(() => null) : null;
      const color = sub === 'approve' ? 0x57F287 : 0xED4245;
      const status = sub === 'approve' ? '✅ Approved' : '❌ Denied';
      if (msg) await msg.edit({ embeds: [new EmbedBuilder().setTitle(`💡 Suggestion — ${status}`).setDescription(s.content).setColor(color).addFields({ name: '📊 Status', value: status, inline: true }, { name: '📝 Reason', value: reason, inline: true }, { name: '👤 Reviewed by', value: interaction.user.tag, inline: true })] });
      client.db.prepare('UPDATE suggestions SET status = ? WHERE message_id = ?').run(sub, msgId);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`✅ Suggestion ${status}`).setColor(color).setTimestamp()] });
    }
    if (sub === 'disable') {
      client.db.prepare('DELETE FROM suggestion_config WHERE guild_id = ?').run(gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Suggestions Disabled').setColor(0xED4245).setTimestamp()] });
    }
  },
};
