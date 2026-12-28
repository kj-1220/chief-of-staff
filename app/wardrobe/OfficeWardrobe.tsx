'use client';

import { Fragment, useState } from 'react';
import wardrobeData from './wardrobe-data.json';
import './office-wardrobe.css';

type Item = {
  id: string; label: string; officeLabel?: string; brand: string | null; name: string;
  color: string | null; status: string; productUrl: string | null;
  originalPhotoUrl: string | null; localPhoto: string | null;
  photoStatus: string; sourceConfirmed: boolean; note: string | null;
  photoOrigin?: string; photoSourceUrl?: string; photoEvidence?: string; photoCandidateUrls?: string[]; size?: string; price?: number | null; quantity?: number;
};
type Outfit = {id: string; top: string; bottom: string; layer: string | null; tights?: string; shoes: string; review: string; formality?: string; belt?: string | null; socks?: string; bag?: string; tier?: string; reason?: string; condition?: string | null; season?: string};
type Matrix = {columns:string[];rows:{id:string;ratings:string[]}[];note:string};
type Source = {title:string;url:string;principle:string};
type Guide = {summary:string;matrixLegend:Record<string,string>;shirtMatrix:Matrix;layerMatrix:Matrix;shoeMatrix:Matrix;sources:Source[];productSources:Source[];trouserProfiles:{id:string;text:string}[];notes:string[]};
type WardrobeData = {tabs: {id:string;label:string}[]; items: Record<string,Item>; outfits: {office:Outfit[]}; officeInventory?: Record<string,string[]>; officeStyleGuide?:Guide};
const data = wardrobeData as unknown as WardrobeData;

function ProductPhoto({item, role}: {item:Item; role:string}) {
  const [failed, setFailed] = useState(false);
  const usable = ['verified','color-reference'].includes(item.photoStatus) && item.localPhoto && !failed;
  return (
    <figure className="wd-piece">
      <div className="wd-photo">
        {usable ? <img src={item.localPhoto!} alt={item.photoStatus==='color-reference'?`${item.color ?? ''} sock color reference`:`${item.brand ?? ''} ${item.name}, ${item.color ?? ''}`} onError={()=>setFailed(true)} /> :
          <span className="wd-missing">Photo not yet verified</span>}
      </div>
      <figcaption>
        <span className="wd-role">{role}</span>
        <strong>{item.officeLabel??item.label}</strong>
        {item.brand && <span className="wd-meta">{item.brand}</span>}
        {item.color && <span className="wd-meta">{item.color}</span>}
        {item.photoOrigin && <span className="wd-meta">{item.photoStatus==='color-reference'?'Color reference (not exact product)':item.photoOrigin==='user-cart screenshot'?'Cart photo':item.photoOrigin==='user-confirmed resale photo'?'User-confirmed resale photo':'Verified retailer photo'}</span>}
        <div className="wd-links">
          {item.productUrl && <a href={item.productUrl} target="_blank" rel="noopener noreferrer">Product page</a>}
          {item.photoSourceUrl && item.photoSourceUrl!==item.productUrl && <a href={item.photoSourceUrl} target="_blank" rel="noopener noreferrer">Photo source</a>}
          {item.originalPhotoUrl && <a href={item.originalPhotoUrl} target="_blank" rel="noopener noreferrer">Original photo</a>}
        </div>
        {!usable&&item.photoEvidence&&<span className="wd-meta">{item.photoEvidence}</span>}
        {!usable&&item.photoCandidateUrls?.map((url,i)=><a className="wd-meta" key={url} href={url} target="_blank" rel="noopener noreferrer">Possible match {i+1}</a>)}
      </figcaption>
    </figure>
  );
}

