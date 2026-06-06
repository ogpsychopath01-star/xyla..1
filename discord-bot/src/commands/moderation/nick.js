const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('nick').setDescription('Change a member\'s nickname')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('nickname').setDescription('New nickname (leave empty to reset)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),
  userPerms: ['ManageNicknames'], botPerms: ['ManageNicknames'], guildOnly: true,
  async execute(client, interaction) {
    const target = interaction.options.getMember('user');
    const nick = interaction.options.getString('nickname') || null;
    if (!target.manageable) return interaction.reply({ content: '❌ I cannot change this user\'s nickname.', ephemeral: true });
    await target.setNickname(nick, `Changed by ${interaction.user.tag}`);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✏️ Nickname Changed').setColor(0x5865F2).setDescription(nick ? `Set **${target.user.tag}**'s nickname to: **${nick}**` : `Reset **${target.user.tag}**'s nickname`).setTimestamp()] });
  },
};
