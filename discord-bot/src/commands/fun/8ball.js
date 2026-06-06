const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const responses = [
  { text: 'It is certain.', type: 'pos' }, { text: 'It is decidedly so.', type: 'pos' }, { text: 'Without a doubt.', type: 'pos' },
  { text: 'Yes, definitely.', type: 'pos' }, { text: 'You may rely on it.', type: 'pos' }, { text: 'As I see it, yes.', type: 'pos' },
  { text: 'Most likely.', type: 'pos' }, { text: 'Outlook good.', type: 'pos' }, { text: 'Yes.', type: 'pos' },
  { text: 'Signs point to yes.', type: 'pos' }, { text: 'Reply hazy, try again.', type: 'neu' },
  { text: 'Ask again later.', type: 'neu' }, { text: 'Better not tell you now.', type: 'neu' },
  { text: 'Cannot predict now.', type: 'neu' }, { text: 'Concentrate and ask again.', type: 'neu' },
  { text: "Don't count on it.", type: 'neg' }, { text: 'My reply is no.', type: 'neg' },
  { text: 'My sources say no.', type: 'neg' }, { text: 'Outlook not so good.', type: 'neg' }, { text: 'Very doubtful.', type: 'neg' },
];
module.exports = {
  data: new SlashCommandBuilder().setName('8ball').setDescription('Ask the magic 8ball a question')
    .addStringOption(o => o.setName('question').setDescription('Your question').setRequired(true)),
  async execute(client, interaction) {
    const question = interaction.options.getString('question');
    const r = responses[Math.floor(Math.random() * responses.length)];
    const colors = { pos: 0x57F287, neu: 0xFEE75C, neg: 0xED4245 };
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎱 Magic 8Ball').addFields({ name: '❓ Question', value: question }, { name: '🎱 Answer', value: r.text }).setColor(colors[r.type]).setTimestamp()] });
  },
};
