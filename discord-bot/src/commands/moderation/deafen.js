const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('deafen').setDescription('Deafen/undeafen a member in voice')
    .addStringOption(o => o.setName('action').setDescription('Action').setRequired(true).addChoices({ name: 'deafen', value: 'deaf' }, { name: 'undeafen', value: 'undeaf' }))
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.DeafenMembers),
  userPerms: ['DeafenMembers'], botPerms: ['DeafenMembers'], guildOnly: true,
  async execute(client, interaction) {
    const action = interaction.options.getString('action');
    const target = interaction.options.getMember('user');
    if (!target?.voice?.channel) return interaction.reply({ content: '❌ User is not in a voice channel.', ephemeral: true });
    await target.voice.setDeaf(action === 'deaf');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(action === 'deaf' ? '🔇 Member Deafened' : '🔊 Member Undeafened').setColor(0xFEE75C).setDescription(`${target} has been ${action === 'deaf' ? 'deafened' : 'undeafened'}.`).setTimestamp()] });
  },
};
