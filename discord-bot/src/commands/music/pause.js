const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('pause').setDescription('Pause the current song'),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue?.playing) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    if (queue.paused) return interaction.reply({ content: '❌ Already paused! Use `/resume`.', ephemeral: true });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    queue.player.pause();
    queue.paused = true;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏸️ Paused').setColor(0xFEE75C).setDescription(`Paused **${queue.songs[queue.currentIndex]?.title}**\nUse \`/resume\` to continue.`).setTimestamp()] });
  },
};
