const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('config').setDescription('View and manage Xyla\'s configuration for this server')
    .addSubcommand(s => s.setName('view').setDescription('View current configuration'))
    .addSubcommand(s => s.setName('reset').setDescription('Reset all configuration to defaults'))
    .addSubcommand(s => s.setName('prefix').setDescription('Legacy — bot uses slash commands only'))
    .addSubcommand(s => s.setName('language').setDescription('Set server language').addStringOption(o => o.setName('lang').setDescription('Language').setRequired(true).addChoices({ name: 'English', value: 'en' }, { name: 'Spanish', value: 'es' }, { name: 'French', value: 'fr' }, { name: 'German', value: 'de' })))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  userPerms: ['ManageGuild'], guildOnly: true,
  async execute(client, interaction) {
    const sub = interaction.options.getSubcommand();
    const gid = interaction.guild.id;
    if (sub === 'view') {
      const welcome = client.db.prepare('SELECT * FROM welcome_config WHERE guild_id = ?').get(gid);
      const log = client.db.prepare('SELECT * FROM log_config WHERE guild_id = ?').get(gid);
      const levelCfg = client.db.prepare('SELECT * FROM level_config WHERE guild_id = ?').get(gid);
      const antinuke = client.db.prepare('SELECT * FROM antinuke WHERE guild_id = ?').get(gid);
      const automod_ = client.db.prepare('SELECT * FROM automod WHERE guild_id = ?').get(gid);
      const e = new EmbedBuilder().setTitle(`⚙️ ${interaction.guild.name} — Configuration`).setColor(0x5865F2)
        .addFields(
          { name: '👋 Welcome', value: welcome ? (welcome.enabled ? `✅ #${welcome.channel_id ? `<#${welcome.channel_id}>` : 'not set'}` : '❌ Disabled') : '❌ Not configured', inline: true },
          { name: '📋 Logging', value: log ? (log.enabled ? `✅ <#${log.channel_id}>` : '❌ Disabled') : '❌ Not configured', inline: true },
          { name: '⬆️ Leveling', value: levelCfg ? `✅ ${levelCfg.xp_rate || 1}x rate` : '✅ Default (1x)', inline: true },
          { name: '🔰 AntiNuke', value: antinuke?.enabled ? '✅ Active' : '❌ Inactive', inline: true },
          { name: '🤖 AutoMod', value: automod_?.enabled ? '✅ Active' : '❌ Inactive', inline: true },
          { name: '🏓 Prefix', value: 'Slash Commands Only (`/`)', inline: true },
        ).setThumbnail(interaction.guild.iconURL()).setTimestamp();
      return interaction.reply({ embeds: [e] });
    }
    if (sub === 'language') {
      const lang = interaction.options.getString('lang');
      client.db.prepare('INSERT INTO guild_config (guild_id, language) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET language = ?').run(gid, lang, lang);
      return interaction.reply({ embeds: [new EmbedBuilder().setTitle('✅ Language Set').setColor(0x57F287).setDescription(`Server language set to **${lang}**`).setTimestamp()] });
    }
    if (sub === 'reset') {
      return interaction.reply({ content: '⚠️ To reset configuration, use the individual commands for each feature (e.g. `/welcome disable`, `/log disable-all`).', ephemeral: true });
    }
    if (sub === 'prefix') {
      return interaction.reply({ content: '❗ Xyla uses **slash commands only**. Type `/` to see all commands.', ephemeral: true });
    }
  },
};
