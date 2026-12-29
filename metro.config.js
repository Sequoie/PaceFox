const fs = require('node:fs');
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
const modules = path.join(__dirname, 'node_modules');
const resolved = fs.realpathSync(modules);
if (resolved !== modules) {
  config.watchFolders = [...new Set([...(config.watchFolders || []), resolved])];
}
const existing = config.resolver.blockList || [];
config.resolver.blockList = [].concat(existing, /[/\\]\.preview-deps\.[^/\\]+[/\\]/);
module.exports = config;
