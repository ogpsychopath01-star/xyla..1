const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('urban').setDescription('Look up a word on Urban Dictionary')
    .addStringOption(o => o.setName('word').setDescription('Word to look up').setRequired(true)),
  cooldown: 3,
  async execute(client, interaction) {
    const word = interaction.options.getString('word');
    await interaction.deferReply();
    try {
      const res = await fetch(`https://api.urbandictionary.com/v0/define?term=${encodeURIComponent(word)}`);
      const data = await res.json();
      const entry = data.list?.[0];
      if (!entry) return interaction.editReply({ content: `❌ No definition found for **${word}**` });
      const clean = s => s.replace(/\[|\]/g, '').slice(0, 1000);
      const e = new EmbedBuilder().setTitle(`📖 ${entry.word}`).setURL(entry.permalink)
        .setDescription(clean(entry.definition))
        .addFields({ name: '📝 Example', value: clean(entry.example) || 'No example' })
        .setFooter({ text: `👍 ${entry.thumbs_up} | 👎 ${entry.thumbs_down}` }).setColor(0xFF6B6B).setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch { await interaction.editReply({ content: '❌ Failed to search Urban Dictionary.' }); }
  },
};
