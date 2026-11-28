/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  // código-fonte importa './x.js'; o Jest (CJS) precisa resolver para './x'
  moduleNameMapper: { '^(\.{1,2}/.*)\.js$': '$1' },
  transform: {
    '^.+\.ts$': ['ts-jest', { tsconfig: { module: 'commonjs', esModuleInterop: true, experimentalDecorators: true, emitDecoratorMetadata: true, strictNullChecks: true, target: 'es2019' }, diagnostics: false }]
  }
}
