const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('banner').setDescription('Get a user\'s profile banner')
    .addUserOption(o => o.setName('user').setDescription('User')),
  async execute(client, interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    await user.fetch();
    const url = user.bannerURL({ size: 4096, forceStatic: false });
    if (!url) return interaction.reply({ content: `❌ ${user.username} has no profile banner.`, ephemeral: true });
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🖼️ ${user.username}'s Banner`).setImage(url).setColor(user.accentColor || 0x5865F2).setTimestamp()] });
  },
};
