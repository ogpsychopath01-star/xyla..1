const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('aichannel').setDescription('Set a channel where Xyla replies to every message with AI')
    .addSubcommand(s => s.setName('set').setDescription('Set AI channel').addChannelOption(o => o.setName('channel').setDescription('Channel').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove AI channel'))
    .addSubcommand(s => s.setName('status').setDescription('View current AI channel'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'set') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('INSERT INTO ai_config (guild_id, channel_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = ?').run(gid, ch.id, ch.id);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AI Channel Set').setColor(0x5865F2).setDescription(`${ch} is now the AI chat channel. Xyla will respond to every message there.`).setTimestamp()] });
    }
    if (sub === 'remove') {
      client.db.prepare('UPDATE ai_config SET channel_id = NULL WHERE guild_id = ?').run(gid);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ AI Channel Removed').setColor(0xED4245).setTimestamp()] });
    }
    if (sub === 'status') {
      const cfg = client.db.prepare('SELECT * FROM ai_config WHERE guild_id = ?').get(gid);
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🤖 AI Channel').setColor(0x5865F2).setDescription(cfg?.channel_id ? `Current AI channel: <#${cfg.channel_id}>` : 'No AI channel set.').setTimestamp()] });
    }
  },
};
