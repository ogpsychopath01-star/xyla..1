const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
function hexToRgb(hex) { const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16); return { r, g, b }; }
function rgbToHsl(r, g, b) { r /= 255; g /= 255; b /= 255; const max = Math.max(r, g, b), min = Math.min(r, g, b); let h, s, l = (max + min) / 2; if (max === min) { h = s = 0; } else { const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min); h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }; }
module.exports = {
  data: new SlashCommandBuilder().setName('color').setDescription('Get info about a color')
    .addStringOption(o => o.setName('color').setDescription('Hex (#RRGGBB), RGB (r,g,b), or color name').setRequired(true)),
  async execute(client, interaction) {
    let hex = interaction.options.getString('color').trim();
    const named = { red: '#FF0000', blue: '#0000FF', green: '#008000', yellow: '#FFFF00', orange: '#FFA500', purple: '#800080', pink: '#FFC0CB', white: '#FFFFFF', black: '#000000', cyan: '#00FFFF', magenta: '#FF00FF', lime: '#00FF00' };
    if (named[hex.toLowerCase()]) hex = named[hex.toLowerCase()];
    if (/^\d+,\s*\d+,\s*\d+$/.test(hex)) { const [r, g, b] = hex.split(',').map(n => parseInt(n.trim())); hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`; }
    if (!hex.startsWith('#')) hex = `#${hex}`;
    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return interaction.reply({ content: '❌ Invalid color! Use hex (#RRGGBB), RGB (r,g,b), or a color name.', ephemeral: true });
    const { r, g, b } = hexToRgb(hex);
    const { h, s, l } = rgbToHsl(r, g, b);
    const decimal = parseInt(hex.slice(1), 16);
    await interaction.reply({ embeds: [new EmbedBuilder().setTitle('🎨 Color Info').setDescription(`**Color: ${hex}**`).setColor(decimal).addFields({ name: '🎨 Hex', value: hex.toUpperCase(), inline: true }, { name: '🖌️ RGB', value: `rgb(${r}, ${g}, ${b})`, inline: true }, { name: '💡 HSL', value: `hsl(${h}°, ${s}%, ${l}%)`, inline: true }, { name: '🔢 Decimal', value: `${decimal}`, inline: true }).setThumbnail(`https://via.placeholder.com/100/${hex.slice(1)}/000000?text=+`).setTimestamp()] });
  },
};
