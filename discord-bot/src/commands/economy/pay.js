const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
module.exports = {
  data: new SlashCommandBuilder().setName('pay').setDescription('Pay another user')
    .addUserOption(o => o.setName('user').setDescription('User to pay').setRequired(true))
    .addIntegerOption(o => o.setName('amount').setDescription('Amount').setRequired(true).setMinValue(1)),
  cooldown: 5,
  async execute(client, interaction) {
    const target = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ Can\'t pay yourself!', ephemeral: true });
    if (target.bot) return interaction.reply({ content: '❌ Can\'t pay a bot!', ephemeral: true });
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    if (eco.wallet < amount) return interaction.reply({ content: `❌ You only have **${eco.wallet.toLocaleString()}** coins!`, ephemeral: true });
    getOrCreateEco(client, target.id, interaction.guild?.id);
    client.db.prepare('UPDATE economy SET wallet = wallet - ? WHERE user_id = ? AND guild_id = ?').run(amount, interaction.user.id, interaction.guild?.id || 'global');
    client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(amount, target.id, interaction.guild?.id || 'global');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('💸 Payment Sent').setColor(0x57F287).setDescription(`You paid **${target.username}** **${amount.toLocaleString()}** coins!`).setTimestamp()] });
  },
};