export default function OfficeWardrobe() {
  const [selected, setSelected] = useState<string|null>(null);
  const [filters, setFilters] = useState<Record<string,string>>({});
  const [page, setPage] = useState(0);
  const [itemFilter,setItemFilter]=useState<string|null>(null);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const isOffice = true;
  const allRows = data.outfits.office;
  const criteria = [{key:'top',label:'Shirt'},{key:'bottom',label:'Trousers'},{key:'layer',label:'Layer'},{key:'shoes',label:'Footwear'},{key:'formality',label:'Dress code'},{key:'tier',label:'Assessment'}] as const;
  const includesItem=(o:Outfit,id:string)=>[o.top,o.bottom,o.layer,o.shoes,o.belt,o.socks,o.bag].includes(id);
  const matches = isOffice ? allRows.filter(o=>(!itemFilter||includesItem(o,itemFilter))&&criteria.every(({key})=>!filters[key]||filters[key]===(o[key]??'none'))) : allRows;
  const pageSize=24;
  const rows = isOffice ? matches.slice(page*pageSize,(page+1)*pageSize) : matches;
  const pages=Math.ceil(matches.length/pageSize);
  const changeFilter=(key:string,value:string)=>{setFilters(prev=>({...prev,[key]:value}));setPage(0);setSelected(null);};
  const isGym = false;
  const name = (id: string | null) => id ? data.items[id]?.officeLabel ?? data.items[id]?.label ?? id : '—';
  return (
    <section className="wardrobe-app" aria-label="Office wardrobe">
      {isOffice && <>
        <div className="wd-office-bar">
          <div><h2>Office rotation</h2><p><strong>{allRows.length} total looks</strong> · {allRows.filter(o=>o.tier==='Recommended').length} recommended · {allRows.filter(o=>o.tier==='Conditional').length} conditional</p></div>
          <div className="wd-office-actions"><button className="wd-view" type="button" aria-expanded={guideOpen} onClick={()=>setGuideOpen(v=>!v)}>{guideOpen?'Hide styling guide':'View styling guide'}</button><button className="wd-view" type="button" aria-expanded={inventoryOpen} onClick={()=>setInventoryOpen(v=>!v)}>{inventoryOpen?'Hide inventory':'View inventory'}</button></div>
        </div>
        {guideOpen&&data.officeStyleGuide&&<section className="wd-guide" aria-label="Styling guide">
          <h2>How the rotation was assessed</h2><p>{data.officeStyleGuide.summary}</p>
          <ul>{data.officeStyleGuide.notes.map(n=><li key={n}>{n}</li>)}</ul><h2>Assessment by trouser</h2><ul>{data.officeStyleGuide.trouserProfiles.map(p=><li key={p.id}><strong>{name(p.id)}: </strong>{p.text}</li>)}</ul>
          {([['Shirt vs. trouser',data.officeStyleGuide.shirtMatrix],['Layer vs. trouser',data.officeStyleGuide.layerMatrix],['Shoe vs. trouser',data.officeStyleGuide.shoeMatrix]] as [string,Matrix][]).map(([title,matrix])=><section key={title} className="wd-matrix-section"><h2>{title}</h2><p>{matrix.note}</p><div className="wd-matrix-scroll"><table className="wd-matrix"><thead><tr><th scope="col">Piece</th>{matrix.columns.map(id=><th key={id} scope="col">{name(id)}</th>)}</tr></thead><tbody>{matrix.rows.map(row=><tr key={row.id}><th scope="row">{name(row.id)}</th>{row.ratings.map((rating,i)=><td key={i}><span className={`wd-rating wd-rating-${rating}`} title={data.officeStyleGuide!.matrixLegend[rating]}>{rating==='R'?'Strong':rating==='C'?'Conditional':'Avoid'}</span></td>)}</tr>)}</tbody></table></div></section>)}
          <h2>Research and garment references</h2><ul className="wd-sources">{[...data.officeStyleGuide.sources,...data.officeStyleGuide.productSources].map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a> — {source.principle}</li>)}</ul>
        </section>}
        {inventoryOpen && <div className="wd-inventory wd-photo-inventory">{Object.entries(data.officeInventory??{}).map(([category,ids])=><section key={category}><h2>{category}</h2><div className="wd-inventory-grid">{ids.map(id=>{const i=data.items[id];const itemLooks=allRows.filter(o=>includesItem(o,id));const strong=itemLooks.filter(o=>o.tier==='Recommended').length;return <div key={id} className="wd-inventory-card"><ProductPhoto item={i} role={category}/><span className="wd-meta">{(i.quantity??1)>1?`× ${i.quantity} · `:''}{i.status==='owned'?'Owned':i.price!=null?`$${(i.price*(i.quantity??1)).toFixed(2)}`:'Planned'}</span><button className="wd-view wd-item-looks" type="button" onClick={()=>{setFilters({});setItemFilter(id);setPage(0);setSelected(null);setInventoryOpen(false);}}>{strong} recommended · {itemLooks.length-strong} conditional</button></div>})}</div></section>)}</div>}
        <div className="wd-filters">{criteria.map(({key,label})=>{const options=[...new Set(allRows.map(o=>o[key]??'none'))];return <label key={key}>{label}<select value={filters[key]??''} onChange={e=>changeFilter(key,e.target.value)}><option value="">All</option>{options.map(v=><option key={v} value={v}>{(key==='formality'||key==='tier')?v:v==='none'?'No layer':name(v)}</option>)}</select></label>})}<button type="button" className="wd-view" onClick={()=>{setFilters({});setItemFilter(null);setPage(0);setSelected(null);}}>Reset</button></div>
        {itemFilter&&<div className="wd-item-filter"><strong>Piece: {name(itemFilter)}</strong><button className="wd-view" type="button" onClick={()=>{setItemFilter(null);setPage(0);setSelected(null);}}>Clear piece filter</button></div>}
        <div className="wd-results" aria-live="polite">{matches.length ? `Showing ${page*pageSize+1}–${page*pageSize+rows.length} of ${matches.length} looks` : '0 matching looks'} · {new Set(matches.map(o=>`${o.top}|${o.bottom}`)).size} shirt/trouser pairings</div>
      </>}
      {rows.length ? <div className="wd-table-wrap">
        <table className="wd-table">
          <thead><tr><th scope="col">{isGym ? 'Shirt' : 'Top'}</th><th scope="col">{isGym ? 'Shorts' : 'Bottom'}</th><th scope="col">{isGym ? 'Tights' : 'Layer'}</th><th scope="col">Shoes</th><th scope="col"><span className="wd-sr-only">View outfit</span></th></tr></thead>
          <tbody>{rows.map(o=>{
            const open = selected===o.id;
            const pieces: [string,string|null][] = [[isGym?'Shirt':'Top',o.top],[isGym?'Shorts':'Bottom',o.bottom],[isGym?'Tights':'Layer',isGym?(o.tights??null):o.layer],['Shoes',o.shoes]];
            return <Fragment key={o.id}>
              <tr className={open?'wd-active':''}>
                <td>{name(o.top)}{isOffice&&<span className="wd-outfit-code">{o.formality} · <span className={o.tier==='Conditional'?'wd-tier-conditional':'wd-tier-recommended'}>{o.tier}</span></span>}</td><td>{name(o.bottom)}</td><td>{name(isGym?(o.tights??null):o.layer)}</td><td>{name(o.shoes)}</td>
                <td><button type="button" className="wd-view" aria-expanded={open} aria-controls={open?`wardrobe-${o.id}`:undefined} aria-label={`${open?'Close':'View'} outfit ${o.id}: ${name(o.top)}, ${name(o.bottom)}`} onClick={()=>setSelected(open?null:o.id)}>{open?'Close':'View'}</button></td>
              </tr>
              {open&&<tr className="wd-details"><td colSpan={5}><div id={`wardrobe-${o.id}`} className="wd-detail-panel" role="region" aria-label={`Outfit ${o.id}`}>
                <div className="wd-detail-heading"><h2>Outfit {o.id}</h2><button type="button" className="wd-view" onClick={()=>setSelected(null)}>Close</button></div>
                {isOffice&&<div className="wd-assessment"><strong className={o.tier==='Conditional'?'wd-tier-conditional':'wd-tier-recommended'}>{o.tier}</strong><p>{o.reason}</p>{o.condition&&<p><strong>Check first:</strong> {o.condition}</p>}<span className="wd-meta">{o.season} · {o.formality}</span></div>}
                <div className="wd-pieces">{pieces.filter(([,id])=>id!==null).map(([role,id])=><ProductPhoto key={id!} item={data.items[id!]} role={role}/>)}</div>
                {isOffice&&<div className="wd-accessory-photos"><h3>Accessories</h3><div className="wd-pieces">{[[ 'Belt',o.belt],['Socks',o.socks],['Bag',o.bag??null]].filter(([,id])=>id).map(([role,id])=><ProductPhoto key={id!} item={data.items[id!]} role={role!}/>)}</div></div>}{isOffice&&<p className="wd-accessories">{o.belt?`Belt: ${name(o.belt)} · `:'Belt: optional with sneakers · '}Socks: {name(o.socks??null)} · Bag: {name(o.bag??null)}</p>}
              </div></td></tr>}
            </Fragment>;
          })}</tbody>
        </table>
      </div>:<div className="wd-empty">{isOffice?'No assessed looks match these filters. Try Assessment: Conditional or All, or reset.':'No outfits added yet.'}</div>}
      {isOffice&&pages>1&&<div className="wd-pagination"><button type="button" className="wd-view" disabled={page===0} onClick={()=>{setPage(p=>p-1);setSelected(null);}}>Previous</button><span>Page {page+1} of {pages}</span><button type="button" className="wd-view" disabled={page+1>=pages} onClick={()=>{setPage(p=>p+1);setSelected(null);}}>Next</button></div>}
    </section>
  );
}
