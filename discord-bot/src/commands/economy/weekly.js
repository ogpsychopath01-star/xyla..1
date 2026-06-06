const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
module.exports = {
  data: new SlashCommandBuilder().setName('weekly').setDescription('Claim your weekly reward'),
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now(); const cd = 604800000;
    if (eco.weekly_last && now - eco.weekly_last < cd) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ Weekly On Cooldown').setColor(0xED4245).setDescription(`Come back in **${msToTime(cd - (now - eco.weekly_last))}**`).setTimestamp()] });
    const amount = 5000;
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, weekly_last = ? WHERE user_id = ? AND guild_id = ?').run(amount, now, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Weekly Claimed!').setColor(0xFFD700).setDescription(`Collected your weekly reward of **${amount.toLocaleString()}** coins!`).setFooter({ text: 'Come back in 7 days!' }).setTimestamp()] });
  },
};
