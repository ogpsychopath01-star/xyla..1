const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('unlock').setDescription('Unlock a channel')
    .addChannelOption(o => o.setName('channel').setDescription('Channel to unlock (default: current)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  userPerms: ['ManageChannels'], botPerms: ['ManageChannels'], guildOnly: true,
  async execute(client, interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
    const e = new EmbedBuilder().setTitle('🔓 Channel Unlocked').setColor(0x57F287).setDescription(`${channel} has been unlocked.`).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
