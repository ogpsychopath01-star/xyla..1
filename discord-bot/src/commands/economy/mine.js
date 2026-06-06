const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
const ores = [
  { emoji: '🪨', name: 'Stone', value: [10, 30] }, { emoji: '🪵', name: 'Coal', value: [30, 100] },
  { emoji: '⛏️', name: 'Iron', value: [100, 300] }, { emoji: '🥇', name: 'Gold', value: [300, 1000] },
  { emoji: '💎', name: 'Diamond', value: [1000, 5000] }, { emoji: '🔴', name: 'Ruby', value: [2000, 8000] },
  { emoji: '🟢', name: 'Emerald', value: [3000, 10000] }, { emoji: '💜', name: 'Amethyst', value: [1500, 6000] },
];
module.exports = {
  data: new SlashCommandBuilder().setName('mine').setDescription('Mine for precious ores'),
  cooldown: 2,
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now(); const cd = 3600000;
    if (eco.mine_last && now - eco.mine_last < cd) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⛏️ Still Mining').setColor(0xED4245).setDescription(`Wait **${msToTime(cd - (now - eco.mine_last))}**`).setTimestamp()] });
    await interaction.deferReply();
    await new Promise(r => setTimeout(r, 2000));
    const ore = ores[Math.floor(Math.random() ** 2 * ores.length)];
    const value = Math.floor(Math.random() * (ore.value[1] - ore.value[0] + 1)) + ore.value[0];
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, mine_last = ? WHERE user_id = ? AND guild_id = ?').run(value, now, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('⛏️ Mining Complete!').setColor(0xFEE75C).setDescription(`You mined **${ore.emoji} ${ore.name}**!\nSold for **${value.toLocaleString()}** coins`).setTimestamp()] });
  },
};
