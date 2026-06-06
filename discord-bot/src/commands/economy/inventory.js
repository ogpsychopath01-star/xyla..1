const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('inventory').setDescription('View your item inventory')
    .addUserOption(o => o.setName('user').setDescription('User to view')),
  async execute(client, interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const items = client.db.prepare('SELECT * FROM inventory WHERE user_id = ?').all(target.id);
    if (!items.length) return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🎒 ${target.username}'s Inventory`).setDescription('*Empty inventory!*').setColor(0x5865F2).setTimestamp()] });
    const grouped = {};
    items.forEach(i => { grouped[i.item_id] = (grouped[i.item_id] || { ...i, qty: 0 }); grouped[i.item_id].qty++; });
    const desc = Object.values(grouped).map(i => `${i.emoji || '📦'} **${i.item_name}** × ${i.qty}${i.description ? ` — *${i.description}*` : ''}`).join('\n');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🎒 ${target.username}'s Inventory`).setDescription(desc).setColor(0x5865F2).setFooter({ text: `${items.length} items` }).setTimestamp()] });
  },
};
