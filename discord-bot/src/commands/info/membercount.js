const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('membercount').setDescription('View server member count statistics'),
  guildOnly: true,
  async execute(client, interaction) {
    const g = interaction.guild;
    await g.members.fetch();
    const total = g.memberCount;
    const humans = g.members.cache.filter(m => !m.user.bot).size;
    const bots = g.members.cache.filter(m => m.user.bot).size;
    const online = g.members.cache.filter(m => m.presence?.status !== 'offline' && m.presence?.status !== undefined).size;
    const e = new EmbedBuilder().setTitle(`👥 ${g.name} — Member Count`)
      .addFields(
        { name: '👥 Total', value: `**${total.toLocaleString()}**`, inline: true },
        { name: '👤 Humans', value: `**${humans.toLocaleString()}**`, inline: true },
        { name: '🤖 Bots', value: `**${bots.toLocaleString()}**`, inline: true },
        { name: '🟢 Online', value: `**${online.toLocaleString()}**`, inline: true },
      ).setThumbnail(g.iconURL()).setColor(0x5865F2).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
