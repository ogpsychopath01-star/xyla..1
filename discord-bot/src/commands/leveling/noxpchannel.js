const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('noxpchannel').setDescription('Manage channels where XP is not earned')
    .addSubcommand(s => s.setName('add').setDescription('Block XP in a channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Allow XP in a channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List XP-blocked channels'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'add') {
      const ch = interaction.options.getChannel('channel');
      try { client.db.prepare('INSERT INTO no_xp_channels (guild_id, channel_id) VALUES (?, ?)').run(gid, ch.id); }
      catch { return interaction.reply({ content: '❌ Already blocked.', ephemeral: true }); }
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ XP Blocked').setColor(0xED4245).setDescription(`XP will not be earned in ${ch}`).setTimestamp()] });
    }
    if (sub === 'remove') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('DELETE FROM no_xp_channels WHERE guild_id = ? AND channel_id = ?').run(gid, ch.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ XP Unblocked').setColor(0x57F287).setDescription(`XP is now earned in ${ch}`).setTimestamp()] });
    }
    if (sub === 'list') {
      const channels = client.db.prepare('SELECT channel_id FROM no_xp_channels WHERE guild_id = ?').all(gid);
      if (!channels.length) return interaction.reply({ content: '✅ No XP-blocked channels.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🚫 No-XP Channels').setDescription(channels.map(c => `<#${c.channel_id}>`).join('\n')).setColor(0x5865F2).setTimestamp()] });
    }
  },
};
