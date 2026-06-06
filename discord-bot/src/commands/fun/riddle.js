const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const riddles = [
  { q: "I have cities, but no houses live there. I have mountains, but no trees grow. I have water, but no fish swim. I have roads, but no cars drive. What am I?", a: "A map" },
  { q: "The more you take, the more you leave behind. What am I?", a: "Footsteps" },
  { q: "I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?", a: "An echo" },
  { q: "What has hands but can't clap?", a: "A clock" },
  { q: "I have keys but no locks. I have space but no room. You can enter but can't go inside. What am I?", a: "A keyboard" },
  { q: "What gets wetter the more it dries?", a: "A towel" },
  { q: "What has one eye but can't see?", a: "A needle" },
  { q: "I can fly without wings. I can be caught but not thrown. What am I?", a: "A cold" },
  { q: "What comes once in a minute, twice in a moment, but never in a thousand years?", a: "The letter M" },
  { q: "What can you break, even if you never pick it up or touch it?", a: "A promise" },
];
module.exports = {
  data: new SlashCommandBuilder().setName('riddle').setDescription('Get a riddle to solve'),
  cooldown: 5,
  async execute(client, interaction) {
    const r = riddles[Math.floor(Math.random() * riddles.length)];
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('riddle_reveal').setLabel('Reveal Answer 🔍').setStyle(ButtonStyle.Secondary));
    const e = new EmbedBuilder().setTitle('🧩 Riddle').setDescription(`**${r.q}**`).setColor(0x5865F2).setFooter({ text: 'Click "Reveal Answer" when ready!' }).setTimestamp();
    const msg = await interaction.reply({ embeds: [e], components: [row], fetchReply: true });
    const coll = msg.createMessageComponentCollector({ filter: i => i.customId === 'riddle_reveal', time: 120_000, max: 1 });
    coll.on('collect', async i => { await i.update({ embeds: [e.setColor(0x57F287).setFooter({ text: `Answer: ${r.a}` })], components: [] }); });
    coll.on('end', (_, reason) => { if (reason !== 'limit') msg.edit({ components: [] }).catch(() => {}); });
  },
};
