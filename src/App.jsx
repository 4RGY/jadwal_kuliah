import { useState, useEffect } from "react";

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis"];

const SLOTS = [];
for (let h = 7; h <= 20; h++) {
  SLOTS.push(`${String(h).padStart(2,"0")}:00`);
  if (h < 20) SLOTS.push(`${String(h).padStart(2,"0")}:30`);
}

const toMin = t => { const [h,m]=t.split(":").map(Number); return h*60+m; };
const durasi = (a,b) => { const d=toMin(b)-toMin(a); if(d<=0)return"—"; const h=Math.floor(d/60),m=d%60; return h&&m?`${h}j ${m}m`:h?`${h}j`:`${m}m`; };

const COLORS = [
  { bg:"#FFE4EE", border:"#FFB3CC", dot:"#FF6B9D" },
  { bg:"#EDE4FF", border:"#C9B8F0", dot:"#9B72EF" },
  { bg:"#FFF0DC", border:"#FFD49E", dot:"#F59500" },
  { bg:"#DCF5EC", border:"#9ADFC2", dot:"#2EAD76" },
  { bg:"#DCF0FF", border:"#9DCFEF", dot:"#2E8FC0" },
];

const BADGES = {
  penting:  { label:"⭐ Penting",  c:"#FF6B9D" },
  biasa:    { label:"📌 Biasa",    c:"#9B72EF" },
  opsional: { label:"💤 Opsional", c:"#2EAD76" },
};

const EMPTY = { nama:"", dosen:"", ruangan:"", hari:"Senin", mulai:"08:00", selesai:"10:00", sks:3, warna:0, penting:"biasa", catatan:"" };

