const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
const crops = [
  { emoji: '🌾', name: 'Wheat', value: [20, 80] }, { emoji: '🥕', name: 'Carrot', value: [30, 100] },
  { emoji: '🌽', name: 'Corn', value: [50, 200] }, { emoji: '🍎', name: 'Apple', value: [80, 300] },
  { emoji: '🍓', name: 'Strawberry', value: [100, 400] }, { emoji: '🍆', name: 'Eggplant', value: [60, 250] },
  { emoji: '🎃', name: 'Pumpkin', value: [200, 700] }, { emoji: '🌹', name: 'Rose', value: [300, 1000] },
];
module.exports = {
  data: new SlashCommandBuilder().setName('farm').setDescription('Harvest your crops for coins'),
  cooldown: 2,
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now(); const cd = 7200000;
    if (eco.farm_last && now - eco.farm_last < cd) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🌱 Crops Still Growing').setColor(0xED4245).setDescription(`Your crops need **${msToTime(cd - (now - eco.farm_last))}** to grow.`).setTimestamp()] });
    const harvested = [];
    const total = crops.slice(0, Math.floor(Math.random() * 4) + 1).map(c => {
      const v = Math.floor(Math.random() * (c.value[1] - c.value[0] + 1)) + c.value[0];
      harvested.push(`${c.emoji} ${c.name}: **${v}** coins`);
      return v;
    }).reduce((a, b) => a + b, 0);
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, farm_last = ? WHERE user_id = ? AND guild_id = ?').run(total, now, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🌾 Harvest Complete!').setColor(0x57F287).setDescription(harvested.join('\n') + `\n\n**Total: ${total.toLocaleString()} coins**`).setTimestamp()] });
  },
};
