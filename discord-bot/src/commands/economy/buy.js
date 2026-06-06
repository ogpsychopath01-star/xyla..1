const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const shopItems = {
  fish_rod: { name: '🎣 Fishing Rod', price: 2000 },
  pickaxe: { name: '⛏️ Pickaxe', price: 3000 },
  hunting_rifle: { name: '🏹 Hunting Rifle', price: 4000 },
  laptop: { name: '💻 Laptop', price: 5000 },
  bank_upgrade: { name: '🏦 Bank Upgrade', price: 10000, onBuy: (client, userId, guildId) => { client.db.prepare('UPDATE economy SET bank_limit = bank_limit + 50000 WHERE user_id = ? AND guild_id = ?').run(userId, guildId || 'global'); } },
  lucky_charm: { name: '🍀 Lucky Charm', price: 8000 },
  xp_boost: { name: '⬆️ XP Boost', price: 6000 },
  shield: { name: '🛡️ Shield', price: 5000 },
};
module.exports = {
  data: new SlashCommandBuilder().setName('buy').setDescription('Buy an item from the shop')
    .addStringOption(o => o.setName('item').setDescription('Item ID (see /shop)').setRequired(true).addChoices(Object.entries(shopItems).map(([id, i]) => ({ name: i.name, value: id }))))
    .addIntegerOption(o => o.setName('quantity').setDescription('Quantity').setMinValue(1).setMaxValue(10)),
  async execute(client, interaction) {
    const itemId = interaction.options.getString('item');
    const qty = interaction.options.getInteger('quantity') || 1;
    const item = shopItems[itemId];
    if (!item) return interaction.reply({ content: '❌ Invalid item.', ephemeral: true });
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const total = item.price * qty;
    if (eco.wallet < total) return interaction.reply({ content: `❌ You need **${total.toLocaleString()}** coins but only have **${eco.wallet.toLocaleString()}**!`, ephemeral: true });
    const existing = client.db.prepare('SELECT * FROM inventory WHERE user_id = ? AND item_id = ?').get(interaction.user.id, itemId);
    if (existing && qty === 1) return interaction.reply({ content: `❌ You already own **${item.name}**!`, ephemeral: true });
    client.db.prepare('UPDATE economy SET wallet = wallet - ? WHERE user_id = ? AND guild_id = ?').run(total, interaction.user.id, interaction.guild?.id || 'global');
    for (let i = 0; i < qty; i++) client.db.prepare('INSERT INTO inventory (user_id, item_id, item_name, emoji, description) VALUES (?, ?, ?, ?, ?)').run(interaction.user.id, itemId, item.name, item.name.split(' ')[0], item.description || '');
    if (item.onBuy) item.onBuy(client, interaction.user.id, interaction.guild?.id);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Purchased!').setColor(0x57F287).setDescription(`You bought ${qty > 1 ? `${qty}x ` : ''}**${item.name}** for **${total.toLocaleString()} coins**!`).setTimestamp()] });
  },
};
