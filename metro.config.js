const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

// Configure path aliases
config.resolver.extraNodeModules = {
  '@': path.resolve(projectRoot, './'),
  '@react-native-community/netinfo': path.resolve(
    projectRoot,
    'node_modules/@react-native-community/netinfo'
  ),
};

module.exports = config;
