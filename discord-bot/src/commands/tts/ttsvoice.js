const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const langs = [
  { name: '🇺🇸 English (US)', value: 'en' }, { name: '🇬🇧 English (UK)', value: 'en-gb' },
  { name: '🇪🇸 Spanish', value: 'es' }, { name: '🇫🇷 French', value: 'fr' },
  { name: '🇩🇪 German', value: 'de' }, { name: '🇯🇵 Japanese', value: 'ja' },
  { name: '🇰🇷 Korean', value: 'ko' }, { name: '🇨🇳 Chinese', value: 'zh' },
  { name: '🇵🇹 Portuguese', value: 'pt' }, { name: '🇮🇹 Italian', value: 'it' },
  { name: '🇷🇺 Russian', value: 'ru' }, { name: '🇦🇷 Arabic', value: 'ar' },
];
module.exports = {
  data: new SlashCommandBuilder().setName('ttsvoice').setDescription('Set your default TTS language')
    .addStringOption(o => o.setName('language').setDescription('Language').setRequired(true).addChoices(...langs)),
  async execute(client, interaction) {
    const lang = interaction.options.getString('language');
    client.db.prepare('INSERT INTO user_config (user_id, tts_lang) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET tts_lang = ?').run(interaction.user.id, lang, lang);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ TTS Language Set').setColor(0x5865F2).setDescription(`Your default TTS language is now **${langs.find(l => l.value === lang)?.name || lang}**`).setTimestamp()], ephemeral: true });
  },
};
