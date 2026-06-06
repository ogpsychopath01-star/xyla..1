const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
module.exports = {
  data: new SlashCommandBuilder().setName('coinflip').setDescription('Flip a coin and bet')
    .addStringOption(o => o.setName('side').setDescription('Heads or tails').setRequired(true).addChoices({ name: '🪙 Heads', value: 'heads' }, { name: '🪙 Tails', value: 'tails' }))
    .addIntegerOption(o => o.setName('bet').setDescription('Bet amount').setRequired(true).setMinValue(10).setMaxValue(100000)),
  cooldown: 3,
  async execute(client, interaction) {
    const side = interaction.options.getString('side');
    const bet = interaction.options.getInteger('bet');
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    if (eco.wallet < bet) return interaction.reply({ content: `❌ Only **${eco.wallet.toLocaleString()}** coins!`, ephemeral: true });
    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    const won = result === side;
    client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(won ? bet : -bet, interaction.user.id, interaction.guild?.id || 'global');
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🪙 Coin Flip — ${result.toUpperCase()}!`).setColor(won ? 0x57F287 : 0xED4245).setDescription(`You chose **${side}** — ${won ? `✅ WIN! +**${bet.toLocaleString()}** coins` : `❌ LOSE! -**${bet.toLocaleString()}** coins`}`).setTimestamp()] });
  },
};
