module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: [
    '<rootDir>/backend/ai_brain/__tests__',
    '<rootDir>/backend/voice_pipeline/__tests__'
  ],
  testMatch: ['**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: [
    'backend/**/*.{ts,tsx}',
    '!backend/**/*.d.ts',
    '!backend/**/node_modules/**'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};