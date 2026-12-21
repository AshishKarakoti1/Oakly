import ProductPhotos from "./ProductPhotos";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useCategories, useRequest } from "../hooks/useCatalogue";
import { loadProduct, productQuery, saveProduct } from "../services/api/adminProducts";
import { blankVariant, draftFor, productBody, slugPattern } from "../utils/productForm";

const input = "mt-2 block min-h-12 w-full min-w-0 border border-warm-grey bg-transparent px-3 py-2 text-base text-ink read-only:text-graphite";
const grid = "grid gap-5 sm:grid-cols-2";
const link = "inline-flex min-h-11 items-center underline underline-offset-4";
const code = { pattern: slugPattern, maxLength:120, hint:"Lowercase letters, numbers and single hyphens" };
const number = { type:"number", min:0, max:1000000 };
const optional = { required:false };

function Field({ title, hint, value, change, multiline, ...props }) {
  const Control = multiline ? "textarea" : "input";
  return <label className="block min-w-0 text-sm">{title}
    <Control title={hint} className={input} value={value ?? ""} onChange={e => change(e.target.value)}
      required maxLength={multiline ? 4000 : 240} {...props} />
  </label>;
}

function Measures({ value, change, optional = false }) {
  return <div className="grid gap-3 min-[420px]:grid-cols-3 sm:col-span-2">
    {["width","depth","height"].map(key => <Field key={key} title={key[0].toUpperCase()+key.slice(1)+" (cm)"}
      value={value?.[key]} change={n => change({ ...value, [key]:n })}
      type="number" step="any" min="0.001" max="100000" required={!optional} />)}
  </div>;
}

function Section({ title, children }) {
  return <section className="border-t border-ink py-7">
    <h2 className="type-h3 mb-5">{title}</h2>
    {children}
  </section>;
}

function Variant({ value, update, index, existing, remove }) {
  const field = (key,title,props) => <Field title={title} value={value[key]}
    change={v => update({...value,[key]:v})} {...props} />;
  return <fieldset className="mb-6 min-w-0 border-b border-warm-grey pb-6">
    <legend className="mb-4 font-medium">Variant {index + 1}</legend>
    <div className={grid}>
      {field("name","Name / finish")}
      {field("id","Unique variant ID", {...code, readOnly:existing, placeholder:"forma-sofa-olive"})}
      {field("color","Swatch colour",{ type:"color" })}
      {field("colorFamily","Colour family", {...code, placeholder:"green"})}
      {field("price","Price (INR)",{...number,min:1,max:100000000})}
      {field("stock",existing ? "Current stock (read only)" : "Opening stock",{...number,readOnly:existing})}
      {field("size","Size (optional)",optional)}
      {field("capacity","Capacity (optional)",{...number,min:1,...optional})}
      {field("upholstery","Upholstery (optional)",optional)}
      <p className="self-end text-sm text-graphite">Leave all three measurements empty to use the product dimensions.</p>
      <Measures optional value={value.dimensions} change={dimensions => update({...value,dimensions})}/>
    </div>
    {remove && <button type="button" className={link} onClick={remove}>Remove variant</button>}
  </fieldset>;
}

