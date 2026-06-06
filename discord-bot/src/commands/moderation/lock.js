const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, PermissionsBitField } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('lock').setDescription('Lock a channel')
    .addChannelOption(o => o.setName('channel').setDescription('Channel to lock (default: current)'))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  userPerms: ['ManageChannels'], botPerms: ['ManageChannels'], guildOnly: true,
  async execute(client, interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const reason = interaction.options.getString('reason') || 'No reason provided';
    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false }, { reason });
    const e = new EmbedBuilder().setTitle('🔒 Channel Locked').setColor(0xED4245).setDescription(`${channel} has been locked.\n**Reason:** ${reason}`).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
