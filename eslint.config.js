// eslint.config.js
import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        // Node.js globals
        console: 'readonly',
        global: 'readonly',
        require: 'readonly',
        module: 'readonly',
        exports: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',

        // React Native globals
        __DEV__: 'readonly',
        fetch: 'readonly',
        navigator: 'readonly',

        // React globals
        React: 'readonly',
        JSX: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off', // Allow console in React Native
      'semi': ['error', 'always'],
      'quotes': ['error', 'single']
    }
  },
  {
    ignores: [
      'node_modules/**',
      'android/**',
      'ios/**',
      '**/*.bundle.js',
      '**/android-assets/**',
      '**/ios-assets/**'
    ]
  }
];