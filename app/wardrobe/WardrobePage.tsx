'use client';

import {useState} from 'react';
import wardrobeData from './wardrobe-data.json';
import './wardrobe.css';
import OfficeWardrobe from './OfficeWardrobe';

type Piece = {
  label: string;
  swatch?: string;
  name: string;
  brand: string | null;
  color: string | null;
  size?: string;
  status: string;
  productUrl: string | null;
  localPhoto: string | null;
};

type Outfit = {
  id: string;
  title: string;
  group?: string;
  note: string;
  top: string;
  bottom: string;
  layer: string | null;
  tights?: string;
  shoes: string;
  alternativeId?: string;
};

const items: Record<string, Piece> = wardrobeData.items;
const outfits = wardrobeData.outfits as unknown as Record<string, Outfit[]>;
const slots = ['top', 'bottom', 'layer', 'tights', 'shoes'] as const;
const noLayer = 'no-layer';
const filterLabels = {top: 'Tops', bottom: 'Bottoms', layer: 'Layers', tights: 'Tights', shoes: 'Shoes'};

function filterGroups(rows: Outfit[]) {
  const listed = new Set<string>();
  return slots.flatMap(slot => {
    const ids = new Set<string>();
    for (const outfit of rows) {
      const id = outfit[slot];
      if (id) ids.add(id);
    }
    // A shirt can also be an overshirt. List it once and match it in either position.
    const options = Object.keys(items).filter(id => ids.has(id) && !listed.has(id));
    options.forEach(id => listed.add(id));
    if (slot === 'layer' && ids.size) options.unshift(noLayer);
    return options.length ? [{slot, options}] : [];
  });
}

function outfitPieces(outfit: Outfit, gym: boolean) {
  const pieces = gym
    ? [['Shirt', outfit.top], ['Shorts', outfit.bottom], ['Tights', outfit.tights], ['Shoes', outfit.shoes]]
    : [['Top', outfit.top], ['Bottom', outfit.bottom], ['Layer', outfit.layer], ['Shoes', outfit.shoes]];
  return pieces.flatMap(([role, id]) => role && id ? [{role, piece: items[id]}] : []);
}

function OutfitPieces({outfit, gym, detailed = false}: {outfit: Outfit; gym: boolean; detailed?: boolean}) {
  return <ul className="wardrobe-pieces" aria-label="Outfit pieces">
    {outfitPieces(outfit, gym).map(({role, piece}) => <li key={role} className="wardrobe-piece">
      <div className="wardrobe-photo">
        {piece.localPhoto ? <img src={piece.localPhoto} alt="" loading="lazy" />
          : <span>Photo unavailable</span>}
      </div>
      <div className="wardrobe-piece-copy">
        <span className="subtle">{role}</span>
        <strong>{piece.label}</strong>
        {piece.status === 'planned' && (role === 'Shoes' || role === 'Layer') &&
          <span className="subtle">{[piece.size && 'Size ' + piece.size, 'Planned purchase'].filter(Boolean).join(' · ')}</span>}
        {detailed && <>
          {piece.size && !(piece.status === 'planned' && (role === 'Shoes' || role === 'Layer')) &&
            <span className="subtle">Size {piece.size}</span>}
          {piece.status === 'owned' && <span className="subtle">Owned</span>}
          {piece.status === 'provisional' && <span className="subtle">Provisional</span>}
          {piece.productUrl && <a href={piece.productUrl}>
            {[piece.brand, piece.name].filter(Boolean).join(' ')}{piece.color && ' · ' + piece.color}
          </a>}
        </>}
      </div>
    </li>)}
  </ul>;
}

