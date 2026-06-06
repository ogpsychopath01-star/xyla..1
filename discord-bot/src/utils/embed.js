const { EmbedBuilder } = require('discord.js');

const COLOR = {
  primary: 0x5865F2,
  success: 0x57F287,
  error: 0xED4245,
  warn: 0xFEE75C,
  info: 0x00B0F4,
  music: 0xFF6B6B,
  premium: 0xFFD700,
};

function base(color) {
  return new EmbedBuilder().setColor(color).setTimestamp();
}

module.exports = {
  COLOR,
  success: (title, desc, footer) => base(COLOR.success).setTitle(`✅ ${title}`).setDescription(desc).setFooter(footer ? { text: footer } : null),
  error: (title, desc) => base(COLOR.error).setTitle(`❌ ${title}`).setDescription(desc),
  warn: (title, desc) => base(COLOR.warn).setTitle(`⚠️ ${title}`).setDescription(desc),
  info: (title, desc) => base(COLOR.info).setTitle(`ℹ️ ${title}`).setDescription(desc),
  primary: (title, desc) => base(COLOR.primary).setTitle(title).setDescription(desc),
  music: (title, desc) => base(COLOR.music).setTitle(`🎵 ${title}`).setDescription(desc),
  premium: (title, desc) => base(COLOR.premium).setTitle(`⭐ ${title}`).setDescription(desc),
  loading: (desc) => base(COLOR.info).setDescription(`<a:loading:1234567890> ${desc}`),
  raw: () => base(COLOR.primary),
};
