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

        // Node.js globals for build scripts and React Native environment
        process: 'readonly',
        global: 'readonly',
        console: 'readonly',  // Add this to fix console errors

        // Buffer is often used in React Native
        Buffer: 'readonly',

        // Common React Native/Metro globals
        __dirname: 'readonly',
        __filename: 'readonly',
        module: 'readonly',
        require: 'readonly',
        exports: 'readonly',

        // Browser globals if your app uses WebView or similar
        window: 'readonly',
        document: 'readonly',

        // React Native specific globals
        fetch: 'readonly',
        FormData: 'readonly',
        navigator: 'readonly',
        XMLHttpRequest: 'readonly',

        setTimeout: 'readonly',
        clearTimeout: 'readonly',
      },
    },
    rules: {
      // Relax console warnings for React Native development
      'no-console': 'warn',
      'no-unused-vars': 'warn',

      // React Native specific rule adjustments
      'no-undef': 'error',
      'no-useless-catch': 'warn', // Change from error to warning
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
    // Ignore build outputs and dependencies
    ignores: [
      'node_modules/',
      'dist/',
      'build/',
      '.expo/',
      'android/',
      'ios/',
      '*.bundle.js',
      '*-assets/',
      'coverage/',
      '.git/',
      'metro.config.js', // Metro bundler config
      'babel.config.js', // Babel config
    ],
  },
];