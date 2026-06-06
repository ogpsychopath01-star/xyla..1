const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const emojis = { rock: '🪨', paper: '📄', scissors: '✂️' };
module.exports = {
  data: new SlashCommandBuilder().setName('rps').setDescription('Rock Paper Scissors against bot or a user')
    .addUserOption(o => o.setName('opponent').setDescription('Challenge a user (leave empty to play vs bot)')),
  async execute(client, interaction) {
    const opponent = interaction.options.getUser('opponent');
    const choices = ['rock', 'paper', 'scissors'];
    const row = new ActionRowBuilder().addComponents(choices.map(c => new ButtonBuilder().setCustomId(`rps_${c}`).setLabel(`${emojis[c]} ${c.charAt(0).toUpperCase() + c.slice(1)}`).setStyle(ButtonStyle.Primary)));
    if (!opponent || opponent.bot) {
      const msg = await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✊ Rock Paper Scissors').setDescription('Choose your move!').setColor(0x5865F2)], components: [row], fetchReply: true });
      const sel = await msg.awaitMessageComponent({ filter: i => i.user.id === interaction.user.id, time: 30_000 }).catch(() => null);
      if (!sel) return msg.edit({ components: [] });
      const player = sel.customId.split('_')[1];
      const bot_ = choices[Math.floor(Math.random() * 3)];
      const wins = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
      let result = wins[player] === bot_ ? '🎉 You win!' : player === bot_ ? '🤝 It\'s a tie!' : '❌ Bot wins!';
      const color = wins[player] === bot_ ? 0x57F287 : player === bot_ ? 0xFEE75C : 0xED4245;
      await sel.update({ embeds: [new EmbedBuilder().setTitle('✊ Rock Paper Scissors').setDescription(`You chose **${emojis[player]} ${player}**\nBot chose **${emojis[bot_]} ${bot_}**\n\n**${result}**`).setColor(color).setTimestamp()], components: [] });
    } else {
      if (opponent.id === interaction.user.id) return interaction.reply({ content: '❌ Can\'t play against yourself!', ephemeral: true });
      const e = new EmbedBuilder().setTitle('✊ Rock Paper Scissors').setDescription(`${interaction.user} challenged ${opponent}!\nBoth players: choose your move!`).setColor(0x5865F2);
      const msg = await interaction.reply({ embeds: [e], components: [row], fetchReply: true });
      const choices_made = {};
      const filter = i => [interaction.user.id, opponent.id].includes(i.user.id);
      const coll = msg.createMessageComponentCollector({ filter, time: 30_000, max: 2 });
      coll.on('collect', async i => {
        choices_made[i.user.id] = i.customId.split('_')[1];
        await i.reply({ content: `✅ You chose ${emojis[choices_made[i.user.id]]} — waiting for opponent...`, ephemeral: true });
        if (Object.keys(choices_made).length === 2) coll.stop('done');
      });
      coll.on('end', async (_, reason) => {
        if (reason !== 'done') return msg.edit({ content: '⏰ Game timed out.', components: [] });
        const p1 = choices_made[interaction.user.id];
        const p2 = choices_made[opponent.id];
        const wins = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
        const result = wins[p1] === p2 ? `🎉 ${interaction.user} wins!` : p1 === p2 ? '🤝 Tie!' : `🎉 ${opponent} wins!`;
        await msg.edit({ embeds: [new EmbedBuilder().setTitle('✊ RPS Result').setDescription(`${interaction.user}: ${emojis[p1]} ${p1}\n${opponent}: ${emojis[p2]} ${p2}\n\n**${result}**`).setColor(p1 === p2 ? 0xFEE75C : 0x57F287).setTimestamp()], components: [] });
      });
    }
  },
};
