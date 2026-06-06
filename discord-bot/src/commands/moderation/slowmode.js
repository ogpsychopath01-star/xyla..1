const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('slowmode').setDescription('Set slowmode for a channel')
    .addIntegerOption(o => o.setName('seconds').setDescription('Slowmode in seconds (0 to disable, max 21600)').setRequired(true).setMinValue(0).setMaxValue(21600))
    .addChannelOption(o => o.setName('channel').setDescription('Target channel (default: current)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  userPerms: ['ManageChannels'], botPerms: ['ManageChannels'], guildOnly: true,
  async execute(client, interaction) {
    const seconds = interaction.options.getInteger('seconds');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    await channel.setRateLimitPerUser(seconds);
    const e = new EmbedBuilder().setTitle('🐌 Slowmode Updated').setColor(0x5865F2)
      .setDescription(seconds === 0 ? `Slowmode disabled in ${channel}` : `Slowmode set to **${seconds}s** in ${channel}`).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
