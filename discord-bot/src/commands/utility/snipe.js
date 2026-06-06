const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('snipe').setDescription('Show the last deleted message in this channel'),
  async execute(client, interaction) {
    client.snipes = client.snipes || new Map();
    const sniped = client.snipes.get(interaction.channel.id);
    if (!sniped) return interaction.reply({ content: '❌ No deleted messages in this channel (or too old).', ephemeral: true });
    const e = new EmbedBuilder().setTitle('🗑️ Sniped Message')
      .setDescription(sniped.content?.slice(0, 2000) || '*No text content*')
      .setAuthor({ name: sniped.author, iconURL: sniped.avatar })
      .setFooter({ text: `Deleted` }).setColor(0xFF6B6B).setTimestamp(sniped.deletedAt);
    if (sniped.image) e.setImage(sniped.image);
    await interaction.reply({ embeds: [e] });
  },
};
