// eslint.config.mjs
import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        // React Native globals
        __DEV__: 'readonly',
        // Node.js globals for build scripts
        process: 'readonly',
        global: 'readonly',
        // Browser globals if needed
        window: 'readonly',
        document: 'readonly',
      },
    },
    rules: {
      // Add any custom rules here
      'no-unused-vars': 'warn',
      'no-console': 'warn',
    },
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
  {
    ignores: [
      'node_modules/',
      'dist/',
      'build/',
      '.expo/',
      'android/',
      'ios/',
      '*.bundle.js',
      '*-assets/',
    ],
  },
];