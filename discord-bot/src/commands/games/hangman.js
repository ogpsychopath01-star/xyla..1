const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const words = ['javascript', 'discord', 'computer', 'programming', 'keyboard', 'monitor', 'database', 'network', 'internet', 'algorithm', 'function', 'variable', 'elephant', 'universe', 'adventure', 'chocolate', 'hurricane', 'telescope', 'astronaut', 'butterfly'];
const hangman = ['```\n  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========```', '```\n  +---+\n  |   |\n  O   |\n      |\n      |\n      |\n=========```', '```\n  +---+\n  |   |\n  O   |\n  |   |\n      |\n      |\n=========```', '```\n  +---+\n  |   |\n  O   |\n /|   |\n      |\n      |\n=========```', '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n      |\n=========```', '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n      |\n=========```', '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n      |\n=========```'];
module.exports = {
  data: new SlashCommandBuilder().setName('hangman').setDescription('Play a game of Hangman'),
  async execute(client, interaction) {
    const word = words[Math.floor(Math.random() * words.length)];
    const guessed = new Set();
    let wrong = 0;
    const display = () => word.split('').map(c => guessed.has(c) ? c.toUpperCase() : '_').join(' ');
    const won = () => word.split('').every(c => guessed.has(c));
    const e = () => new EmbedBuilder().setTitle('🪢 Hangman').setDescription(`${hangman[wrong]}\n\n**Word:** \`${display()}\`\n\n**Guessed:** ${[...guessed].map(c => `\`${c}\``).join(' ') || 'None'}\n**Wrong:** ${wrong}/6`).setColor(wrong >= 6 ? 0xED4245 : won() ? 0x57F287 : 0x5865F2).setFooter({ text: 'Type a single letter to guess!' }).setTimestamp();
    await interaction.reply({ embeds: [e()] });
    const msg = await interaction.fetchReply();
    const coll = interaction.channel.createMessageCollector({ filter: m => m.author.id === interaction.user.id && m.content.length === 1 && /[a-z]/i.test(m.content), time: 120_000 });
    coll.on('collect', async m => {
      const letter = m.content.toLowerCase();
      m.delete().catch(() => {});
      if (guessed.has(letter)) return;
      guessed.add(letter);
      if (!word.includes(letter)) wrong++;
      if (won()) { coll.stop('won'); return msg.edit({ embeds: [e().setTitle('🎉 You Won!').setDescription(`${hangman[wrong]}\n\n✅ The word was **${word.toUpperCase()}**!`).setColor(0x57F287).setFooter({ text: `You guessed it with ${wrong} mistakes!` })] }); }
      if (wrong >= 6) { coll.stop('lost'); return msg.edit({ embeds: [e().setTitle('💀 You Lost!').setDescription(`${hangman[6]}\n\n❌ The word was **${word.toUpperCase()}**`).setColor(0xED4245).setFooter({ text: 'Better luck next time!' })] }); }
      await msg.edit({ embeds: [e()] });
    });
    coll.on('end', (_, r) => { if (r === 'time') msg.edit({ embeds: [e().setTitle('⏰ Time Up!').setDescription(`❌ The word was **${word.toUpperCase()}**`).setColor(0xED4245)] }).catch(() => {}); });
  },
};
