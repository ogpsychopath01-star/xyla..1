const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
function checkWin(board, p) {
  const w = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  return w.some(l => l.every(i => board[i] === p));
}
module.exports = {
  data: new SlashCommandBuilder().setName('tictactoe').setDescription('Play Tic-Tac-Toe against a user or bot')
    .addUserOption(o => o.setName('opponent').setDescription('Challenge a user (leave empty for bot)')),
  async execute(client, interaction) {
    const opponent = interaction.options.getUser('opponent');
    const p2 = opponent && !opponent.bot ? opponent : null;
    const board = Array(9).fill(null);
    const players = [interaction.user, p2 || { id: 'bot', username: 'Bot', bot: true }];
    let turn = 0;
    const symbols = ['❌', '⭕'];
    const buildRows = () => {
      const rows = [];
      for (let r = 0; r < 3; r++) {
        const row = new ActionRowBuilder();
        for (let c = 0; c < 3; c++) {
          const i = r * 3 + c;
          row.addComponents(new ButtonBuilder().setCustomId(`ttt_${i}`).setLabel(board[i] === '❌' ? '❌' : board[i] === '⭕' ? '⭕' : '‎').setStyle(board[i] === '❌' ? ButtonStyle.Danger : board[i] === '⭕' ? ButtonStyle.Success : ButtonStyle.Secondary).setDisabled(!!board[i]));
        }
        rows.push(row);
      }
      return rows;
    };
    const e = () => new EmbedBuilder().setTitle('❌ Tic-Tac-Toe ⭕').setDescription(`${symbols[0]} ${interaction.user} vs ${symbols[1]} ${p2 || 'Bot'}\n\nTurn: **${symbols[turn]} ${players[turn].username}**`).setColor(0x5865F2);
    if (!p2) await interaction.reply({ embeds: [e()], components: buildRows() });
    else await interaction.reply({ content: `${p2} — you've been challenged to Tic-Tac-Toe!`, embeds: [e()], components: buildRows() });
    const msg = await interaction.fetchReply();
    const botMove = () => { const empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null); return empty[Math.floor(Math.random() * empty.length)]; };
    const doMove = async (index, inter) => {
      board[index] = symbols[turn];
      const currentPlayer = players[turn];
      if (checkWin(board, symbols[turn])) {
        const rows = buildRows().map(r => { r.components.forEach(b => b.setDisabled(true)); return r; });
        const reply = inter ? inter.update.bind(inter) : i => msg.edit(i);
        return reply({ embeds: [e().setDescription(`${symbols[0]} ${interaction.user} vs ${symbols[1]} ${p2 || 'Bot'}\n\n🎉 **${currentPlayer.username} wins!**`).setColor(turn === 0 ? 0x57F287 : 0xED4245)], components: rows });
      }
      if (board.every(v => v !== null)) {
        const rows = buildRows().map(r => { r.components.forEach(b => b.setDisabled(true)); return r; });
        const reply = inter ? inter.update.bind(inter) : i => msg.edit(i);
        return reply({ embeds: [e().setDescription('It\'s a **tie!**').setColor(0xFEE75C)], components: rows });
      }
      turn = 1 - turn;
      if (!p2 && turn === 1) {
        const reply = inter ? inter.update.bind(inter) : i => msg.edit(i);
        await reply({ embeds: [e()], components: buildRows() });
        setTimeout(async () => { const i = botMove(); if (i !== undefined) await doMove(i, null); }, 1000);
      } else {
        const reply = inter ? inter.update.bind(inter) : i => msg.edit(i);
        await reply({ embeds: [e()], components: buildRows() });
      }
    };
    const coll = msg.createMessageComponentCollector({ time: 120_000, filter: i => [interaction.user.id, p2?.id].filter(Boolean).includes(i.user.id) });
    coll.on('collect', async i => {
      if (i.user.id !== players[turn].id) return i.reply({ content: `It's not your turn! It's **${players[turn].username}**'s turn.`, ephemeral: true });
      const index = parseInt(i.customId.split('_')[1]);
      if (board[index]) return i.reply({ content: '❌ That cell is taken!', ephemeral: true });
      await doMove(index, i);
    });
    coll.on('end', (_, r) => { if (r === 'time') msg.edit({ content: '⏰ Game timed out.', components: [] }).catch(() => {}); });
  },
};
