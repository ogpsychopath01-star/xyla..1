const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('joke').setDescription('Get a random joke')
    .addStringOption(o => o.setName('category').setDescription('Category').addChoices(
      { name: 'Any', value: 'Any' }, { name: 'Programming', value: 'Programming' },
      { name: 'Misc', value: 'Misc' }, { name: 'Dark', value: 'Dark' }, { name: 'Pun', value: 'Pun' }
    )),
  cooldown: 3,
  async execute(client, interaction) {
    const cat = interaction.options.getString('category') || 'Any';
    await interaction.deferReply();
    try {
      const res = await fetch(`https://v2.jokeapi.dev/joke/${cat}?safe-mode`);
      const data = await res.json();
      const text = data.type === 'twopart' ? `**Setup:** ${data.setup}\n\n**Punchline:** ||${data.delivery}||` : data.joke;
      await interaction.editReply({ embeds: [new EmbedBuilder().setTitle('😂 Joke').setDescription(text).setColor(0xFEE75C).setFooter({ text: `Category: ${data.category}` }).setTimestamp()] });
    } catch { await interaction.editReply({ content: '❌ Could not fetch a joke.' }); }
  },
};
