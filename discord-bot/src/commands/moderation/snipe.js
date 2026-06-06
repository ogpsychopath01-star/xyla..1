const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('snipe').setDescription('Show last deleted/edited message')
    .addStringOption(o => o.setName('type').setDescription('Type').addChoices({ name: 'deleted', value: 'delete' }, { name: 'edited', value: 'edit' })),
  guildOnly: true,
  async execute(client, interaction) {
    const type = interaction.options.getString('type') || 'delete';
    const data = type === 'delete' ? client.snipes.get(interaction.channel.id) : client.editSnipes.get(interaction.channel.id);
    if (!data) return interaction.reply({ content: `❌ No ${type === 'delete' ? 'deleted' : 'edited'} messages to snipe!`, ephemeral: true });
    const e = new EmbedBuilder().setColor(0x5865F2).setAuthor({ name: data.author.tag, iconURL: data.author.displayAvatarURL() }).setTimestamp(data.deletedAt || data.editedAt);
    if (type === 'delete') {
      e.setTitle('🗑️ Sniped Message').setDescription(data.content?.slice(0, 1000) || '*No content*');
      if (data.image) e.setImage(data.image);
    } else {
      e.setTitle('✏️ Edit Sniped').addFields({ name: 'Before', value: data.oldContent?.slice(0, 500) || '*empty*' }, { name: 'After', value: data.newContent?.slice(0, 500) || '*empty*' });
    }
    await interaction.reply({ embeds: [e] });
  },
};
