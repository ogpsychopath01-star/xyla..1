const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const events = ['ban', 'kick', 'timeout', 'message_delete', 'message_edit', 'member_join', 'member_leave', 'role_create', 'role_delete', 'channel_create', 'channel_delete', 'voice_join', 'voice_leave', 'invite_create', 'nickname_change'];
module.exports = {
  data: new SlashCommandBuilder().setName('log').setDescription('Configure logging')
    .addSubcommand(s => s.setName('set').setDescription('Set log channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('enable').setDescription('Enable a log event').addStringOption(o => o.setName('event').setDescription('Event').setRequired(true).addChoices(...events.slice(0, 25).map(e => ({ name: e.replace(/_/g, ' '), value: e })))))
    .addSubcommand(s => s.setName('disable').setDescription('Disable a log event').addStringOption(o => o.setName('event').setDescription('Event').setRequired(true).addChoices(...events.slice(0, 25).map(e => ({ name: e.replace(/_/g, ' '), value: e })))))
    .addSubcommand(s => s.setName('status').setDescription('View log config'))
    .addSubcommand(s => s.setName('disable-all').setDescription('Disable all logging'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'set') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('INSERT INTO log_config (guild_id, channel_id, enabled) VALUES (?, ?, 1) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?, enabled = 1').run(gid, ch.id, ch.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Log Channel Set').setColor(0x57F287).setDescription(`Logs will be sent to ${ch}`).setTimestamp()] });
    }
    if (sub === 'enable' || sub === 'disable') {
      const event = interaction.options.getString('event');
      const enabled = sub === 'enable' ? 1 : 0;
      client.db.prepare(`INSERT INTO log_config (guild_id, ${event}) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET ${event} = ?`).run(gid, enabled, enabled);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`✅ Log Event ${sub === 'enable' ? 'Enabled' : 'Disabled'}`).setColor(sub === 'enable' ? 0x57F287 : 0xED4245).setDescription(`**${event.replace(/_/g, ' ')}** logging is now **${sub === 'enable' ? 'enabled' : 'disabled'}**`).setTimestamp()] });
    }
    if (sub === 'status') {
      const cfg = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(gid);
      if (!cfg) return interaction.reply({ content: '❌ Logging not configured.', ephemeral: true });
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('📋 Log Config').setColor(0x5865F2).addFields({ name: 'Status', value: cfg.enabled ? '✅ Active' : '❌ Disabled', inline: true }, { name: 'Channel', value: cfg.channel_id ? `<#${cfg.channel_id}>` : 'Not set', inline: true }).setTimestamp()] });
    }
    if (sub === 'disable-all') {
      client.db.prepare('UPDATE log_config SET enabled = 0 WHERE guild_id = ?').run(gid);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Logging Disabled').setColor(0xED4245).setTimestamp()] });
    }
  },
};
