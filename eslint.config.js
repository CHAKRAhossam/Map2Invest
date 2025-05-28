import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      },
      globals: {
        // React Native and Node.js globals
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
        // React globals
        React: 'readonly',
        JSX: 'readonly',
        // Additional common globals
        fetch: 'readonly',
        navigator: 'readonly',
        window: 'readonly',
        document: 'readonly'
      }
    },
    rules: {
      // Basic rules
      'no-unused-vars': ['warn', { 
        'argsIgnorePattern': '^_',
        'varsIgnorePattern': '^_'
      }],
      'no-console': 'off', // Often needed in React Native for debugging
      'semi': ['error', 'always'],
      'quotes': ['error', 'single'],
      'comma-dangle': ['error', 'always-multiline'],
      
      // React Native specific
      'no-undef': 'error',
      'no-mixed-spaces-and-tabs': 'error',
      'indent': ['error', 2],
      'eol-last': 'error',
      'no-trailing-spaces': 'error'
    }
  },
  {
    // Ignore common directories and files
    ignores: [
      'node_modules/**',
      'android/**',
      'ios/**',
      '**/*.bundle.js',
      '**/android-assets/**',
      '**/ios-assets/**',
      'metro.config.js',
      'babel.config.js',
      '**/*.test.js',
      '**/*.spec.js'
    ]
  }
];