export default function WardrobePage() {
  const [tab, setTab] = useState(wardrobeData.tabs[0].id);
  const [expanded, setExpanded] = useState<string>();
  const [checks, setChecks] = useState<Record<string, string[]>>({});
  const selected = checks[tab] ?? [];
  const collection = tab === 'office' ? [] : outfits[tab];
  const groups = filterGroups(collection);
  const activeGroups = groups.map(group => group.options.filter(id => selected.includes(id)))
    .filter(ids => ids.length);
  function matches(outfit: Outfit) {
    return activeGroups.every(ids => slots.some(slot => {
      const id = slot === 'layer' ? outfit.layer ?? noLayer : outfit[slot];
      return id && ids.includes(id);
    }));
  }
  function toggle(id: string) {
    setChecks(current => {
      const ids = current[tab] ?? [];
      return {...current, [tab]: ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]};
    });
  }
  const rows = collection.filter(matches);

  function outfitGrid(visibleRows: typeof rows) {
    return (
      <div className="wardrobe-outfits">
        {visibleRows.map(outfit => {
          const open = expanded === outfit.id;
          const piecesId = 'wardrobe-pieces-' + outfit.id;
          const alternate = open && outfit.alternativeId
            ? collection.find(row => row.id === outfit.alternativeId) : undefined;
          return <article key={outfit.id} className="wardrobe-outfit">
            <h3>{outfit.title}</h3>
            <p className="wardrobe-outfit-note">{outfit.note}</p>
            <div id={piecesId}>
              <OutfitPieces outfit={outfit} gym={tab === 'gym'} detailed={open} />
              {alternate && <p className="wardrobe-swap">
                <strong>Another way to wear it · {alternate.title}</strong>
                {alternate.note}
              </p>}
            </div>
            <div className="wardrobe-outfit-actions">
              <button type="button" className="secondary" aria-expanded={open} aria-controls={piecesId}
                aria-label={(open ? 'Hide details for ' : 'Show details for ') + outfit.title}
                onClick={() => setExpanded(open ? undefined : outfit.id)}>{open ? 'Hide details' : outfit.alternativeId ? 'Details & swap' : 'Details'}</button>
            </div>
          </article>;
        })}
      </div>
    );
  }

  return <section className="panel wardrobe-panel" aria-label="Wardrobe outfits">
    <div className="phase-tabs wardrobe-tabs" role="group" aria-label="Wardrobe categories">
      {wardrobeData.tabs.map(({id, label}) =>
        <button key={id} type="button" className="phase-tab" aria-pressed={tab === id}
          onClick={() => {setTab(id); setExpanded(undefined);}}>
          {label}
        </button>
      )}
    </div>
    {tab === 'office' ? <OfficeWardrobe /> : <>
    {groups.length > 0 && <section className="wardrobe-filters" aria-label="Filter outfits by item">
      <div className="wardrobe-filter-groups">
        {groups.map(({slot, options}) => <div className="wardrobe-filter-group" key={slot}
          role="group" aria-labelledby={'wardrobe-filter-' + slot}>
          <h3 id={'wardrobe-filter-' + slot}>{tab === 'gym' && slot === 'bottom' ? 'Shorts' : filterLabels[slot]}</h3>
          <div className="wardrobe-filter-options">
            {options.map(id => <label key={id}>
              <input type="checkbox" checked={selected.includes(id)} onChange={() => toggle(id)} />
              <span aria-hidden="true" className="wardrobe-swatch" style={{backgroundColor: items[id]?.swatch}} />
              <span>{id === noLayer ? 'None' : items[id].label}</span>
            </label>)}
          </div>
        </div>)}
      </div>
      <div className="wardrobe-filter-status">
        <span role="status">{rows.length} {rows.length === 1 ? 'outfit' : 'outfits'}</span>
        {selected.length > 0 && <button className="secondary" type="button"
          onClick={() => setChecks(current => ({...current, [tab]: []}))}>Clear filters</button>}
      </div>
    </section>}
    {rows.length === 0 ? <p className="empty wardrobe-empty">
      {outfits[tab].length ? 'No outfits match these items.' : 'No outfits in this category yet.'}
    </p> : tab === 'gym' ? outfitGrid(rows) : [...new Set(rows.map(outfit => outfit.group))].map(group =>
      <section className="wardrobe-group" key={group} aria-label={group}>
        <h2>{group}</h2>
        {outfitGrid(rows.filter(row => row.group === group))}
      </section>)}
    </>}
  </section>;
}

