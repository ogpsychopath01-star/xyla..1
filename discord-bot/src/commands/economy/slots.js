const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const symbols = ['🍒', '🍋', '🍊', '🍇', '⭐', '💎', '7️⃣'];
const weights = [30, 25, 20, 15, 5, 3, 2]; // weighted random
function weightedRandom() {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < symbols.length; i++) { r -= weights[i]; if (r <= 0) return symbols[i]; }
  return symbols[0];
}
const multipliers = { '7️⃣': 50, '💎': 20, '⭐': 10, '🍇': 5, '🍊': 4, '🍋': 3, '🍒': 2 };
module.exports = {
  data: new SlashCommandBuilder().setName('slots').setDescription('Play the slot machine')
    .addIntegerOption(o => o.setName('bet').setDescription('Amount to bet').setRequired(true).setMinValue(10).setMaxValue(50000)),
  cooldown: 3,
  async execute(client, interaction) {
    const bet = interaction.options.getInteger('bet');
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    if (eco.wallet < bet) return interaction.reply({ content: `❌ You only have **${eco.wallet.toLocaleString()}** coins!`, ephemeral: true });
    const reels = [weightedRandom(), weightedRandom(), weightedRandom()];
    const display = `╔═══════╗\n║ ${reels.join(' | ')} ║\n╚═══════╝`;
    let won = 0, result = '';
    if (reels[0] === reels[1] && reels[1] === reels[2]) {
      const mult = multipliers[reels[0]] || 2;
      won = bet * mult;
      result = `🎉 **JACKPOT!** All three match! **+${won.toLocaleString()} coins** (${mult}x)`;
    } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
      won = Math.floor(bet * 1.5);
      result = `✅ Two match! **+${won.toLocaleString()} coins**`;
    } else {
      won = 0;
      result = `❌ No match! **-${bet.toLocaleString()} coins**`;
    }
    const net = won - bet;
    client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(net, interaction.user.id, interaction.guild?.id || 'global');
    const color = won > 0 ? 0x57F287 : 0xED4245;
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎰 Slot Machine').setDescription(`**Bet:** ${bet.toLocaleString()} coins\n\n${display}\n\n${result}`).setColor(color).setFooter({ text: `Balance: ${(eco.wallet + net).toLocaleString()} coins` }).setTimestamp()] });
  },
};
