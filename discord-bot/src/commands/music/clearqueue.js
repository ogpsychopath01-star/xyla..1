const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('clearqueue').setDescription('Clear all songs except the current one'),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.songs.length) return interaction.reply({ content: '❌ Queue is empty!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    const current = queue.songs[queue.currentIndex];
    const count = queue.songs.length - 1;
    queue.songs = current ? [current] : [];
    queue.currentIndex = 0;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🗑️ Queue Cleared').setColor(0xED4245).setDescription(`Removed **${count}** songs from the queue`).setTimestamp()] });
  },
};
