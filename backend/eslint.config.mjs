import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-namespace': 'off',
      'no-restricted-properties': [
        'error',
        { object: 'process', property: 'env', message: 'Use env from src/config/env.ts' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'MemberExpression[property.name=/^\\$(queryRawUnsafe|executeRawUnsafe)$/]',
          message: 'Unsafe raw SQL is banned. Use tagged prisma.$queryRaw`...`',
        },
      ],
    },
  },
  {
    files: ['src/config/env.ts', 'prisma/seed.ts'],
    rules: { 'no-restricted-properties': 'off' },
  },
  {
    // Tests set up and check the environment itself (dummy values only)
    files: ['test/**/*.ts', 'vitest.config.mts'],
    rules: { 'no-restricted-properties': 'off' },
  },
  {
    // Developer scripts (verify): plain Node, outside the app
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly', setTimeout: 'readonly' } },
    rules: { 'no-restricted-properties': 'off' },
  },
);
