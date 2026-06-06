const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('leave').setDescription('Configure leave messages')
    .addSubcommand(s => s.setName('set').setDescription('Set leave channel & message').addChannelOption(o => o.setName('channel').setDescription('Leave channel').setRequired(true)).addStringOption(o => o.setName('message').setDescription('Use {user}, {server}, {membercount}')))
    .addSubcommand(s => s.setName('disable').setDescription('Disable leave messages'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'set') {
      const ch = interaction.options.getChannel('channel');
      const msg = interaction.options.getString('message') || '👋 **{user}** has left **{server}**. We now have **{membercount}** members.';
      client.db.prepare('INSERT INTO leave_config (guild_id, channel_id, message, enabled) VALUES (?, ?, ?, 1) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?, message = ?, enabled = 1').run(gid, ch.id, msg, ch.id, msg);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Leave Messages Set').setColor(0x57F287).addFields({ name: 'Channel', value: `${ch}`, inline: true }, { name: 'Message', value: msg }).setTimestamp()] });
    }
    if (sub === 'disable') { client.db.prepare('UPDATE leave_config SET enabled = 0 WHERE guild_id = ?').run(gid); return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Leave Messages Disabled').setColor(0xED4245).setTimestamp()] }); }
  },
};
