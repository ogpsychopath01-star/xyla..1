const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('shuffle').setDescription('Shuffle the queue'),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.songs.length) return interaction.reply({ content: '❌ Queue is empty!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    const current = queue.songs[queue.currentIndex];
    const rest = queue.songs.filter((_, i) => i !== queue.currentIndex);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    queue.songs = [current, ...rest];
    queue.currentIndex = 0;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🔀 Queue Shuffled').setColor(0xFF6B6B).setDescription(`Shuffled **${rest.length}** songs in the queue`).setTimestamp()] });
  },
};
