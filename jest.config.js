/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/__tests__'],
  testMatch: ['**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  maxWorkers: 1,
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
        esModuleInterop: true,
        allowJs: true,
        strict: false,
        skipLibCheck: true,
        moduleResolution: 'node',
      },
      isolatedModules: true,
    }],
  },
  transformIgnorePatterns: [
    'node_modules/',
    'src/data/',
  ],
  setupFiles: ['<rootDir>/src/__tests__/setup.ts'],
};
