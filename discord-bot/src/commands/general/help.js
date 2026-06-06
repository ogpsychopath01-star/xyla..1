const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');

const categories = {
  'moderation': { emoji: '🛡️', desc: 'ban, kick, mute, timeout, warn, purge, lock, slowmode and more' },
  'music': { emoji: '🎵', desc: 'play, skip, queue, volume, loop, shuffle, filter, playlist and more' },
  'ai': { emoji: '🤖', desc: 'ask, imagine, summarize, translate, poem, story, debate and more' },
  'economy': { emoji: '💰', desc: 'balance, daily, work, shop, slots, blackjack, rob and more' },
  'fun': { emoji: '🎉', desc: 'meme, joke, 8ball, ship, roast, truth, dare, trivia and more' },
  'leveling': { emoji: '⬆️', desc: 'rank, leaderboard, xp management, level roles and more' },
  'games': { emoji: '🎮', desc: 'tictactoe, rps, hangman, guess, quiz, mathgame and more' },
  'automod': { emoji: '🤖', desc: 'anti-link, anti-spam, anti-caps, word filter and more' },
  'antinuke': { emoji: '🔰', desc: 'anti-ban, anti-channel delete, anti-role delete and more' },
  'welcome': { emoji: '👋', desc: 'welcome/leave messages, auto-roles and more' },
  'tickets': { emoji: '🎫', desc: 'ticket panel, open/close/transcript and more' },
  'giveaway': { emoji: '🎁', desc: 'start, end, reroll, list giveaways and more' },
  'polls': { emoji: '📊', desc: 'create polls, quick polls, end and results' },
  'suggestions': { emoji: '💡', desc: 'suggest, approve, deny, manage suggestions' },
  'tts': { emoji: '🔊', desc: 'text-to-speech in voice channels' },
  'social': { emoji: '👤', desc: 'profile, avatar, banner, bio and more' },
  'info': { emoji: 'ℹ️', desc: 'serverinfo, userinfo, roleinfo, botinfo, ping and more' },
  'search': { emoji: '🔍', desc: 'google, youtube, github, wikipedia, anime and more' },
  'reminders': { emoji: '⏰', desc: 'set, list, and delete reminders' },
  'tags': { emoji: '🏷️', desc: 'create, edit, delete, share tags' },
  'starboard': { emoji: '⭐', desc: 'configure starboard channel and threshold' },
  'reaction-roles': { emoji: '🎭', desc: 'setup reaction role panels' },
  'invites': { emoji: '📨', desc: 'track invites, leaderboard, manage bonuses' },
  'logging': { emoji: '📋', desc: 'log channel, event configuration' },
  'birthday': { emoji: '🎂', desc: 'set birthdays, birthday announcements' },
  'applications': { emoji: '📝', desc: 'create/manage server applications' },
  'customcmds': { emoji: '⚙️', desc: 'create custom trigger-response commands' },
  'utility': { emoji: '🛠️', desc: 'calc, base64, qrcode, color, uuid, timestamp and more' },
  'premium': { emoji: '⭐', desc: 'premium features, status, give/remove' },
  'whitelist': { emoji: '✅', desc: 'antinuke whitelist management' },
  'bypass': { emoji: '🔓', desc: 'bypass automod/moderation restrictions' },
  'owner': { emoji: '👑', desc: 'bot owner-only commands' },
};

module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('Get help on commands')
    .addStringOption(o => o.setName('category').setDescription('Category to get help for')),
  cooldown: 5,
  async execute(client, interaction) {
    const category = interaction.options.getString('category')?.toLowerCase();
    if (category && categories[category]) {
      const cmds = [...client.commands.values()].filter(c => {
        const fp = require.resolve(`./${c.data.name}`);
        return fp.includes(`/${category}/`);
      });
      const e = new EmbedBuilder().setTitle(`${categories[category].emoji} ${category.charAt(0).toUpperCase() + category.slice(1)} Commands`)
        .setDescription(cmds.length ? cmds.map(c => `\`/${c.data.name}\` — ${c.data.description}`).join('\n') : 'No commands loaded for this category.')
        .setColor(0x5865F2).setFooter({ text: `Xyla Bot | ${client.commands.size} total commands` });
      return interaction.reply({ embeds: [e] });
    }

    const e = new EmbedBuilder()
      .setTitle('🤖 Xyla Bot Help')
      .setDescription(`Use the menu below to explore **${Object.keys(categories).length} categories** with **600+ commands**!\n\nOr use \`/help [category]\` directly.`)
      .setColor(0x5865F2)
      .addFields(Object.entries(categories).map(([name, { emoji, desc }]) => ({ name: `${emoji} ${name}`, value: desc, inline: true })))
      .setFooter({ text: `Xyla Bot | ${client.commands.size} commands loaded | Prefix: /` })
      .setThumbnail(client.user.displayAvatarURL()).setTimestamp();
    await interaction.reply({ embeds: [e] });
  },
};
