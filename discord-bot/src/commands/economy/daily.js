const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco, addCoins } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
module.exports = {
  data: new SlashCommandBuilder().setName('daily').setDescription('Claim your daily reward'),
  cooldown: 1,
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now();
    const cd = 86400000; // 24h
    if (eco.daily_last && now - eco.daily_last < cd) {
      const remaining = cd - (now - eco.daily_last);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ Daily On Cooldown').setColor(0xED4245).setDescription(`You already claimed your daily!\nCome back in **${msToTime(remaining)}**`).setTimestamp()] });
    }
    const streak = ((eco.daily_last && now - eco.daily_last < cd * 2) ? (eco.daily_streak || 0) : 0) + 1;
    const base = 500;
    const bonus = Math.min(streak * 50, 1000);
    const amount = base + bonus;
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, daily_last = ?, daily_streak = ? WHERE user_id = ? AND guild_id = ?').run(amount, now, streak, interaction.user.id, interaction.guild?.id || 'global');
    const e = new EmbedBuilder().setTitle('✅ Daily Claimed!').setColor(0xFFD700)
      .addFields(
        { name: '💰 Reward', value: `**${amount.toLocaleString()}** coins`, inline: true },
        { name: '🔥 Streak', value: `**${streak}** day${streak !== 1 ? 's' : ''}`, inline: true },
        { name: '📈 Streak Bonus', value: `+${bonus.toLocaleString()} coins`, inline: true },
      ).setFooter({ text: 'Come back in 24 hours!' }).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
