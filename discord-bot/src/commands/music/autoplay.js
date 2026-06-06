const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const playdl = require('play-dl');
module.exports = {
  data: new SlashCommandBuilder().setName('autoplay').setDescription('Toggle autoplay (adds related songs when queue ends)'),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    queue.autoplay = !queue.autoplay;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🎵 Autoplay ${queue.autoplay ? 'Enabled' : 'Disabled'}`).setColor(queue.autoplay ? 0x57F287 : 0xED4245).setDescription(queue.autoplay ? 'Xyla will automatically add related songs when the queue ends.' : 'Autoplay disabled.').setTimestamp()] });
  },
};
