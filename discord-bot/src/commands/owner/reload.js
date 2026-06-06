const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const path = require('path');
module.exports = {
  data: new SlashCommandBuilder().setName('reload').setDescription('[OWNER] Reload a command')
    .addStringOption(o => o.setName('command').setDescription('Command name').setRequired(true)),
  ownerOnly: true,
  async execute(client, interaction) {
    if (interaction.user.id !== process.env.OWNER_ID) return interaction.reply({ content: '❌ Owner only.', ephemeral: true });
    const name = interaction.options.getString('command').toLowerCase();
    const cmd = client.commands.get(name);
    if (!cmd) return interaction.reply({ content: `❌ Command \`${name}\` not found.`, ephemeral: true });
    try {
      const dirs = ['moderation', 'music', 'ai', 'tts', 'economy', 'leveling', 'fun', 'games', 'info', 'social', 'search', 'reminders', 'tags', 'starboard', 'invites', 'giveaway', 'polls', 'suggestions', 'welcome', 'logging', 'tickets', 'reaction-roles', 'premium', 'whitelist', 'bypass', 'owner', 'utility', 'admin', 'general', 'automod', 'antinuke', 'birthday', 'config'];
      let found = false;
      for (const dir of dirs) {
        const fPath = path.join(__dirname, '..', dir, `${name}.js`);
        try {
          delete require.cache[require.resolve(fPath)];
          const newCmd = require(fPath);
          client.commands.set(name, newCmd);
          found = true;
          break;
        } catch {}
      }
      if (!found) throw new Error('File not found in any command directory');
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Command Reloaded').setColor(0x57F287).setDescription(`Command \`/${name}\` has been reloaded.`).setTimestamp()], ephemeral: true });
    } catch (err) {
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('❌ Reload Failed').setColor(0xED4245).setDescription(`\`${err.message}\``).setTimestamp()], ephemeral: true });
    }
  },
};
