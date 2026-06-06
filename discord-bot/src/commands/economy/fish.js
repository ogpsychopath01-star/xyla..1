const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
const catches = [
  { emoji: '🐟', name: 'Fish', value: [50, 150] }, { emoji: '🦐', name: 'Shrimp', value: [20, 80] },
  { emoji: '🐡', name: 'Blowfish', value: [100, 300] }, { emoji: '🦑', name: 'Squid', value: [200, 600] },
  { emoji: '🦞', name: 'Lobster', value: [500, 1500] }, { emoji: '🐙', name: 'Octopus', value: [300, 900] },
  { emoji: '🦈', name: 'Shark', value: [1000, 3000] }, { emoji: '🧦', name: 'Old Sock', value: [1, 5] },
  { emoji: '🪣', name: 'Bucket', value: [0, 0] }, { emoji: '💎', name: 'Diamond Ring', value: [2000, 5000] },
];
module.exports = {
  data: new SlashCommandBuilder().setName('fish').setDescription('Go fishing for coins'),
  cooldown: 2,
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now(); const cd = 1800000;
    if (eco.fish_last && now - eco.fish_last < cd) return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎣 Still Waiting').setColor(0xED4245).setDescription(`Fish haven't come back yet! Wait **${msToTime(cd - (now - eco.fish_last))}**`).setTimestamp()] });
    await interaction.deferReply();
    await new Promise(r => setTimeout(r, 2000));
    const catch_ = catches[Math.floor(Math.random() ** 2 * catches.length)];
    const value = Math.floor(Math.random() * (catch_.value[1] - catch_.value[0] + 1)) + catch_.value[0];
    client.db.prepare('UPDATE economy SET wallet = wallet + ?, fish_last = ? WHERE user_id = ? AND guild_id = ?').run(value, now, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('🎣 Gone Fishing!').setColor(0x5865F2).setDescription(`You caught a **${catch_.emoji} ${catch_.name}**!\nSold for **${value.toLocaleString()}** coins`).setTimestamp()] });
  },
};