export default function App() {
  const [kelas, setKelas] = useState(() => { try { return JSON.parse(localStorage.getItem("jk")||"[]"); } catch { return []; } });
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [tab, setTab] = useState("grid");

  useEffect(() => { localStorage.setItem("jk", JSON.stringify(kelas)); }, [kelas]);

  const save = () => {
    if (!form?.nama?.trim()) return;
    if (toMin(form.selesai) <= toMin(form.mulai)) { alert("Jam selesai harus setelah jam mulai!"); return; }
    setKelas(editId ? kelas.map(k=>k.id===editId?{...form,id:editId}:k) : [...kelas,{...form,id:Date.now()}]);
    setForm(null); setEditId(null);
  };

  const openEdit = k => { setForm({...k}); setEditId(k.id); };
  const openNew  = () => { setForm({...EMPTY}); setEditId(null); };
  const del = id => { if(confirm("Hapus kelas ini?")) setKelas(kelas.filter(k=>k.id!==id)); };

  const totalSKS = kelas.reduce((s,k)=>s+Number(k.sks),0);

  return (
    <div style={{ minHeight:"100vh", width:"100%", background:"#FDF0F5", fontFamily:"'Segoe UI',sans-serif", color:"#3D2035" }}>

      {/* Header */}
      <header style={{ background:"linear-gradient(135deg,#FFADD0,#CC80B8)", padding:"16px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
        <span style={{ fontSize:20, fontWeight:900, color:"#fff" }}>Jadwal Kuliah</span>
        <div style={{ display:"flex", gap:8 }}>
          {[`📚 ${kelas.length} kelas`,`✨ ${totalSKS} SKS`].map(t=>(
            <span key={t} style={{ background:"rgba(255,255,255,0.28)", borderRadius:20, padding:"4px 14px", fontSize:12, fontWeight:700, color:"#fff" }}>{t}</span>
          ))}
        </div>
      </header>

      <div style={{ padding:"20px 24px", width:"100%", boxSizing:"border-box" }}>

        {/* Toolbar */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18, flexWrap:"wrap", gap:10 }}>
          <button onClick={openNew} style={Btn}>＋ Tambah Kelas</button>
          <div style={{ display:"flex", background:"#F5D6E8", borderRadius:24, padding:3, gap:2 }}>
            {["grid","list"].map(v=>(
              <button key={v} onClick={()=>setTab(v)} style={{ padding:"6px 18px", borderRadius:20, border:"none", background:tab===v?"linear-gradient(135deg,#FF85A8,#C860A0)":"transparent", color:tab===v?"#fff":"#C06090", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                {v==="grid"?"🗓 Grid":"📋 List"}
              </button>
            ))}
          </div>
        </div>

        {/* ── GRID: rows = days, cols = time slots rendered as cards ── */}
        {tab === "grid" && (
          <div style={{ display:"flex", flexDirection:"column", gap:2, width:"100%", background:"#fff", borderRadius:16, overflow:"hidden", border:"1px solid #F5C8DC", boxShadow:"0 4px 20px #F0A0C420" }}>
            {DAYS.map((day, di) => {
              const dayKelas = kelas.filter(k=>k.hari===day).sort((a,b)=>toMin(a.mulai)-toMin(b.mulai));
              return (
                <div key={day} style={{ display:"flex", alignItems:"stretch", borderBottom: di<DAYS.length-1?"1px solid #F5D8E8":"none" }}>
                  {/* Day label */}
                  <div style={{ width:80, minWidth:80, background: di%2===0?"#FFF0F8":"#FCE8F4", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"12px 6px", borderRight:"1px solid #F5C8DC", gap:4 }}>
                    <span style={{ fontSize:13, fontWeight:900, color:"#D06090" }}>{day.slice(0,3)}</span>
                    <span style={{ fontSize:10, color:"#DDA0C0", fontWeight:600 }}>{dayKelas.reduce((s,k)=>s+Number(k.sks),0)} SKS</span>
                  </div>

                  {/* Classes area */}
                  <div style={{ flex:1, padding:"10px 12px", display:"flex", flexWrap:"wrap", gap:8, alignContent:"flex-start", minHeight:60 }}>
                    {dayKelas.length === 0 ? (
                      <span style={{ fontSize:12, color:"#DDB8CC", alignSelf:"center", fontStyle:"italic" }}>Tidak ada kelas</span>
                    ) : dayKelas.map(k => {
                      const col = COLORS[k.warna];
                      return (
                        <div key={k.id} onClick={()=>openEdit(k)}
                          style={{ background:col.bg, border:`1.5px solid ${col.border}`, borderRadius:12, padding:"8px 12px", cursor:"pointer", transition:"transform .15s", minWidth:130, maxWidth:220, boxSizing:"border-box" }}
                          onMouseOver={e=>e.currentTarget.style.transform="translateY(-2px)"}
                          onMouseOut={e=>e.currentTarget.style.transform=""}>
                          {/* Time badge */}
                          <div style={{ marginBottom:5 }}>
                            <span style={{ background:col.dot, color:"#fff", borderRadius:8, padding:"2px 8px", fontSize:10, fontWeight:800 }}>
                              ⏰ {k.mulai}–{k.selesai}
                            </span>
                          </div>
                          <div style={{ fontSize:13, fontWeight:800, color:col.dot, lineHeight:1.3 }}>{k.nama}</div>
                          <div style={{ fontSize:11, color:"#AAA", marginTop:3 }}>
                            {k.ruangan && `📍 ${k.ruangan}`}
                            {k.ruangan && k.dosen && " · "}
                            {k.dosen && `👩‍🏫 ${k.dosen}`}
                          </div>
                          <div style={{ display:"flex", gap:5, marginTop:6, flexWrap:"wrap" }}>
                            <span style={{ background:col.dot+"22", color:col.dot, borderRadius:6, padding:"2px 7px", fontSize:10, fontWeight:700 }}>{k.sks} SKS</span>
                            <span style={{ background:BADGES[k.penting].c+"22", color:BADGES[k.penting].c, borderRadius:6, padding:"2px 7px", fontSize:10, fontWeight:700 }}>{BADGES[k.penting].label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── LIST: ultra simplified ── */}
        {tab === "list" && (
          <div style={{ display:"flex", flexDirection:"column", gap:6, width:"100%" }}>
            {kelas.length === 0 && (
              <div style={{ textAlign:"center", padding:"60px 20px", color:"#DDB0C8" }}>
                <div style={{ fontSize:44 }}>🌸</div>
                <div style={{ fontSize:15, fontWeight:700, marginTop:10 }}>Belum ada kelas</div>
              </div>
            )}
            {kelas.sort((a,b)=>DAYS.indexOf(a.hari)-DAYS.indexOf(b.hari)||toMin(a.mulai)-toMin(b.mulai)).map(k => {
              const col = COLORS[k.warna];
              return (
                <div key={k.id} style={{ background:"#fff", border:`1.5px solid ${col.border}`, borderLeft:`4px solid ${col.dot}`, borderRadius:12, padding:"10px 14px", display:"flex", alignItems:"center", gap:12, flexWrap:"wrap", transition:"transform .15s" }}
                  onMouseOver={e=>e.currentTarget.style.transform="translateX(3px)"}
                  onMouseOut={e=>e.currentTarget.style.transform=""}>

                  {/* Day + time badges */}
                  <div style={{ display:"flex", flexDirection:"column", gap:4, minWidth:72 }}>
                    <span style={{ background:"linear-gradient(135deg,#FF85A8,#C860A0)", color:"#fff", borderRadius:8, padding:"2px 8px", fontSize:11, fontWeight:800, textAlign:"center" }}>{k.hari.slice(0,3)}</span>
                    <span style={{ background:col.dot, color:"#fff", borderRadius:8, padding:"2px 8px", fontSize:10, fontWeight:700, textAlign:"center" }}>{k.mulai}–{k.selesai}</span>
                  </div>

                  {/* Name + info */}
                  <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontSize:14, fontWeight:800, color:col.dot }}>{k.nama}</div>
                    {(k.dosen||k.ruangan) && <div style={{ fontSize:11, color:"#BBB", marginTop:2 }}>{[k.dosen,k.ruangan].filter(Boolean).join(" · ")}</div>}
                  </div>

                  {/* Badges */}
                  <div style={{ display:"flex", gap:5, alignItems:"center", flexWrap:"wrap" }}>
                    <span style={{ background:col.dot+"22", color:col.dot, borderRadius:8, padding:"3px 9px", fontSize:11, fontWeight:700 }}>{k.sks} SKS</span>
                    <span style={{ background:BADGES[k.penting].c+"22", color:BADGES[k.penting].c, borderRadius:8, padding:"3px 9px", fontSize:11, fontWeight:700 }}>{BADGES[k.penting].label}</span>
                  </div>

                  {/* Actions */}
                  <div style={{ display:"flex", gap:5 }}>
                    <button onClick={()=>openEdit(k)} style={{ background:"none", border:`1.5px solid ${col.border}`, borderRadius:8, padding:"5px 10px", cursor:"pointer", fontSize:12 }}>✏️</button>
                    <button onClick={()=>del(k.id)}   style={{ background:"none", border:"1.5px solid #FFCDD2", borderRadius:8, padding:"5px 10px", cursor:"pointer", fontSize:12 }}>🗑</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {form && (
        <div onClick={e=>e.target===e.currentTarget&&(setForm(null),setEditId(null))}
          style={{ position:"fixed", inset:0, background:"rgba(200,80,130,0.15)", backdropFilter:"blur(6px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, padding:20 }}>
          <div style={{ background:"#FFF5FA", borderRadius:20, padding:24, width:"100%", maxWidth:460, boxShadow:"0 20px 50px #FF90B830", maxHeight:"90vh", overflowY:"auto", border:"1.5px solid #F5C8DC" }}>

            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
              <span style={{ fontSize:16, fontWeight:900, color:"#D06090" }}>🌸 {editId?"Edit":"Tambah"} Kelas</span>
              <button onClick={()=>{setForm(null);setEditId(null);}} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#D06090" }}>✕</button>
            </div>

            <F label="Nama Mata Kuliah *">
              <input style={Input} placeholder="Contoh: Pemrograman Web" value={form.nama} onChange={e=>setForm({...form,nama:e.target.value})} />
            </F>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <F label="Dosen"><input style={Input} placeholder="Nama dosen" value={form.dosen} onChange={e=>setForm({...form,dosen:e.target.value})} /></F>
              <F label="Ruangan"><input style={Input} placeholder="GK-301" value={form.ruangan} onChange={e=>setForm({...form,ruangan:e.target.value})} /></F>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <F label="Hari">
                <select style={Input} value={form.hari} onChange={e=>setForm({...form,hari:e.target.value})}>
                  {DAYS.map(d=><option key={d}>{d}</option>)}
                </select>
              </F>
              <F label="SKS"><input style={Input} type="number" min={1} max={6} value={form.sks} onChange={e=>setForm({...form,sks:Number(e.target.value)})} /></F>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <F label="Jam Mulai">
                <select style={Input} value={form.mulai} onChange={e=>{ const m=e.target.value; const s=toMin(form.selesai)>toMin(m)?form.selesai:SLOTS.find(t=>toMin(t)>toMin(m))||form.selesai; setForm({...form,mulai:m,selesai:s}); }}>
                  {SLOTS.map(t=><option key={t}>{t}</option>)}
                </select>
              </F>
              <F label="Jam Selesai">
                <select style={Input} value={form.selesai} onChange={e=>setForm({...form,selesai:e.target.value})}>
                  {SLOTS.filter(t=>toMin(t)>toMin(form.mulai)).map(t=><option key={t}>{t}</option>)}
                </select>
              </F>
            </div>

            {/* Info strip */}
            <div style={{ background:"#FDE8F2", borderRadius:10, padding:"8px 12px", marginBottom:14, fontSize:12, color:"#D06090", fontWeight:700, display:"flex", gap:12, flexWrap:"wrap" }}>
              <span>⏱ {durasi(form.mulai,form.selesai)}</span>
              <span>📚 {form.sks} SKS</span>
              <span>🗓 {form.hari}, {form.mulai}–{form.selesai}</span>
            </div>

            <F label="Warna">
              <div style={{ display:"flex", gap:10, marginTop:4 }}>
                {COLORS.map((c,i)=>(
                  <div key={i} onClick={()=>setForm({...form,warna:i})}
                    style={{ width:26, height:26, borderRadius:"50%", background:c.dot, cursor:"pointer", outline:form.warna===i?`3px solid ${c.dot}`:"none", outlineOffset:2, transform:form.warna===i?"scale(1.2)":"scale(1)", transition:"transform .15s" }} />
                ))}
              </div>
            </F>

            <F label="Kepentingan">
              <div style={{ display:"flex", gap:8, marginTop:4, flexWrap:"wrap" }}>
                {Object.keys(BADGES).map(k=>(
                  <button key={k} onClick={()=>setForm({...form,penting:k})}
                    style={{ padding:"5px 12px", borderRadius:10, border:form.penting===k?"none":`1.5px solid ${BADGES[k].c}`, background:form.penting===k?BADGES[k].c:"transparent", color:form.penting===k?"#fff":BADGES[k].c, fontSize:12, fontWeight:700, cursor:"pointer" }}>
                    {BADGES[k].label}
                  </button>
                ))}
              </div>
            </F>

            <F label="Catatan">
              <textarea style={{ ...Input, minHeight:52, resize:"vertical" }} placeholder="Catatan tambahan..." value={form.catatan} onChange={e=>setForm({...form,catatan:e.target.value})} />
            </F>

            <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
              <button onClick={()=>{setForm(null);setEditId(null);}} style={{ padding:"8px 18px", borderRadius:12, border:"1.5px solid #F5C8DC", background:"transparent", color:"#D06090", fontWeight:700, cursor:"pointer", fontSize:13 }}>Batal</button>
              <button onClick={save} style={Btn}>{editId?"💾 Simpan":"✨ Tambahkan"}</button>
            </div>
          </div>
        </div>
      )}

      <footer style={{ textAlign:"center", padding:14, fontSize:11, color:"#DDB0C8", borderTop:"1px solid #F5DCE8" }}>
      </footer>
    </div>
  );
}

const Btn = { background:"linear-gradient(135deg,#FF85A8,#C860A0)", color:"#fff", border:"none", borderRadius:24, padding:"9px 20px", fontSize:13, fontWeight:700, cursor:"pointer", boxShadow:"0 4px 14px #FF85A844" };
const Input = { width:"100%", padding:"8px 12px", borderRadius:10, border:"1.5px solid #F5C8DC", background:"rgba(255,255,255,0.9)", fontSize:13, color:"#3D2035", fontFamily:"inherit", boxSizing:"border-box", outline:"none" };

function F({ label, children }) {
  return (
    <div style={{ marginBottom:12 }}>
      <label style={{ display:"block", fontSize:10, fontWeight:800, color:"#D06090", marginBottom:4, textTransform:"uppercase", letterSpacing:"0.5px" }}>{label}</label>
      {children}
    </div>
  );
}