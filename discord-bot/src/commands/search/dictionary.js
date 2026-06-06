const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('dictionary').setDescription('Look up a word definition')
    .addStringOption(o => o.setName('word').setDescription('Word to look up').setRequired(true)),
  cooldown: 3,
  async execute(client, interaction) {
    const word = interaction.options.getString('word');
    await interaction.deferReply();
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      if (!res.ok) return interaction.editReply({ content: `❌ No definition found for **${word}**` });
      const data = await res.json();
      const entry = data[0];
      const meanings = entry.meanings?.slice(0, 3).map(m => {
        const def = m.definitions[0];
        return `**${m.partOfSpeech}**\n${def.definition}${def.example ? `\n*"${def.example}"*` : ''}`;
      }).join('\n\n');
      const phonetic = entry.phonetic || entry.phonetics?.find(p => p.text)?.text || '';
      const e = new EmbedBuilder().setTitle(`📖 ${entry.word} ${phonetic}`).setDescription(meanings?.slice(0, 2000) || 'No definitions found').setColor(0x5865F2);
      const synonyms = entry.meanings?.[0]?.definitions?.[0]?.synonyms?.slice(0, 5);
      if (synonyms?.length) e.addFields({ name: '🔄 Synonyms', value: synonyms.join(', ') });
      e.setTimestamp();
      await interaction.editReply({ embeds: [e] });
    } catch (err) { await interaction.editReply({ content: `❌ ${err.message}` }); }
  },
};
