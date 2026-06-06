const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const suits = ['♠️', '♥️', '♦️', '♣️'];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function deck() { return suits.flatMap(s => ranks.map(r => ({ s, r }))); }
function shuffle(d) { for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
function cardVal(c) { return isNaN(c.r) ? (c.r === 'A' ? 11 : 10) : parseInt(c.r); }
function handVal(h) { let v = h.reduce((a, c) => a + cardVal(c), 0); let aces = h.filter(c => c.r === 'A').length; while (v > 21 && aces--) v -= 10; return v; }
function handStr(h) { return h.map(c => `${c.r}${c.s}`).join(' '); }
module.exports = {
  data: new SlashCommandBuilder().setName('blackjack').setDescription('Play Blackjack against the dealer')
    .addIntegerOption(o => o.setName('bet').setDescription('Bet amount').setRequired(true).setMinValue(10).setMaxValue(50000)),
  cooldown: 5,
  async execute(client, interaction) {
    const bet = interaction.options.getInteger('bet');
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    if (eco.wallet < bet) return interaction.reply({ content: `❌ You only have **${eco.wallet.toLocaleString()}** coins!`, ephemeral: true });
    const d = shuffle(deck());
    const player = [d.pop(), d.pop()];
    const dealer = [d.pop(), d.pop()];
    if (handVal(player) === 21) {
      const won = Math.floor(bet * 1.5);
      client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(won, interaction.user.id, interaction.guild?.id || 'global');
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('🃏 Blackjack — BLACKJACK!').setColor(0x57F287).setDescription(`🎉 **BLACKJACK!** You win **${won.toLocaleString()}** coins!`).addFields({ name: 'Your Hand', value: `${handStr(player)} (${handVal(player)})` }, { name: 'Dealer', value: `${handStr(dealer)} (${handVal(dealer)})` }).setTimestamp()] });
    }
    const e = () => new EmbedBuilder().setTitle('🃏 Blackjack').setColor(0x5865F2).addFields({ name: '👤 Your Hand', value: `${handStr(player)} **(${handVal(player)})**` }, { name: '🤖 Dealer', value: `${dealer[0].r}${dealer[0].s} ❓` }).setDescription(`Bet: **${bet.toLocaleString()}** coins`).setTimestamp();
    const row = () => new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('bj_hit').setLabel('Hit').setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId('bj_stand').setLabel('Stand').setStyle(ButtonStyle.Danger), new ButtonBuilder().setCustomId('bj_double').setLabel('Double Down').setStyle(ButtonStyle.Primary).setDisabled(eco.wallet < bet * 2));
    const msg = await interaction.reply({ embeds: [e()], components: [row()], fetchReply: true });
    const filter = i => i.user.id === interaction.user.id && ['bj_hit', 'bj_stand', 'bj_double'].includes(i.customId);
    const coll = msg.createMessageComponentCollector({ filter, time: 60_000 });
    coll.on('collect', async i => {
      await i.deferUpdate();
      if (i.customId === 'bj_hit' || i.customId === 'bj_double') {
        if (i.customId === 'bj_double') bet *= 2;
        player.push(d.pop());
        if (handVal(player) > 21) {
          client.db.prepare('UPDATE economy SET wallet = wallet - ? WHERE user_id = ? AND guild_id = ?').run(bet, interaction.user.id, interaction.guild?.id || 'global');
          coll.stop('bust');
          return i.editReply({ embeds: [e().setTitle('💥 BUST!').setColor(0xED4245).setDescription(`You busted! Lost **${bet.toLocaleString()}** coins.`).spliceFields(1, 1, { name: '🤖 Dealer', value: handStr(dealer) + ` (${handVal(dealer)})` })], components: [] });
        }
      }
      if (i.customId === 'bj_stand' || i.customId === 'bj_double') {
        while (handVal(dealer) < 17) dealer.push(d.pop());
        const pv = handVal(player), dv = handVal(dealer);
        let net = 0, result = '';
        if (dv > 21 || pv > dv) { net = bet; result = `🎉 You win **${bet.toLocaleString()}** coins!`; }
        else if (pv === dv) { net = 0; result = `🤝 Push! Bet returned.`; }
        else { net = -bet; result = `❌ Dealer wins! Lost **${bet.toLocaleString()}** coins.`; }
        client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(net, interaction.user.id, interaction.guild?.id || 'global');
        coll.stop('done');
        await i.editReply({ embeds: [e().setTitle('🃏 Blackjack — Result').setColor(net > 0 ? 0x57F287 : net < 0 ? 0xED4245 : 0xFEE75C).setDescription(result).spliceFields(1, 1, { name: '🤖 Dealer', value: `${handStr(dealer)} (${dv})` })], components: [] });
      } else {
        await i.editReply({ embeds: [e()], components: [row()] });
      }
    });
    coll.on('end', (_, r) => { if (!['bust', 'done'].includes(r)) msg.edit({ components: [] }).catch(() => {}); });
  },
};
