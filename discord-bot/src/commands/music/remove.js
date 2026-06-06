const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('remove').setDescription('Remove a song from the queue')
    .addIntegerOption(o => o.setName('position').setDescription('Queue position to remove').setRequired(true).setMinValue(1)),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.songs.length) return interaction.reply({ content: '❌ Queue is empty!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    const pos = interaction.options.getInteger('position') - 1;
    if (pos >= queue.songs.length) return interaction.reply({ content: `❌ Invalid position. Queue has ${queue.songs.length} songs.`, ephemeral: true });
    if (pos === queue.currentIndex) return interaction.reply({ content: '❌ Can\'t remove the currently playing song. Use `/skip` instead.', ephemeral: true });
    const [removed] = queue.songs.splice(pos, 1);
    if (pos < queue.currentIndex) queue.currentIndex--;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🗑️ Removed').setColor(0xED4245).setDescription(`Removed **${removed.title}** from the queue`).setTimestamp()] });
  },
};
