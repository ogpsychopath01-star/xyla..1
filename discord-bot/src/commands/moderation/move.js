const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('move').setDescription('Move a member to a different voice channel')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addChannelOption(o => o.setName('channel').setDescription('Target voice channel').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers),
  userPerms: ['MoveMembers'], botPerms: ['MoveMembers'], guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getMember('user');
    const channel = interaction.options.getChannel('channel');
    if (!target?.voice?.channel) return interaction.reply({ content: '❌ User is not in a voice channel.', ephemeral: true });
    if (!channel.isVoiceBased()) return interaction.reply({ content: '❌ Target must be a voice channel.', ephemeral: true });
    await target.voice.setChannel(channel);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🚀 Member Moved').setColor(0x5865F2).setDescription(`Moved ${target} to **${channel.name}**`).setTimestamp()] });
  },
};
