const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
const prey = [
  { emoji: '🐇', name: 'Rabbit', value: [100, 300] }, { emoji: '🦆', name: 'Duck', value: [80, 200] },
  { emoji: '🦌', name: 'Deer', value: [400, 1000] }, { emoji: '🐗', name: 'Boar', value: [500, 1500] },
  { emoji: '🦊', name: 'Fox', value: [300, 800] }, { emoji: '🐺', name: 'Wolf', value: [800, 2000] },
  { emoji: '🐻', name: 'Bear', value: [1500, 4000] }, { emoji: '🦁', name: 'Lion', value: [3000, 8000] },
];
module.exports = {
  data: new SlashCommandBuilder().setName('hunt').setDescription('Go hunting for coins'),
  cooldown: 2,
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now(); const cd = 3600000;
    if (eco.hunt_last && now - eco.hunt_last < cd) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🏹 Still Hunting').setColor(0xED4245).setDescription(`Wait **${msToTime(cd - (now - eco.hunt_last))}**`).setTimestamp()] });
    await interaction.deferReply();
    await new Promise(r => setTimeout(r, 1500));
    if (Math.random() < 0.2) { client.db.prepare('UPDATE economy SET hunt_last = ? WHERE user_id = ? AND guild_id = ?').run(now, interaction.user.id, interaction.guild?.id || 'global'); return interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🏹 Missed!').setColor(0xED4245).setDescription('The animal got away! Better luck next time.').setTimestamp()] }); }
    const animal = prey[Math.floor(Math.random() ** 1.5 * prey.length)];
    const value = Math.floor(Math.random() * (animal.value[1] - animal.value[0] + 1)) + animal.value[0];
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, hunt_last = ? WHERE user_id = ? AND guild_id = ?').run(value, now, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🏹 Successful Hunt!').setColor(0x57F287).setDescription(`You hunted a **${animal.emoji} ${animal.name}**!\nSold for **${value.toLocaleString()}** coins`).setTimestamp()] });
  },
};
