// Declarative FichePerso only: never evaluate MDX expressions or imports.
export const ficheProps = ['nom','association','concept','type','esprit','niveauCanalisation','pointsTotal','pointsDepenses','pointsRestants','force','dexterite','constitution','intelligence','perception','volonte','pointsDeVie','pointsEndurance','vitesse','reserveEssence','reserveCorruption'];
export const rowProps = { Qualite: ['nom','point'], Defaut: ['nom','point'], Competence: ['nom','niveau'], Pouvoir: ['nom','niveau'] };

export function safeProps(values, allowed) {
  const result = {};
  for (const key of allowed) {
    if (!Object.hasOwn(values || {}, key)) continue;
    const value = values[key];
    if (key === 'esprit') { if (typeof value === 'boolean') result[key] = value; }
    else if (['nom','association','concept','type'].includes(key)) {
      if (typeof value === 'string') result[key] = value;
    } else if (typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value))) result[key] = value;
  }
  return result;
}

function literal(attribute) {
  if (attribute.value === null) return true;
  if (typeof attribute.value === 'string') return attribute.value;
  const body = attribute.value?.data?.estree?.body;
  const expr = body?.length === 1 && body[0].type === 'ExpressionStatement' ? body[0].expression : null;
  if (expr?.type === 'Literal' && ['string','number','boolean'].includes(typeof expr.value)) return expr.value;
  if (expr?.type === 'UnaryExpression' && ['-','+'].includes(expr.operator) &&
      expr.argument.type === 'Literal' && typeof expr.argument.value === 'number')
    return expr.operator === '-' ? -expr.argument.value : +expr.argument.value;
  throw new Error('FichePerso : seules les valeurs littérales sont autorisées.');
}

function attributes(node, allowed) {
  const props = {};
  for (const attribute of node.attributes || []) {
    if (attribute.type !== 'mdxJsxAttribute' || !allowed.includes(attribute.name))
      throw new Error('FichePerso : attribut non autorisé : ' + (attribute.name || 'expression'));
    if (Object.hasOwn(props, attribute.name)) throw new Error('FichePerso : attribut en double.');
    props[attribute.name] = literal(attribute);
  }
  const clean = safeProps(props, allowed);
  if (Object.keys(clean).length !== Object.keys(props).length) throw new Error('FichePerso : type de valeur invalide.');
  return clean;
}

export function ficheHandler(_state, node) {
  if (node.name !== 'FichePerso') throw new Error('Composant MDX non pris en charge : ' + node.name);
  const rows = [];
  for (const child of node.children || []) {
    if (child.type === 'text' && !child.value.trim()) continue;
    if (child.type === 'paragraph' && child.children.every(c => c.type === 'text' && !c.value.trim())) continue;
    const children = child.type === 'paragraph' ? child.children : [child];
    for (const row of children) {
      if (row.type === 'text' && !row.value.trim()) continue;
      if (!['mdxJsxFlowElement','mdxJsxTextElement'].includes(row.type) || !Object.hasOwn(rowProps, row.name) || row.children?.length)
        throw new Error('FichePerso : enfant non autorisé.');
      rows.push({ name: row.name, props: attributes(row, rowProps[row.name]) });
    }
  }
  return { type: 'campaignFiche', props: attributes(node, ficheProps), rows };
}
