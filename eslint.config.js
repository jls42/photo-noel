import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import security from 'eslint-plugin-security';
import sonarjs from 'eslint-plugin-sonarjs';
import globals from 'globals';

import maxFonctions from './outils/eslint/max-fonctions.js';

// La norme du projet : du code qui tient à l'écran. Elle est vérifiée, pas seulement recommandée.
const norme = {
  'max-lines-per-function': ['error', { max: 25, skipBlankLines: true, skipComments: true }],
  'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
  'max-params': ['error', 4],
  'max-depth': ['error', 3],
  complexity: ['error', 8],
  'norme/max-fonctions': ['error', { fichier: 5, classe: 8 }],
};

const surete = {
  eqeqeq: ['error', 'smart'],
  'no-var': 'error',
  'prefer-const': 'error',
  'no-eval': 'error',
  'no-implied-eval': 'error',
  'no-new-func': 'error',
  'security/detect-eval-with-expression': 'error',
  'security/detect-unsafe-regex': 'error',
  'no-restricted-properties': [
    'error',
    { property: 'innerHTML', message: 'Passer par createElement et textContent.' },
  ],
};

export default [
  { ignores: ['public/vendor/**', 'dist/**', 'donnees/**', 'demonstration/**'] },
  js.configs.recommended,
  sonarjs.configs.recommended,
  {
    plugins: { security, norme: { rules: { 'max-fonctions': maxFonctions } } },
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      ...norme,
      ...surete,
      // Le programme ne parle qu'au réseau local : des adresses IP et du http, c'est son métier.
      'sonarjs/no-hardcoded-ip': 'off',
      'sonarjs/no-clear-text-protocols': 'off',
    },
  },
  { files: ['public/**/*.mjs'], languageOptions: { globals: globals.browser } },
  {
    files: ['*.{js,mjs}', 'lib/**', 'tests/**', 'guide/**', 'outils/**'],
    languageOptions: { globals: globals.node },
  },
  {
    // Un essai raconte une soirée du début à la fin dans un vrai navigateur : il est plus long, et il attend.
    files: [
      'tests/**',
      'guide/**',
      'outils/{demo,captures,corde,pancartes,en-webp,logo,films,langues}.mjs',
      'outils/{films,langues}/**',
    ],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      'norme/max-fonctions': ['error', { fichier: 10, classe: 12 }],
      'sonarjs/no-fixed-wait-in-tests': 'off',
      'sonarjs/no-os-command-from-path': 'off',
    },
  },
  prettier,
];
