import React, { useEffect, useState } from 'react';
import Layout from '@theme/Layout';
import Admonition from '@theme/Admonition';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { decryptVault, validVaultId } from '../campaign/crypto.mjs';
import FichePerso, { Qualite, Defaut, Competence, Pouvoir } from '../components/FichePerso';
import { ficheProps, rowProps, safeProps as safeFicheProps, formattingTags, safeClassName } from '../campaign/fiche.mjs';
import styles from './Campagnes.module.css';

const allowedTags = new Set([
  'p','h1','h2','h3','h4','h5','h6','strong','em','del','blockquote','ul','ol','li',
  'pre','code','hr','br','table','thead','tbody','tr','th','td','sup','sub','div','span',
]);
const imageTypes = new Set(['image/png','image/jpeg','image/gif','image/webp']);

function privatePath(current, href) {
  try {
    const base = new URL('https://vault.invalid/' + current.split('/').map(encodeURIComponent).join('/'));
    const target = new URL(href, base);
    if (target.origin !== base.origin || href.startsWith('/')) return null;
    return decodeURIComponent(target.pathname.slice(1));
  } catch { return null; }
}

function MarkdownNode({ node, vault, doc, onSelect, baseUrl }) {
  if (!node || typeof node !== 'object') return null;
  if (node.type === 'campaignFiche') {
    const components = { Qualite, Defaut, Competence, Pouvoir };
    return <FichePerso {...safeFicheProps(node.props, ficheProps)}>
      {(Array.isArray(node.rows) ? node.rows : []).map((row, i) => {
        if (!row || !Object.hasOwn(components, row.name)) return null;
        const Component = components[row.name];
        return <Component key={i} {...safeFicheProps(row.props, rowProps[row.name])} />;
      })}
    </FichePerso>;
  }
  if (node.type === 'text') return node.value;
  const children = Array.isArray(node.children) ? node.children.map((child, i) =>
    <MarkdownNode key={i} node={child} vault={vault} doc={doc} onSelect={onSelect} baseUrl={baseUrl} />) : null;
  if (node.type === 'campaignAdmonition') {
    const kind = ['note','tip','info','warning','danger'].includes(node.kind) ? node.kind : 'note';
    const title = Array.isArray(node.title) && node.title.length ? node.title.map((child, i) =>
      <MarkdownNode key={i} node={child} vault={vault} doc={doc} onSelect={onSelect} baseUrl={baseUrl} />) : undefined;
    return <Admonition type={kind} title={title}>{children}</Admonition>;
  }
  if (node.type === 'root') return <>{children}</>;
  if (node.type !== 'element') return null; // No raw HTML.
  const tag = node.tagName;
  const props = node.properties || {};
  if (tag === 'img') {
    const path = privatePath(doc.path, String(props.src || ''));
    const image = path && Object.hasOwn(vault.assets || {}, path) && vault.assets[path];
    if (!image || !imageTypes.has(image.mime)) return <em>[Image privée introuvable : {String(props.alt || '')}]</em>;
    return <img src={'data:' + image.mime + ';base64,' + image.base64} alt={String(props.alt || '')} loading="lazy" />;
  }
  if (tag === 'a') {
    const href = String(props.href || '');
    const path = privatePath(doc.path, href);
    if (path && vault.documents.some(d => d.path === path)) {
      return <a href="#" onClick={e => { e.preventDefault(); onSelect(path); }}>{children}</a>;
    }
    if (/^https?:\/\//i.test(href)) return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
    if (href.startsWith('/docs/')) return <a href={baseUrl + href.slice(1)}>{children}</a>;
    if (href.startsWith(baseUrl + 'docs/')) return <a href={href}>{children}</a>;
    return <span>{children}</span>;
  }
  if (tag === 'input' && props.type === 'checkbox') {
    return <input type="checkbox" checked={Boolean(props.checked)} disabled readOnly />;
  }
  if (!allowedTags.has(tag) && !formattingTags.has(tag)) return null;
  const safeProps = {};
  const className = safeClassName(props.className);
  if (className) safeProps.className = className;
  if (typeof props.title === 'string') safeProps.title = props.title;
  if (typeof props.id === 'string') safeProps.id = props.id;
  if (tag === 'ol' && Number.isInteger(props.start)) safeProps.start = props.start;
  if (['th','td'].includes(tag) && ['left','right','center'].includes(props.align)) safeProps.style = { textAlign: props.align };
  if (tag === 'br' || tag === 'hr') return React.createElement(tag, safeProps);
  return React.createElement(tag, safeProps, children);
}

function CampaignVault() {
  const dataUrl = useBaseUrl('/campagne-data/');
  const baseUrl = useBaseUrl('/');
  const [vaults, setVaults] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [vault, setVault] = useState(null);
  const [active, setActive] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch(dataUrl + 'index.json', { cache: 'no-store', signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('index'); return r.json(); })
      .then(index => {
        if (index.version !== 1 || !Array.isArray(index.vaults)) throw new Error('index');
        const ids = [...new Set(index.vaults.filter(validVaultId))];
        setVaults(ids);
        setId(ids[0] || '');
      }).catch(e => { if (e.name !== 'AbortError') setLoadError(true); });
    return () => controller.abort();
  }, [dataUrl]);

  async function unlock(e) {
    e.preventDefault();
    if (busy || !id || !password) return;
    if (!globalThis.crypto?.subtle) {
      setError('Le chiffrement nécessite un navigateur récent et une connexion HTTPS (ou localhost).');
      return;
    }
    setBusy(true);
    setError('');
    const secret = password;
    setPassword('');
    try {
      const response = await fetch(dataUrl + encodeURIComponent(id) + '.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('download');
      const opened = await decryptVault(id, await response.json(), secret);
      if (opened.version !== 1 || !Array.isArray(opened.documents) || !opened.documents.length) throw new Error('format');
      setActive(opened.documents.find(d => d.path === 'Accueil.md')?.path || opened.documents[0].path);
      setVault(opened);
    } catch {
      setError("Impossible d'ouvrir ce coffre. Vérifie le mot de passe ou réessaie plus tard.");
    } finally { setBusy(false); }
  }

  function lock() {
    setVault(null);
    setActive('');
    setPassword('');
    setError('');
  }

  if (vault) {
    const doc = vault.documents.find(d => d.path === active);
    const groups = new Map();
    for (const d of vault.documents) {
      const category = d.path.includes('/') ? d.path.slice(0, d.path.lastIndexOf('/')) : 'Accueil';
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category).push(d);
    }
    return <main className={styles.workspace}>
      <aside className={styles.navigation} aria-label="Documents du coffre">
        <div className={styles.sidebarHeading}><h2>{id}</h2><button className="button button--secondary button--sm" onClick={lock}>Verrouiller</button></div>
        {[...groups.entries()].map(([group, docs]) => <section key={group}>
          <h3>{group.replaceAll('/', ' / ')}</h3>
          {docs.map(d => <button key={d.path} type="button" className={styles.docButton} aria-current={active === d.path ? 'page' : undefined}
            onClick={() => setActive(d.path)}>{d.title}</button>)}
        </section>)}
      </aside>
      <article className={'markdown ' + styles.document}>
        {doc && <MarkdownNode key={doc.path} node={doc.tree} vault={vault} doc={doc} onSelect={setActive} baseUrl={baseUrl} />}
      </article>
    </main>;
  }

  return <main className={styles.lockPage}>
    <section className={styles.lockCard}>
      <div className={styles.lockIcon} aria-hidden="true">🔒</div>
      <h1>Campagnes</h1>
      <p>Fiches de personnages, scénarios et notes de campagne. Sélectionne ton coffre et saisis son mot de passe pour accéder aux documents.</p>
      {loadError ? <p role="alert">Impossible de charger la liste des coffres.</p> :
        vaults === null ? <p role="status">Chargement...</p> :
        vaults.length === 0 ? <p className={styles.empty}>Aucun coffre n'a encore été publié.</p> :
        <form className={styles.form} onSubmit={unlock}>
          <label htmlFor="campaign-id">Coffre</label>
          <select id="campaign-id" value={id} disabled={busy} onChange={e => { setId(e.target.value); setError(''); setPassword(''); }}>
            {vaults.map(name => <option key={name}>{name}</option>)}
          </select>
          <label htmlFor="campaign-password">Mot de passe</label>
          <input id="campaign-password" type="password" autoComplete="off" value={password} disabled={busy}
            onChange={e => { setPassword(e.target.value); setError(''); }} required />
          <button type="submit" className="button button--primary button--block" disabled={busy || !password}>{busy ? 'Déchiffrement...' : 'Ouvrir le coffre'}</button>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </form>}
      <p className={styles.caption}>Le contenu est déchiffré uniquement dans ton navigateur. Fermer ou recharger cette page verrouille le coffre.</p>
    </section>
  </main>;
}

export default function Campagnes() {
  return <Layout title="Campagnes" description="Espace de campagne chiffré" noIndex>
    <CampaignVault />
  </Layout>;
}
