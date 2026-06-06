const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOrCreateEco } = require('../../utils/economy');
const { msToTime } = require('../../utils/format');
const crimes = [
  { name: 'pickpocket', win: 'You pickpocketed a tourist', lose: 'The tourist caught you and called the cops', min: 100, max: 500 },
  { name: 'hack', win: 'You hacked into a corporate database', lose: 'Your IP was traced and you were fined', min: 500, max: 2000 },
  { name: 'forge', win: 'You forged some documents and sold them', lose: 'The documents were detected as fake', min: 300, max: 1500 },
  { name: 'scam', win: 'You ran a successful online scam', lose: 'You got reported and lost your funds', min: 200, max: 1000 },
  { name: 'smuggle', win: 'You successfully smuggled contraband', lose: 'Border control caught you!', min: 1000, max: 5000 },
];
module.exports = {
  data: new SlashCommandBuilder().setName('crime').setDescription('Commit a crime for coins (risky!)'),
  cooldown: 3,
  async execute(client, interaction) {
    const eco = getOrCreateEco(client, interaction.user.id, interaction.guild?.id);
    const now = Date.now(); const cd = 3600000;
    if (eco.crime_last && now - eco.crime_last < cd) {
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('⏰ Laying Low').setColor(0xED4245).setDescription(`Wait **${msToTime(cd - (now - eco.crime_last))}** before committing another crime.`).setTimestamp()] });
    }
    const crime = crimes[Math.floor(Math.random() * crimes.length)];
    const success = Math.random() < 0.55;
    client.db.prepare('UPDATE economy SET crime_last = ? WHERE user_id = ? AND guild_id = ?').run(now, interaction.user.id, interaction.guild?.id || 'global');
    if (success) {
      const earned = Math.floor(Math.random() * (crime.max - crime.min + 1)) + crime.min;
      client.db.prepare('UPDATE economy SET wallet = wallet + ? WHERE user_id = ? AND guild_id = ?').run(earned, interaction.user.id, interaction.guild?.id || 'global');
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`💸 Crime Paid Off!`).setColor(0x57F287).setDescription(`${crime.win} and earned **${earned.toLocaleString()}** coins!`).setTimestamp()] });
    } else {
      const fine = Math.floor(Math.random() * (crime.max - crime.min + 1)) + crime.min;
      client.db.prepare('UPDATE economy SET wallet = wallet - ? WHERE user_id = ? AND guild_id = ?').run(Math.min(fine, eco.wallet), interaction.user.id, interaction.guild?.id || 'global');
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`🚔 Busted!`).setColor(0xED4245).setDescription(`${crime.lose}! Fined **${fine.toLocaleString()}** coins.`).setTimestamp()] });
    }
  },
};
