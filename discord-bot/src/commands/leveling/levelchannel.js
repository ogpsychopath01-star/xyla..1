const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('levelchannel').setDescription('Set level-up announcement channel')
    .addSubcommand(s => s.setName('set').setDescription('Set channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Reset to same-channel announcements'))
    .addSubcommand(s => s.setName('disable').setDescription('Disable level-up messages'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'set') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('INSERT INTO level_config (guild_id, channel_id, enabled) VALUES (?, ?, 1) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?, enabled = 1').run(gid, ch.id, ch.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Level Channel Set').setColor(0x57F287).setDescription(`Level-up messages → ${ch}`).setTimestamp()] });
    }
    if (sub === 'remove') { client.db.prepare('UPDATE level_config SET channel_id = NULL WHERE guild_id = ?').run(gid); return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Reset').setColor(0x57F287).setDescription('Level-up messages will appear in the same channel as the message.').setTimestamp()] }); }
    if (sub === 'disable') { client.db.prepare('UPDATE level_config SET enabled = 0 WHERE guild_id = ?').run(gid); return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Disabled').setColor(0xED4245).setDescription('Level-up messages are now disabled.').setTimestamp()] }); }
  },
};
