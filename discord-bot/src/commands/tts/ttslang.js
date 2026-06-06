const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ttslang').setDescription('View available TTS language codes'),
  async execute(client, interaction) {
    const langs = [
      'af (Afrikaans)', 'ar (Arabic)', 'bg (Bulgarian)', 'bn (Bengali)', 'cs (Czech)',
      'cy (Welsh)', 'da (Danish)', 'de (German)', 'el (Greek)', 'en (English)',
      'en-gb (English UK)', 'es (Spanish)', 'et (Estonian)', 'fi (Finnish)', 'fr (French)',
      'gu (Gujarati)', 'hi (Hindi)', 'hr (Croatian)', 'hu (Hungarian)', 'id (Indonesian)',
      'is (Icelandic)', 'it (Italian)', 'ja (Japanese)', 'jw (Javanese)', 'km (Khmer)',
      'kn (Kannada)', 'ko (Korean)', 'la (Latin)', 'lv (Latvian)', 'mk (Macedonian)',
      'ml (Malayalam)', 'mr (Marathi)', 'my (Myanmar)', 'ne (Nepali)', 'nl (Dutch)',
      'no (Norwegian)', 'pl (Polish)', 'pt (Portuguese)', 'ro (Romanian)', 'ru (Russian)',
      'si (Sinhala)', 'sk (Slovak)', 'sq (Albanian)', 'sr (Serbian)', 'su (Sundanese)',
      'sv (Swedish)', 'sw (Swahili)', 'ta (Tamil)', 'te (Telugu)', 'th (Thai)',
      'tl (Filipino)', 'tr (Turkish)', 'uk (Ukrainian)', 'ur (Urdu)', 'vi (Vietnamese)',
      'zh (Chinese)', 'zh-tw (Chinese TW)',
    ];
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🔊 TTS Language Codes').setDescription(`Use these codes with \`/tts lang:<code>\`:\n\n\`\`\`${langs.join('\n')}\`\`\``).setColor(0x5865F2).setTimestamp()], ephemeral: true });
  },
};
