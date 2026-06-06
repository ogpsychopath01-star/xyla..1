const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('volume').setDescription('Set or view the volume')
    .addIntegerOption(o => o.setName('level').setDescription('Volume level 1-200').setMinValue(1).setMaxValue(200)),
  guildOnly: true,
  async execute(client, interaction) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ content: '❌ Nothing is playing!', ephemeral: true });
    const level = interaction.options.getInteger('level');
    if (!level) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🔊 Volume').setColor(0xFF6B6B).setDescription(`Current volume: **${queue.volume}%**`).setTimestamp()] });
    if (interaction.member?.voice?.channelId !== queue.voiceChannelId) return interaction.reply({ content: '❌ Join the voice channel first!', ephemeral: true });
    queue.volume = level;
    queue.resource?.volume?.setVolumeLogarithmic(level / 100);
    const bar = ['🔈', '🔉', '🔊'][level < 34 ? 0 : level < 67 ? 1 : 2];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`${bar} Volume Set`).setColor(0xFF6B6B).setDescription(`Volume set to **${level}%**`).setTimestamp()] });
  },
};
