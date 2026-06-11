require('dotenv').config();
const appJson = require('./app.json');
const expo = { ...appJson.expo };

expo.plugins = [
  ...(expo.plugins ?? []),
  '@react-native-community/datetimepicker',
  [
    'expo-notifications',
    {
      icon: './assets/icon.png',
      color: '#1E4D3A',
      defaultChannel: 'mental-wellness',
    },
  ],
];

// EAS Build: link this app to your Expo project
expo.extra = {
  ...expo.extra,
  eas: { projectId: '4ebf02fa-7850-4a80-a212-f1edd79e4b51' },
  xaiApiKey: process.env.EXPO_PUBLIC_XAI_API_KEY,
  openaiApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
};

// App icon & splash
expo.icon = './assets/icon.png';

expo.splash = {
  image: './assets/icon.png',
  backgroundColor: '#1E4D3A',
  resizeMode: 'contain',
};

if (expo.android) {
  expo.android = {
    ...expo.android,
    softwareKeyboardLayoutMode: 'resize',
    adaptiveIcon: {
      foregroundImage: './assets/icon.png',
      backgroundColor: '#1E4D3A',
    },
  };
}

module.exports = expo;
