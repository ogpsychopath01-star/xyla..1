require('dotenv').config();
const { REST, Routes } = require('discord.js');
const { readdirSync, statSync } = require('fs');
const path = require('path');

const commands = [];

function readDir(dir) {
  const items = readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    if (statSync(fullPath).isDirectory()) {
      readDir(fullPath);
    } else if (item.endsWith('.js')) {
      try {
        const cmd = require(fullPath);
        if (cmd.data) commands.push(cmd.data.toJSON());
      } catch (e) {
        console.error(`Skipping ${fullPath}: ${e.message}`);
      }
    }
  }
}

readDir(path.join(__dirname, 'commands'));

const rest = new REST().setToken(process.env.BOT_TOKEN);

(async () => {
  try {
    console.log(`Deploying ${commands.length} slash commands...`);
    const data = await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log(`✅ Successfully deployed ${data.length} slash commands globally!`);
  } catch (error) {
    console.error('❌ Deployment failed:', error);
  }
})();
