const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('skip').setDescription('Skip the current song or skip to a position')
    .addIntegerOption(o => o.setName('to').setDescription('Skip to position in queue').setMinValue(1)),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.playing) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    const vc = interaction.member?.voice?.channel;
    if (!vc || vc.id !== queue.voiceChannelId) return interaction.reply({ content: '❌ You must be in the same voice channel!', ephemeral: true });
    const to = interaction.options.getInteger('to');
    const current = queue.songs[queue.currentIndex];
    if (to) {
      if (to > queue.songs.length) return interaction.reply({ content: `❌ Queue only has ${queue.songs.length} songs.`, ephemeral: true });
      queue.currentIndex = to - 2; // playNext will increment by 1
    }
    queue.player.stop();
    const e = new EmbedBuilder().setTitle('⏭️ Skipped').setColor(0xFF6B6B).setDescription(to ? `Skipped to position **${to}**: **${queue.songs[to - 1]?.title}**` : `Skipped **${current?.title}**`).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
