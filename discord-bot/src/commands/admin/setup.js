const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('setup').setDescription('Quick setup for the bot in this server')
    .addSubcommand(s => s.setName('welcome').setDescription('Setup welcome system').addChannelOption(o => o.setName('channel').setDescription('Welcome channel').setRequired(true)).addStringOption(o => o.setName('message').setDescription('Welcome message ({user}, {server}, {membercount})')))
    .addSubcommand(s => s.setName('logs').setDescription('Setup logging').addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(true)))
    .addSubcommand(s => s.setName('automod').setDescription('Enable automod with defaults'))
    .addSubcommand(s => s.setName('antinuke').setDescription('Enable antinuke'))
    .addSubcommand(s => s.setName('levels').setDescription('Enable leveling system').addChannelOption(o => o.setName('channel').setDescription('Level-up channel (leave empty for same channel)')))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  userPerms: ['Administrator'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    await interaction.deferReply();
    if (sub === 'welcome') {
      const ch = interaction.options.getChannel('channel');
      const msg = interaction.options.getString('message') || 'Welcome {user} to **{server}**! 🎉';
      client.db.prepare('INSERT OR REPLACE INTO welcome_config (guild_id, enabled, channel_id, message) VALUES (?, 1, ?, ?)').run(interaction.guild.id, ch.id, msg);
      return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✅ Welcome System Setup').setColor(0x57F287).addFields({ name: 'Channel', value: `${ch}`, inline: true }, { name: 'Message', value: msg }).setTimestamp()] });
    }
    if (sub === 'logs') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('INSERT OR REPLACE INTO log_config (guild_id, channel_id) VALUES (?, ?)').run(interaction.guild.id, ch.id);
      return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✅ Logging Setup').setColor(0x57F287).setDescription(`Logging events will be sent to ${ch}`).setTimestamp()] });
    }
    if (sub === 'automod') {
      client.db.prepare('INSERT OR REPLACE INTO automod_config (guild_id, enabled, anti_link, anti_invite, anti_spam, anti_caps, anti_mention) VALUES (?, 1, 1, 1, 1, 1, 1)').run(interaction.guild.id);
      return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✅ AutoMod Enabled').setColor(0x57F287).setDescription('AutoMod enabled with defaults: anti-link, anti-invite, anti-spam, anti-caps, anti-mention.\nUse `/automod` to customize.').setTimestamp()] });
    }
    if (sub === 'antinuke') {
      client.db.prepare('INSERT OR REPLACE INTO antinuke_config (guild_id, enabled) VALUES (?, 1)').run(interaction.guild.id);
      return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✅ AntiNuke Enabled').setColor(0x57F287).setDescription('AntiNuke is now active. Use `/antinuke` to configure.').setTimestamp()] });
    }
    if (sub === 'levels') {
      const ch = interaction.options.getChannel('channel');
      client.db.prepare('INSERT OR REPLACE INTO level_config (guild_id, enabled, channel_id) VALUES (?, 1, ?)').run(interaction.guild.id, ch?.id || null);
      return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('✅ Leveling Enabled').setColor(0x57F287).setDescription(`Leveling system enabled. Level-up messages will go to ${ch || 'the same channel'}.`).setTimestamp()] });
    }
  },
};
