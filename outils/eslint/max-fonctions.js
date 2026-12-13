// Règle maison : au plus N fonctions par fichier, et N méthodes par classe. ESLint n'en a pas d'équivalent.

const estFonction = (noeud) =>
  ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(noeud?.type);

/** Les fonctions nommées du premier niveau, exportées ou non. Les rappels imbriqués ne comptent pas. */
function fonctionsDuFichier(corps) {
  const declarations = corps.map((noeud) => noeud.declaration ?? noeud);
  const directes = declarations.filter((noeud) => noeud.type === 'FunctionDeclaration');
  const affectees = declarations
    .filter((noeud) => noeud.type === 'VariableDeclaration')
    .flatMap((noeud) => noeud.declarations)
    .filter(({ init }) => estFonction(init));
  return [...directes, ...affectees];
}

export default {
  meta: {
    type: 'suggestion',
    schema: [{ type: 'object', properties: { fichier: { type: 'integer' }, classe: { type: 'integer' } } }],
    messages: {
      fichier: '{{nombre}} fonctions dans ce fichier, {{max}} au plus : à répartir.',
      classe: '{{nombre}} méthodes dans cette classe, {{max}} au plus : à répartir.',
    },
  },
  create(contexte) {
    const { fichier = 5, classe = 8 } = contexte.options[0] ?? {};
    const verifier = (node, messageId, nombre, max) => {
      if (nombre > max) contexte.report({ node, messageId, data: { nombre, max } });
    };
    return {
      Program: (node) => verifier(node, 'fichier', fonctionsDuFichier(node.body).length, fichier),
      ClassBody: (node) =>
        verifier(node, 'classe', node.body.filter(({ type }) => type === 'MethodDefinition').length, classe),
    };
  },
};
