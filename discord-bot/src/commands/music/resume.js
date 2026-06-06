const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('resume').setDescription('Resume a paused song'),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ Nothing in queue!', ephemeral: true });
    if (!queue.paused) return interaction.reply({ content: '❌ Not paused!', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    queue.player.unpause();
    queue.paused = false;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('▶️ Resumed').setColor(0x57F287).setDescription(`Resumed **${queue.songs[queue.currentIndex]?.title}**`).setTimestamp()] });
  },
};
