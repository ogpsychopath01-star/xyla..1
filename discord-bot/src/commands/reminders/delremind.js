const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('delremind').setDescription('Delete a reminder')
    .addIntegerOption(o => o.setName('id').setDescription('Reminder ID (from /reminders)').setRequired(true)),
  async execute(client, interaction) {
    const id = interaction.options.getInteger('id');
    const r = client.db.prepare('SELECT * FROM reminders WHERE id = ? AND user_id = ?').get(id, interaction.user.id);
    if (!r) return interaction.reply({ content: '❌ Reminder not found or not yours.', ephemeral: true });
    client.db.prepare('DELETE FROM reminders WHERE id = ?').run(id);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Reminder Deleted').setColor(0xED4245).setDescription(`Deleted reminder #${id}: *${r.message.slice(0, 80)}*`).setTimestamp()], ephemeral: true });
  },
};
