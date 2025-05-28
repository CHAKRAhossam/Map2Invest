import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        // React Native globals
        __DEV__: 'readonly',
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
      }
    },
    rules: {
      // Customize rules as needed for your React Native project
      'no-unused-vars': 'warn',
      'no-console': 'off', // Often needed in React Native for debugging
      'semi': ['error', 'always'],
      'quotes': ['error', 'single'],
    }
  },
  {
    // Ignore common directories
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