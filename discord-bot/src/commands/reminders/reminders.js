const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('reminders').setDescription('View all your active reminders'),
  async execute(client, interaction) {
    const items = client.db.prepare('SELECT * FROM reminders WHERE user_id = ? AND triggered = 0 ORDER BY trigger_at ASC').all(interaction.user.id);
    if (!items.length) return interaction.reply({ content: '❌ No active reminders.', ephemeral: true });
    const lines = items.map(r => `**#${r.id}** — ${r.message.slice(0, 50)} → <t:${Math.floor(r.trigger_at / 1000)}:R>`);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ Your Reminders').setDescription(lines.join('\n')).setColor(0x5865F2).setFooter({ text: 'Use /delremind <id> to delete' }).setTimestamp()], ephemeral: true });
  },
};