function Form({ original: initial, groups, back }) {
  const [original, setOriginal] = useState(initial);
  const [draft,setDraft] = useState(() => draftFor(original));
  const [previewing, setPreviewing] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const navigate = useNavigate();
  const set = patch => setDraft(prev => ({...prev,...patch}));
  const field = (key,title,props) => <Field title={title} value={draft[key]} change={v => set({[key]:v})} {...props}/>;
  const group = groups.find(g => g.slug === draft.category);
  function replace(key,index,value) {
    set({ [key]:draft[key].map((row,i) => i === index ? value : row) });
  }
  function remove(key,index) {
    set({ [key]:draft[key].filter((_,i) => i !== index) });
  }
  async function submit(event) {
    event.preventDefault();
    if (busy || previewing) return;
    setError("");
    setBusy(true);
    try {
      const body = productBody(draft,original);
      await saveProduct(original?.id,body);
      navigate(back,{replace:true,state:{savedProduct:draft.name}});
    } catch (err) {
      const issue = err.details?.[0];
      setError(err.code === "STALE_PRODUCT" ? "Another save changed this product. Copy your edits before reloading." :
        issue ? issue.field.replace(/^body\./,"") + " - " + issue.message : err.message);
      setBusy(false);
    }
  }
  return <form onSubmit={submit}>
    <fieldset disabled={busy} className="min-w-0">
      <Section title="Product photo">
        {original ? <ProductPhotos product={original} onSaved={setOriginal} setBusy={setBusy} setPreviewing={setPreviewing} />
          : <p>Create the product first, then open Edit to add a photo.</p>}
      </Section>
      <Section title="Product information">
        <div className={grid}>
          {field("name","Product name")}
          {field("slug","Storefront slug",{...code,readOnly:!!original,placeholder:"forma-sofa"})}
          <label className="text-sm">Category
            <select className={input} required value={draft.category ?? ""}
              onChange={e => set({category:e.target.value,subcategory:""})}>
              <option value="">Choose category</option>
              {groups.map(g => <option key={g.slug} value={g.slug}>{g.name}</option>)}
            </select>
          </label>
          <label className="text-sm">Subcategory
            <select className={input} required disabled={!group} value={draft.subcategory ?? ""}
              onChange={e => set({subcategory:e.target.value})}>
              <option value="">Choose subcategory</option>
              {group?.subcategories.map(s => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
          </label>
          {field("description","Short description",{multiline:true,rows:4})}
          {field("details","Product details",{multiline:true,rows:4})}
          {field("materials","Materials (comma-separated)",{placeholder:"wood, fabric"})}
          {field("rooms","Rooms (comma-separated)",{placeholder:"living-room, bedroom"})}
          {field("materialDetails","Material details (one per line)",{multiline:true,rows:3})}
          {field("careInstructions","Care instructions (one per line)",{multiline:true,rows:3})}
          {field("assembly","Assembly")}
          {field("featuredOrder","Display order",number)}
          <label className="flex min-h-11 items-center gap-3"><input className="size-5" type="checkbox" checked={!!draft.isBestseller}
            onChange={e => set({isBestseller:e.target.checked})}/> Bestseller</label>
        </div>
      </Section>
      <Section title="Dimensions and delivery">
        <div className={grid}>
          <Measures value={draft.dimensions} change={dimensions => set({dimensions})} />
          {["minDays","maxDays"].map((k,i) => <Field key={k} {...number} title={i ? "Maximum days" : "Minimum days"}
            value={draft.delivery[k]} change={n => set({delivery:{...draft.delivery,[k]:n}})} />)}
        </div>
      </Section>
      <Section title="Specifications">
        {draft.specifications.map((spec,i) => <div className="mb-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" key={i}>
          {["label","value"].map(k => <Field key={k} title={"Specification "+(i+1)+" "+k}
            value={spec[k]} change={v => replace("specifications",i,{...spec,[k]:v})}/>)}
          {draft.specifications.length > 1 && <button type="button" className={link} onClick={() => remove("specifications",i)}>Remove</button>}
        </div>)}
        {draft.specifications.length < 50 && <button type="button" className={link}
          onClick={() => set({specifications:[...draft.specifications,{}]})}>Add specification</button>}
      </Section>
      <Section title="Variants and pricing">
        {draft.variants.map((v,i) => <Variant key={i} value={v} index={i} existing={i < (original?.variants.length ?? 0)}
          update={value => replace("variants",i,value)}
          remove={draft.variants.length > 1 && i >= (original?.variants.length ?? 0) ? () => remove("variants",i) : null} />)}
        {draft.variants.length < 50 && <button type="button" className={link}
          onClick={() => set({variants:[...draft.variants,blankVariant()]})}>Add variant</button>}
      </Section>
    </fieldset>
    {error && <p role="alert" className="mb-4 text-brick">{error}</p>}
    {!original && <p className="mb-4 text-sm">Creating this product publishes it immediately with image placeholders.</p>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink pt-5">
      {!busy && <Link className={link} to={back}>Cancel</Link>}
      <button disabled={busy || previewing} className="min-h-12 bg-ink px-6 text-ivory disabled:opacity-60">
        {previewing ? "Upload or clear the photo first" : busy ? "Saving..." : original ? "Save changes" : "Create product"}
      </button>
    </div>
  </form>;
}

export default function ProductEditor() {
  const { id } = useParams();
  const { search } = useLocation();
  const query = productQuery(search).toString();
  const back = "/admin/products" + (query ? "?" + query : "");
  const categories = useCategories();
  const product = useRequest(loadProduct,id ?? null);
  return <>
    <Link className={link + " mb-5"} to={back}>Back to products</Link>
    {categories.loading || product.loading ? <p role="status">Loading editor...</p> :
      categories.error || product.error || !categories.data?.length ? <div role="alert">
        <p>{product.error?.message ?? "Could not load categories."}</p>
        <button className={link} onClick={() => { categories.retry(); product.retry(); }}>Retry</button>
      </div> : <Form key={id ?? "new"} groups={categories.data} original={product.data} back={back}/>}
  </>;
}


