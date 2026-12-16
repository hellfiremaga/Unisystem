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
  function ignorable(child) {
    return (child.type === 'text' && !child.value.trim()) ||
      (['mdxFlowExpression','mdxTextExpression'].includes(child.type) &&
       /^\s*(?:\/\*[\s\S]*?\*\/\s*)+$/.test(child.value || '') &&
       child.data?.estree?.body?.length === 0);
  }
  function visit(row) {
    if (ignorable(row)) return;
    if (row.type === 'paragraph') {
      for (const child of row.children || []) visit(child);
      return;
    }
    if (!['mdxJsxFlowElement','mdxJsxTextElement'].includes(row.type) ||
        !Object.hasOwn(rowProps, row.name) ||
        (row.children || []).some(child => !ignorable(child))) {
      const location = row.position?.start;
      throw new Error('FichePerso : enfant non autorisé (' + (row.name || row.type) + ')' +
        (location ? ', ligne ' + location.line + ', colonne ' + location.column : '') + '.');
    }
    rows.push({ name: row.name, props: attributes(row, rowProps[row.name]) });
  }
  for (const child of node.children || []) visit(child);
  return { type: 'campaignFiche', props: attributes(node, ficheProps), rows };
}

export const formattingTags = new Set(['span','div','p','strong','em','b','i','u','s','del','small','mark','sup','sub','br','hr','blockquote','ul','ol','li','table','thead','tbody','tr','th','td','h1','h2','h3','h4','h5','h6','pre','code']);
export function safeClassName(value) {
  const tokens = Array.isArray(value) ? value : typeof value === 'string' ? value.split(/\s+/) : [];
  return tokens.filter(t => typeof t === 'string' && /^[a-zA-Z0-9_-]+$/.test(t)).join(' ');
}
export function mdxHandler(state, node) {
  if (node.name === 'FichePerso') return ficheHandler(state, node);
  if (!formattingTags.has(node.name)) throw new Error('Composant MDX non pris en charge : ' + node.name);
  const properties = {};
  for (const attr of node.attributes || []) {
    if (attr.type !== 'mdxJsxAttribute') throw new Error('Attribut dynamique non autorisé : ' + node.name);
    if (attr.name === 'className' || attr.name === 'class') {
      const value = literal(attr);
      if (typeof value !== 'string') throw new Error('Classe CSS invalide.');
      properties.className = safeClassName(value).split(' ').filter(Boolean);
    } else if (['title','id'].includes(attr.name)) {
      const value = literal(attr);
      if (typeof value !== 'string') throw new Error('Attribut texte invalide.');
      properties[attr.name] = value;
    } else {
      throw new Error('Attribut HTML non pris en charge : ' + attr.name);
    }
  }
  return { type: 'element', tagName: node.name, properties, children: state.all(node) };
}
