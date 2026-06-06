const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('stop').setDescription('Stop music and clear the queue'),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    queue.songs = [];
    queue.playing = false;
    queue.player.stop(true);
    queue.connection.destroy();
    client.music.delete(interaction.guild.id);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏹️ Stopped').setColor(0xED4245).setDescription('Music stopped and queue cleared.').setTimestamp()] });
  },
};
