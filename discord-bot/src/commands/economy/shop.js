const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const defaultItems = [
  { id: 'fish_rod', name: '🎣 Fishing Rod', price: 2000, description: '2x fish earnings', emoji: '🎣' },
  { id: 'pickaxe', name: '⛏️ Pickaxe', price: 3000, description: '2x mine earnings', emoji: '⛏️' },
  { id: 'hunting_rifle', name: '🏹 Hunting Rifle', price: 4000, description: '2x hunt earnings', emoji: '🏹' },
  { id: 'laptop', name: '💻 Laptop', price: 5000, description: '2x work earnings', emoji: '💻' },
  { id: 'bank_upgrade', name: '🏦 Bank Upgrade', price: 10000, description: 'Increase bank limit by 50k', emoji: '🏦' },
  { id: 'lucky_charm', name: '🍀 Lucky Charm', price: 8000, description: '+10% win chance in games', emoji: '🍀' },
  { id: 'xp_boost', name: '⬆️ XP Boost', price: 6000, description: '2x XP for 24 hours', emoji: '⬆️' },
  { id: 'shield', name: '🛡️ Shield', price: 5000, description: 'Protect from rob attempts', emoji: '🛡️' },
];
module.exports = {
  data: new SlashCommandBuilder().setName('shop').setDescription('View the economy shop')
    .addStringOption(o => o.setName('category').setDescription('Category').addChoices({ name: 'All', value: 'all' }, { name: 'Tools', value: 'tools' }, { name: 'Upgrades', value: 'upgrades' })),
  async execute(client, interaction) {
    // Merge default items with server-custom items
    const serverItems = client.db.prepare('SELECT * FROM shop_items WHERE guild_id = ? OR guild_id IS NULL').all(interaction.guild?.id || null);
    const items = defaultItems.map((d, i) => ({ ...d, pos: i + 1 }));
    const desc = items.map(i => `**${i.pos}.** ${i.emoji} **${i.name}** — **${i.price.toLocaleString()} coins**\n*${i.description}*`).join('\n\n');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🛒 Economy Shop').setDescription(desc).setColor(0xFFD700).setFooter({ text: 'Use /buy <item_id> to purchase!' }).setTimestamp()] });
  },
};
