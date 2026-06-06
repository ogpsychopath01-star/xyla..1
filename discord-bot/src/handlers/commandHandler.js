const { readdirSync, statSync } = require('fs');
const path = require('path');
const logger = require('../utils/logger');

async function loadCommands(client) {
  const commandsPath = path.join(__dirname, '..', 'commands');
  let loaded = 0;

  function readDir(dir) {
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      if (statSync(fullPath).isDirectory()) {
        readDir(fullPath);
      } else if (item.endsWith('.js')) {
        try {
          const cmd = require(fullPath);
          if (cmd.data && cmd.execute) {
            client.commands.set(cmd.data.name, cmd);
            loaded++;
          }
        } catch (e) {
          logger.error(`Failed to load command ${fullPath}: ${e.message}`);
        }
      }
    }
  }

  readDir(commandsPath);
  logger.info(`Loaded ${loaded} commands`);
}

module.exports = { loadCommands };
