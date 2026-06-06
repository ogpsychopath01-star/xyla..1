const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('hide').setDescription('Hide/unhide a channel from everyone')
    .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'hide', value: 'hide' }, { name: 'unhide', value: 'unhide' }))
    .addChannelOption(o => o.setName('channel').setDescription('Channel (default: current)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  userPerms: ['ManageChannels'], botPerms: ['ManageChannels'], guildOnly: true,
  async execute(client, interaction) {
    const action = interaction.options.getString('action');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const visible = action === 'unhide';
    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { ViewChannel: visible ? null : false });
    const e = new EmbedBuilder().setTitle(visible ? '👁️ Channel Unhidden' : '🙈 Channel Hidden').setColor(visible ? 0x57F287 : 0xED4245)
      .setDescription(`${channel} is now ${visible ? 'visible' : 'hidden'} to everyone.`).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
