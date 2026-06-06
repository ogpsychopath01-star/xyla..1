const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('starboard').setDescription('Configure the starboard')
    .addSubcommand(s => s.setName('setup').setDescription('Setup starboard').addChannelOption(o => o.setName('channel').setDescription('Starboard channel').setRequired(true)).addIntegerOption(o => o.setName('threshold').setDescription('Stars needed (default: 3)').setMinValue(1).setMaxValue(25)))
    .addSubcommand(s => s.setName('disable').setDescription('Disable starboard'))
    .addSubcommand(s => s.setName('status').setDescription('View starboard config'))
    .addSubcommand(s => s.setName('emoji').setDescription('Change starboard emoji').addStringOption(o => o.setName('emoji').setDescription('Emoji to use').setRequired(true)))
    .addSubcommand(s => s.setName('threshold').setDescription('Change star threshold').addIntegerOption(o => o.setName('count').setDescription('Stars needed').setRequired(true).setMinValue(1).setMaxValue(50)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'setup') {
      const ch = interaction.options.getChannel('channel');
      const threshold = interaction.options.getInteger('threshold') || 3;
      client.db.prepare('INSERT INTO starboard_config (guild_id, channel_id, threshold, enabled, emoji) VALUES (?, ?, ?, 1, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?, threshold = ?, enabled = 1').run(gid, ch.id, threshold, '⭐', ch.id, threshold);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Starboard Setup').setColor(0xFEE75C).addFields({ name: '📌 Channel', value: `${ch}`, inline: true }, { name: '⭐ Threshold', value: `${threshold} stars`, inline: true }).setTimestamp()] });
    }
    if (sub === 'disable') {
      client.db.prepare('UPDATE starboard_config SET enabled = 0 WHERE guild_id = ?').run(gid);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⭐ Starboard Disabled').setColor(0xED4245).setTimestamp()] });
    }
    if (sub === 'status') {
      const cfg = client.db.prepare('SELECT * FROM starboard_config WHERE guild_id = ?').get(gid);
      if (!cfg) return interaction.reply({ content: '❌ Starboard not configured.', ephemeral: true });
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⭐ Starboard Status').setColor(cfg.enabled ? 0xFEE75C : 0xED4245).addFields({ name: 'Status', value: cfg.enabled ? '✅ Active' : '❌ Disabled', inline: true }, { name: 'Channel', value: `<#${cfg.channel_id}>`, inline: true }, { name: 'Threshold', value: `${cfg.threshold} ${cfg.emoji}`, inline: true }).setTimestamp()] });
    }
    if (sub === 'emoji') {
      const emoji = interaction.options.getString('emoji');
      client.db.prepare('INSERT INTO starboard_config (guild_id, emoji) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET emoji = ?').run(gid, emoji, emoji);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Starboard Emoji Updated').setColor(0xFEE75C).setDescription(`Starboard emoji set to **${emoji}**`).setTimestamp()] });
    }
    if (sub === 'threshold') {
      const count = interaction.options.getInteger('count');
      client.db.prepare('INSERT INTO starboard_config (guild_id, threshold) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET threshold = ?').run(gid, count, count);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Threshold Updated').setColor(0xFEE75C).setDescription(`Now requires **${count}** ⭐ to be on the starboard`).setTimestamp()] });
    }
  },
};
