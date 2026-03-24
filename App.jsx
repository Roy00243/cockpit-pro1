import { useState, useEffect, useCallback, useMemo } from "react";

// ================================================================
// THEME
// ================================================================
const C = {
  fond: "#080503", fond2: "#0D0A05", fond3: "#1A1205",
  titre: "#FF9E2C", texte: "#D4C4A8", muted: "#70583A",
  vert: "#40C070", rouge: "#EE4444", bleu: "#00B3FF",
  plb: "#FFD000", amber: "#FFA500", border: "#1A1205",
  purple: "#C060EE",
};

const DISC_COLORS = { PLB: C.plb, CHA: C.amber, VMC: C.vert, CLI: C.purple, MULTI: C.bleu };
const STATUTS = ["À VENIR", "EN COURS", "TERMINÉ", "RETARD", "BLOQUÉ"];
const STATUT_COLORS = { "À VENIR": C.muted, "EN COURS": C.bleu, "TERMINÉ": C.vert, "RETARD": C.rouge, "BLOQUÉ": C.rouge };

// ================================================================
// STORAGE
// ================================================================
function useStorage(key, def) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : def; }
    catch { return def; }
  });
  const set = useCallback((v) => {
    const next = typeof v === "function" ? v(val) : v;
    setVal(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  }, [key, val]);
  return [val, set];
}

// ================================================================
// DEFAULT DATA
// ================================================================
const DEFAULT_PROJECTS = [{
  id: "proj1", nom: "Mairie Saint-Herblain", client: "Mairie de Saint-Herblain",
  chef: "BUKASA Roy", semaine: 12, annee: 2026,
  disciplines: ["PLB", "CHA", "VMC"], budget: 512400,
  ouvriers: [
    { id: "OUV001", nom: "BUKASA", prenom: "Roy", fonction: "Chef PLB", statut: "ACTIF" },
    { id: "OUV002", nom: "N'DRI", prenom: "Aubin", fonction: "Plombier", statut: "ACTIF" },
    { id: "OUV003", nom: "FOUCHER", prenom: "Patrice", fonction: "Chauffagiste", statut: "ACTIF" },
    { id: "OUV004", nom: "GAUTIER", prenom: "Pierre", fonction: "VMC", statut: "ACTIF" },
  ],
  taches: [
    { id: "T001", titre: "Dépose sanitaires + tubes", zone: "R+3", disc: "PLB", semDeb: 12, semFin: 14, avancement: 0, statut: "À VENIR", assignee: "OUV002", priorite: "HAUTE" },
    { id: "T002", titre: "Pose radiateurs R+1 Aile Sud", zone: "R+1", disc: "CHA", semDeb: 13, semFin: 16, avancement: 0, statut: "À VENIR", assignee: "OUV003", priorite: "NORMALE" },
    { id: "T003", titre: "Réseaux VMC RDC", zone: "RDC", disc: "VMC", semDeb: 11, semFin: 13, avancement: 60, statut: "EN COURS", assignee: "OUV004", priorite: "HAUTE" },
    { id: "T004", titre: "Tuyautage EF-EC-EU", zone: "R+2", disc: "PLB", semDeb: 10, semFin: 12, avancement: 100, statut: "TERMINÉ", assignee: "OUV001", priorite: "NORMALE" },
    { id: "T005", titre: "Alimentation chaufferie", zone: "SS", disc: "CHA", semDeb: 9, semFin: 11, avancement: 80, statut: "RETARD", assignee: "OUV003", priorite: "CRITIQUE" },
  ],
  pointage: [],
  budgetLots: [
    { lot: "PLB", budget: 180000, depense: 45000, description: "Plomberie sanitaire" },
    { lot: "CHA", budget: 220000, depense: 88000, description: "Chauffage distribution" },
    { lot: "VMC", budget: 80000, depense: 12000, description: "Ventilation" },
    { lot: "CLI", budget: 32400, depense: 0, description: "Climatisation" },
  ],
}];

// ================================================================
// HELPERS
// ================================================================
const inputStyle = {
  width: "100%", padding: "10px 12px",
  background: "#080503", border: `1px solid ${C.titre}33`,
  borderRadius: 8, color: C.texte,
  fontFamily: "Consolas, monospace", fontSize: 12,
  outline: "none", boxSizing: "border-box",
};

const btnStyle = (color, full) => ({
  padding: "10px 12px", background: color + "22",
  border: `1px solid ${color}44`, borderRadius: 8,
  color, fontFamily: "Consolas, monospace",
  fontSize: 11, cursor: "pointer", fontWeight: "bold",
  ...(full ? { width: "100%" } : {}),
});

function Badge({ label, color }) {
  return (
    <span style={{
      padding: "2px 7px", borderRadius: 5, fontSize: 9,
      background: color + "22", color, border: `1px solid ${color}44`,
      fontFamily: "Consolas, monospace", fontWeight: "bold",
    }}>{label}</span>
  );
}

function ProgressBar({ pct, height = 6 }) {
  const color = pct >= 100 ? C.vert : pct > 80 ? C.rouge : pct > 50 ? C.amber : C.bleu;
  return (
    <div style={{ background: C.fond3, borderRadius: height, height, overflow: "hidden" }}>
      <div style={{
        width: `${Math.min(100, pct)}%`, height: "100%",
        background: color, borderRadius: height,
        transition: "width 0.5s ease",
      }} />
    </div>
  );
}

function formatEur(n) {
  return Number(n).toLocaleString("fr-FR") + " €";
}

// ================================================================
// HEADER
// ================================================================
function Header({ projet, onMenu }) {
  return (
    <div style={{
      background: "#060402", padding: "10px 16px 8px",
      display: "flex", justifyContent: "space-between", alignItems: "center",
      position: "sticky", top: 0, zIndex: 50,
      borderBottom: `1px solid ${C.titre}33`,
    }}>
      <div>
        <div style={{ fontSize: 9, color: C.muted, letterSpacing: 2 }}>⚡ COCKPIT CHANTIER PRO</div>
        <div style={{ fontSize: 12, color: C.titre, fontWeight: "bold" }}>{projet?.nom || "Aucun projet"}</div>
      </div>
      <button onClick={onMenu} style={{
        background: C.fond2, border: `1px solid ${C.titre}33`,
        borderRadius: 8, padding: "6px 12px",
        color: C.titre, fontSize: 13, cursor: "pointer",
      }}>☰</button>
    </div>
  );
}

// ================================================================
// TABBAR
// ================================================================
function TabBar({ active, setActive, alertCount }) {
  const tabs = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "taches", icon: "📋", label: "Tâches" },
    { id: "budget", icon: "💰", label: "Budget" },
    { id: "pointage", icon: "⏰", label: "Pointage" },
    { id: "ia", icon: "🤖", label: "IA" },
  ];
  return (
    <div style={{
      position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
      width: "100%", maxWidth: 430,
      background: "rgba(8,5,3,0.97)", borderTop: `1px solid ${C.titre}33`,
      display: "flex", zIndex: 100,
    }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => setActive(t.id)} style={{
          flex: 1, padding: "8px 2px 12px",
          background: "none", border: "none", cursor: "pointer",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
          position: "relative",
        }}>
          <span style={{ fontSize: 18, filter: active === t.id ? "none" : "grayscale(80%) opacity(0.4)" }}>
            {t.icon}
          </span>
          {t.id === "taches" && alertCount > 0 && (
            <div style={{
              position: "absolute", top: 4, right: "50%", marginRight: -18,
              background: C.rouge, color: "#fff", borderRadius: "50%",
              width: 16, height: 16, fontSize: 9, fontWeight: "bold",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>{alertCount}</div>
          )}
          <span style={{
            fontSize: 8, fontFamily: "Consolas, monospace",
            color: active === t.id ? C.titre : C.muted,
            fontWeight: active === t.id ? "bold" : "normal",
          }}>{t.label.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

// ================================================================
// PROJECT MODAL
// ================================================================
function ProjectModal({ projects, current, onSelect, onAdd, onClose }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ nom: "", client: "", chef: "" });

  const handleAdd = () => {
    if (!form.nom.trim()) return;
    onAdd({
      id: "proj_" + Date.now(), ...form,
      semaine: 1, annee: new Date().getFullYear(),
      disciplines: ["PLB", "CHA"], budget: 0,
      ouvriers: [], taches: [], pointage: [],
      budgetLots: [
        { lot: "PLB", budget: 0, depense: 0, description: "Plomberie" },
        { lot: "CHA", budget: 0, depense: 0, description: "Chauffage" },
        { lot: "VMC", budget: 0, depense: 0, description: "Ventilation" },
        { lot: "CLI", budget: 0, depense: 0, description: "Climatisation" },
      ],
    });
    setAdding(false);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 200, display: "flex", flexDirection: "column", justifyContent: "flex-end" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: C.fond2, borderRadius: "20px 20px 0 0",
        padding: "20px 16px 40px", maxHeight: "80vh", overflowY: "auto",
        border: `1px solid ${C.titre}33`,
      }}>
        <div style={{ fontSize: 12, color: C.titre, fontWeight: "bold", marginBottom: 16 }}>CHANGER DE PROJET</div>
        {projects.map(p => {
          const term = (p.taches || []).filter(t => t.statut === "TERMINÉ").length;
          const total = (p.taches || []).length;
          const pct = total ? Math.round(term / total * 100) : 0;
          return (
            <div key={p.id} onClick={() => { onSelect(p.id); onClose(); }} style={{
              background: current === p.id ? C.fond3 : C.fond,
              border: `1px solid ${current === p.id ? C.titre : C.titre + "22"}`,
              borderRadius: 12, padding: "12px 14px", marginBottom: 10, cursor: "pointer",
            }}>
              <div style={{ fontSize: 13, color: C.titre, fontWeight: "bold" }}>{p.nom}</div>
              <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>
                {p.client} • {(p.ouvriers || []).length} ouvriers • S{p.semaine} {p.annee}
              </div>
              <div style={{ marginTop: 8 }}>
                <ProgressBar pct={pct} />
                <div style={{ fontSize: 9, color: C.muted, marginTop: 4 }}>{pct}% — {term}/{total} tâches</div>
              </div>
            </div>
          );
        })}
        {adding ? (
          <div style={{ background: C.fond, border: `1px solid ${C.vert}33`, borderRadius: 12, padding: 14 }}>
            <input value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} placeholder="Nom du projet *" style={{ ...inputStyle, marginBottom: 8 }} />
            <input value={form.client} onChange={e => setForm({ ...form, client: e.target.value })} placeholder="Client / Maître d'ouvrage" style={{ ...inputStyle, marginBottom: 8 }} />
            <input value={form.chef} onChange={e => setForm({ ...form, chef: e.target.value })} placeholder="Chef de chantier" style={{ ...inputStyle, marginBottom: 10 }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={handleAdd} style={{ ...btnStyle(C.vert), flex: 1 }}>✅ CRÉER</button>
              <button onClick={() => setAdding(false)} style={{ ...btnStyle(C.rouge), flex: 1 }}>ANNULER</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setAdding(true)} style={{
            width: "100%", padding: 14, background: "none",
            border: `2px dashed ${C.vert}44`, borderRadius: 12, color: C.vert,
            fontFamily: "Consolas, monospace", fontSize: 12, cursor: "pointer",
          }}>+ NOUVEAU PROJET</button>
        )}
      </div>
    </div>
  );
}

// ================================================================
// DASHBOARD
// ================================================================
function Dashboard({ projet, onUpdateProjet }) {
  const taches = projet.taches || [];
  const alertes = taches.filter(t => t.statut === "RETARD" || (t.statut === "EN COURS" && t.semFin < projet.semaine && t.avancement < 100));
  const terminees = taches.filter(t => t.statut === "TERMINÉ").length;
  const avancementGlobal = taches.length ? Math.round(taches.reduce((s, t) => s + t.avancement, 0) / taches.length) : 0;
  const budgetTotal = (projet.budgetLots || []).reduce((s, b) => s + (b.budget || 0), 0);
  const depenseTotal = (projet.budgetLots || []).reduce((s, b) => s + (b.depense || 0), 0);
  const budgetPct = budgetTotal > 0 ? Math.round(depenseTotal / budgetTotal * 100) : 0;

  const kpis = [
    { label: "Budget", value: formatEur(budgetTotal), color: C.plb, icon: "💰" },
    { label: "Ouvriers", value: (projet.ouvriers || []).filter(o => o.statut === "ACTIF").length, color: C.vert, icon: "👷" },
    { label: "Avancement", value: avancementGlobal + "%", color: avancementGlobal > 70 ? C.vert : avancementGlobal > 30 ? C.amber : C.rouge, icon: "📈" },
    { label: "Alertes", value: alertes.length, color: alertes.length > 0 ? C.rouge : C.vert, icon: alertes.length > 0 ? "🚨" : "✅" },
  ];

  return (
    <div style={{ padding: "16px 16px 100px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        {kpis.map((k, i) => (
          <div key={i} style={{ background: C.fond2, borderRadius: 12, padding: 14, border: `1px solid ${k.color}22` }}>
            <div style={{ fontSize: 18, marginBottom: 6 }}>{k.icon}</div>
            <div style={{ fontSize: 18, color: k.color, fontWeight: "bold", fontFamily: "Consolas, monospace" }}>{k.value}</div>
            <div style={{ fontSize: 9, color: C.muted, letterSpacing: 1 }}>{k.label.toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* Avancement global */}
      <div style={{ background: C.fond2, borderRadius: 16, padding: "14px 16px", marginBottom: 16, border: `1px solid ${C.titre}22` }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontSize: 10, color: C.titre, fontWeight: "bold", letterSpacing: 2 }}>AVANCEMENT GLOBAL</div>
          <div style={{ fontSize: 12, color: C.titre, fontWeight: "bold" }}>{terminees}/{taches.length}</div>
        </div>
        <ProgressBar pct={avancementGlobal} height={10} />
        <div style={{ fontSize: 10, color: C.muted, marginTop: 6, textAlign: "right" }}>{avancementGlobal}% complété</div>
      </div>

      {/* Budget synthèse */}
      <div style={{ background: C.fond2, borderRadius: 16, padding: "14px 16px", marginBottom: 16, border: `1px solid ${C.plb}22` }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontSize: 10, color: C.plb, fontWeight: "bold", letterSpacing: 2 }}>BUDGET GLOBAL</div>
          <div style={{ fontSize: 10, color: budgetPct > 90 ? C.rouge : C.vert }}>{budgetPct}% consommé</div>
        </div>
        <ProgressBar pct={budgetPct} height={8} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ fontSize: 11, color: C.muted }}>Dépensé : {formatEur(depenseTotal)}</span>
          <span style={{ fontSize: 11, color: C.plb, fontWeight: "bold" }}>Total : {formatEur(budgetTotal)}</span>
        </div>
        <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: budgetTotal - depenseTotal > 0 ? C.vert : C.rouge, fontWeight: "bold" }}>
            Restant : {formatEur(budgetTotal - depenseTotal)}
          </span>
        </div>
      </div>

      {/* Alertes */}
      {alertes.length > 0 && (
        <div style={{ background: C.fond2, borderRadius: 16, padding: "14px 16px", marginBottom: 16, border: `1px solid ${C.rouge}44` }}>
          <div style={{ fontSize: 10, color: C.rouge, fontWeight: "bold", letterSpacing: 2, marginBottom: 12 }}>🚨 ALERTES RETARDS</div>
          {alertes.map(t => (
            <div key={t.id} style={{ marginBottom: 8, paddingBottom: 8, borderBottom: `1px solid ${C.rouge}22` }}>
              <div style={{ fontSize: 11, color: C.rouge, fontWeight: "bold" }}>⚠️ {t.titre}</div>
              <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{t.zone} • {t.disc} • Fin S{t.semFin} • {t.avancement}%</div>
            </div>
          ))}
        </div>
      )}

      {/* Semaine */}
      <div style={{ background: C.fond2, borderRadius: 16, padding: "14px 16px", border: `1px solid ${C.bleu}22` }}>
        <div style={{ fontSize: 10, color: C.bleu, fontWeight: "bold", letterSpacing: 2, marginBottom: 10 }}>SEMAINE EN COURS</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => onUpdateProjet({ ...projet, semaine: Math.max(1, projet.semaine - 1) })}
            style={{ ...btnStyle(C.muted), padding: "8px 14px" }}>◀</button>
          <div style={{ flex: 1, textAlign: "center", fontSize: 20, color: C.bleu, fontWeight: "bold", fontFamily: "Consolas, monospace" }}>
            S{projet.semaine} {projet.annee}
          </div>
          <button onClick={() => onUpdateProjet({ ...projet, semaine: Math.min(52, projet.semaine + 1) })}
            style={{ ...btnStyle(C.bleu), padding: "8px 14px" }}>▶</button>
        </div>
      </div>
    </div>
  );
}

// ================================================================
// BUDGET PAR LOT — COMPLET ET MODIFIABLE
// ================================================================
function BudgetScreen({ projet, onUpdateProjet }) {
  const [editing, setEditing] = useState(null);
  const [addingLot, setAddingLot] = useState(false);
  const [newLot, setNewLot] = useState({ lot: "", description: "", budget: 0, depense: 0 });
  const [addingDepense, setAddingDepense] = useState(null);
  const [depenseForm, setDepenseForm] = useState({ montant: "", description: "", date: new Date().toLocaleDateString("fr-FR") });

  const lots = projet.budgetLots || [];
  const budgetTotal = lots.reduce((s, b) => s + (b.budget || 0), 0);
  const depenseTotal = lots.reduce((s, b) => s + (b.depense || 0), 0);
  const restant = budgetTotal - depenseTotal;

  const updateLot = (idx, changes) => {
    const updated = lots.map((l, i) => i === idx ? { ...l, ...changes } : l);
    onUpdateProjet({ ...projet, budgetLots: updated });
    setEditing(null);
  };

  const deleteLot = (idx) => {
    onUpdateProjet({ ...projet, budgetLots: lots.filter((_, i) => i !== idx) });
  };

  const addLot = () => {
    if (!newLot.lot.trim()) return;
    onUpdateProjet({ ...projet, budgetLots: [...lots, { ...newLot, lot: newLot.lot.toUpperCase() }] });
    setNewLot({ lot: "", description: "", budget: 0, depense: 0 });
    setAddingLot(false);
  };

  const addDepense = (idx) => {
    const montant = parseFloat(depenseForm.montant);
    if (isNaN(montant) || montant <= 0) return;
    const lot = lots[idx];
    const history = lot.history || [];
    updateLot(idx, {
      depense: (lot.depense || 0) + montant,
      history: [...history, { montant, description: depenseForm.description, date: depenseForm.date }]
    });
    setDepenseForm({ montant: "", description: "", date: new Date().toLocaleDateString("fr-FR") });
    setAddingDepense(null);
  };

  const exportBudgetCSV = () => {
    let csv = `BUDGET PAR LOT — ${projet.nom}\n`;
    csv += "LOT;DESCRIPTION;BUDGET;DÉPENSÉ;RESTANT;%\n";
    lots.forEach(b => {
      const pct = b.budget > 0 ? Math.round(b.depense / b.budget * 100) : 0;
      csv += `${b.lot};${b.description};${b.budget};${b.depense};${b.budget - b.depense};${pct}%\n`;
    });
    csv += `\nTOTAL;;${budgetTotal};${depenseTotal};${restant};\n`;
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `Budget_${projet.nom.replace(/\s/g, "_")}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: "16px 16px 100px" }}>
      {/* Header synthèse */}
      <div style={{ background: C.fond2, borderRadius: 16, padding: "14px 16px", marginBottom: 16, border: `1px solid ${C.plb}33` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontSize: 10, color: C.plb, fontWeight: "bold", letterSpacing: 2 }}>💰 BUDGET GLOBAL</div>
          <button onClick={exportBudgetCSV} style={{ ...btnStyle(C.vert), padding: "5px 10px", fontSize: 9 }}>📤 CSV</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
          {[
            { label: "TOTAL", value: formatEur(budgetTotal), color: C.plb },
            { label: "DÉPENSÉ", value: formatEur(depenseTotal), color: depenseTotal / budgetTotal > 0.9 ? C.rouge : C.amber },
            { label: "RESTANT", value: formatEur(restant), color: restant >= 0 ? C.vert : C.rouge },
          ].map((k, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 10, color: k.color, fontWeight: "bold", fontFamily: "Consolas, monospace" }}>{k.value}</div>
              <div style={{ fontSize: 8, color: C.muted, marginTop: 2 }}>{k.label}</div>
            </div>
          ))}
        </div>
        <ProgressBar pct={budgetTotal > 0 ? Math.round(depenseTotal / budgetTotal * 100) : 0} height={8} />
        <div style={{ fontSize: 10, color: C.muted, marginTop: 4, textAlign: "right" }}>
          {budgetTotal > 0 ? Math.round(depenseTotal / budgetTotal * 100) : 0}% consommé
        </div>
      </div>

      {/* Lots */}
      {lots.map((b, idx) => {
        const pct = b.budget > 0 ? Math.round((b.depense || 0) / b.budget * 100) : 0;
        const discColor = DISC_COLORS[b.lot] || C.titre;
        const isEditing = editing === idx;
        const isAddingDep = addingDepense === idx;

        return (
          <div key={idx} style={{ marginBottom: 12 }}>
            <div style={{
              background: C.fond2, borderRadius: isEditing || isAddingDep ? "12px 12px 0 0" : 12,
              padding: "14px 16px",
              border: `1px solid ${discColor}33`,
              borderLeft: `3px solid ${discColor}`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 14, color: discColor, fontWeight: "bold", fontFamily: "Consolas, monospace" }}>{b.lot}</div>
                  <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{b.description}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: pct > 90 ? C.rouge : pct > 70 ? C.amber : C.vert, fontWeight: "bold" }}>
                    {pct}%
                  </div>
                  <div style={{ fontSize: 9, color: C.muted }}>{formatEur(b.depense || 0)} / {formatEur(b.budget)}</div>
                </div>
              </div>

              <ProgressBar pct={pct} height={6} />

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontSize: 10, color: (b.budget - (b.depense || 0)) >= 0 ? C.vert : C.rouge }}>
                  Restant : {formatEur(b.budget - (b.depense || 0))}
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => setAddingDepense(isAddingDep ? null : idx)} style={{
                    ...btnStyle(C.vert), padding: "4px 8px", fontSize: 9
                  }}>+ Dépense</button>
                  <button onClick={() => setEditing(isEditing ? null : idx)} style={{
                    ...btnStyle(C.bleu), padding: "4px 8px", fontSize: 9
                  }}>✏️</button>
                  <button onClick={() => deleteLot(idx)} style={{
                    ...btnStyle(C.rouge), padding: "4px 8px", fontSize: 9
                  }}>🗑</button>
                </div>
              </div>

              {/* Historique dépenses */}
              {(b.history || []).length > 0 && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${discColor}22` }}>
                  <div style={{ fontSize: 9, color: C.muted, marginBottom: 6, letterSpacing: 1 }}>HISTORIQUE</div>
                  {(b.history || []).slice(-3).reverse().map((h, hi) => (
                    <div key={hi} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 10, color: C.texte }}>{h.description || "Dépense"}</span>
                      <span style={{ fontSize: 10, color: C.rouge, fontWeight: "bold" }}>-{formatEur(h.montant)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Formulaire édition lot */}
            {isEditing && (
              <div style={{ background: C.fond, borderRadius: "0 0 12px 12px", border: `1px solid ${discColor}33`, borderTop: "none", padding: "12px 14px" }}>
                <div style={{ fontSize: 10, color: C.bleu, fontWeight: "bold", marginBottom: 10 }}>MODIFIER LOT</div>
                <input defaultValue={b.description}
                  onChange={e => { lots[idx] = { ...b, description: e.target.value }; }}
                  placeholder="Description" style={{ ...inputStyle, marginBottom: 8 }} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>BUDGET (€)</div>
                    <input type="number" defaultValue={b.budget}
                      onChange={e => { lots[idx] = { ...b, budget: parseFloat(e.target.value) || 0 }; }}
                      style={inputStyle} />
                  </div>
                  <div>
                    <div style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>DÉPENSÉ (€)</div>
                    <input type="number" defaultValue={b.depense}
                      onChange={e => { lots[idx] = { ...b, depense: parseFloat(e.target.value) || 0 }; }}
                      style={inputStyle} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => updateLot(idx, lots[idx])} style={{ ...btnStyle(C.vert), flex: 1 }}>💾 SAUVER</button>
                  <button onClick={() => setEditing(null)} style={{ ...btnStyle(C.rouge), flex: 1 }}>ANNULER</button>
                </div>
              </div>
            )}

            {/* Formulaire ajout dépense */}
            {isAddingDep && (
              <div style={{ background: C.fond, borderRadius: "0 0 12px 12px", border: `1px solid ${C.vert}33`, borderTop: "none", padding: "12px 14px" }}>
                <div style={{ fontSize: 10, color: C.vert, fontWeight: "bold", marginBottom: 10 }}>NOUVELLE DÉPENSE — {b.lot}</div>
                <input type="number" value={depenseForm.montant}
                  onChange={e => setDepenseForm({ ...depenseForm, montant: e.target.value })}
                  placeholder="Montant (€) *" style={{ ...inputStyle, marginBottom: 8 }} />
                <input value={depenseForm.description}
                  onChange={e => setDepenseForm({ ...depenseForm, description: e.target.value })}
                  placeholder="Description (ex: Facture fournitures)" style={{ ...inputStyle, marginBottom: 8 }} />
                <input value={depenseForm.date}
                  onChange={e => setDepenseForm({ ...depenseForm, date: e.target.value })}
                  placeholder="Date" style={{ ...inputStyle, marginBottom: 10 }} />
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => addDepense(idx)} style={{ ...btnStyle(C.vert), flex: 1 }}>✅ VALIDER</button>
                  <button onClick={() => setAddingDepense(null)} style={{ ...btnStyle(C.rouge), flex: 1 }}>ANNULER</button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Ajouter lot */}
      {addingLot ? (
        <div style={{ background: C.fond2, border: `1px solid ${C.plb}33`, borderRadius: 12, padding: 14, marginTop: 6 }}>
          <div style={{ fontSize: 11, color: C.plb, fontWeight: "bold", marginBottom: 10 }}>NOUVEAU LOT</div>
          <input value={newLot.lot} onChange={e => setNewLot({ ...newLot, lot: e.target.value.toUpperCase() })}
            placeholder="Code lot (ex: GO, ELEC, PLB)" style={{ ...inputStyle, marginBottom: 8 }} />
          <input value={newLot.description} onChange={e => setNewLot({ ...newLot, description: e.target.value })}
            placeholder="Description" style={{ ...inputStyle, marginBottom: 8 }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>BUDGET (€)</div>
              <input type="number" value={newLot.budget} onChange={e => setNewLot({ ...newLot, budget: parseFloat(e.target.value) || 0 })} style={inputStyle} />
            </div>
            <div>
              <div style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>DÉPENSÉ (€)</div>
              <input type="number" value={newLot.depense} onChange={e => setNewLot({ ...newLot, depense: parseFloat(e.target.value) || 0 })} style={inputStyle} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={addLot} style={{ ...btnStyle(C.plb), flex: 1 }}>✅ AJOUTER</button>
            <button onClick={() => setAddingLot(false)} style={{ ...btnStyle(C.rouge), flex: 1 }}>ANNULER</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAddingLot(true)} style={{
          width: "100%", padding: 14, marginTop: 6,
          background: "none", border: `2px dashed ${C.plb}44`,
          borderRadius: 12, color: C.plb,
          fontFamily: "Consolas, monospace", fontSize: 12, cursor: "pointer",
        }}>+ AJOUTER UN LOT</button>
      )}
    </div>
  );
}

// ================================================================
// TACHES
// ================================================================
function TachesScreen({ projet, onUpdateProjet }) {
  const [filter, setFilter] = useState("TOUT");
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ titre: "", zone: "", disc: "PLB", semDeb: projet.semaine, semFin: projet.semaine + 2, avancement: 0, statut: "À VENIR", assignee: "", priorite: "NORMALE" });

  const taches = projet.taches || [];
  const filters = ["TOUT", "EN COURS", "RETARD", "À VENIR", "TERMINÉ", "BLOQUÉ"];
  const filtered = filter === "TOUT" ? taches : taches.filter(t => t.statut === filter);
  const alertes = taches.filter(t => t.statut === "RETARD" || (t.statut === "EN COURS" && t.semFin < projet.semaine && t.avancement < 100));

  const nextId = () => "T" + String(taches.length + 1).padStart(3, "0");
  const addTache = () => {
    if (!form.titre.trim()) return;
    onUpdateProjet({ ...projet, taches: [...taches, { ...form, id: nextId() }] });
    setAdding(false);
    setForm({ titre: "", zone: "", disc: "PLB", semDeb: projet.semaine, semFin: projet.semaine + 2, avancement: 0, statut: "À VENIR", assignee: "", priorite: "NORMALE" });
  };
  const updateTache = (id, changes) => onUpdateProjet({ ...projet, taches: taches.map(t => t.id === id ? { ...t, ...changes } : t) });
  const deleteTache = (id) => { onUpdateProjet({ ...projet, taches: taches.filter(t => t.id !== id) }); setSelected(null); };
  const getOuvrierNom = (id) => { const o = (projet.ouvriers || []).find(o => o.id === id); return o ? `${o.nom} ${o.prenom}` : "Non assigné"; };
  const prioriteColor = { CRITIQUE: C.rouge, HAUTE: C.amber, NORMALE: C.bleu, BASSE: C.muted };

  return (
    <div style={{ padding: "16px 16px 100px" }}>
      {alertes.length > 0 && (
        <div style={{ background: C.rouge + "11", border: `1px solid ${C.rouge}44`, borderRadius: 12, padding: "10px 14px", marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: C.rouge, fontWeight: "bold" }}>🚨 {alertes.length} tâche(s) en retard</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 6, marginBottom: 14, overflowX: "auto", paddingBottom: 4 }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 10px", whiteSpace: "nowrap",
            background: filter === f ? C.titre + "33" : C.fond2,
            border: `1px solid ${filter === f ? C.titre : C.titre + "22"}`,
            borderRadius: 8, color: filter === f ? C.titre : C.muted,
            fontFamily: "Consolas, monospace", fontSize: 9, fontWeight: "bold", cursor: "pointer",
          }}>
            {f} ({f === "TOUT" ? taches.length : taches.filter(t => t.statut === f).length})
          </button>
        ))}
      </div>

      {filtered.map(t => (
        <div key={t.id} style={{ marginBottom: 10 }}>
          <div onClick={() => setSelected(selected === t.id ? null : t.id)} style={{
            background: selected === t.id ? C.fond3 : C.fond2,
            borderRadius: selected === t.id ? "12px 12px 0 0" : 12,
            padding: "12px 14px", cursor: "pointer",
            border: `1px solid ${STATUT_COLORS[t.statut] + "44"}`,
            borderLeft: `3px solid ${DISC_COLORS[t.disc] || C.titre}`,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div style={{ flex: 1, marginRight: 8 }}>
                <div style={{ fontSize: 12, color: C.texte, fontWeight: "bold", marginBottom: 4 }}>{t.titre}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <Badge label={t.disc} color={DISC_COLORS[t.disc] || C.titre} />
                  <Badge label={t.zone} color={C.muted} />
                  <Badge label={t.statut} color={STATUT_COLORS[t.statut]} />
                  <Badge label={t.priorite} color={prioriteColor[t.priorite] || C.muted} />
                </div>
              </div>
              <div style={{ fontSize: 14, color: t.avancement === 100 ? C.vert : C.titre, fontWeight: "bold" }}>{t.avancement}%</div>
            </div>
            <ProgressBar pct={t.avancement} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <span style={{ fontSize: 9, color: C.muted }}>S{t.semDeb} → S{t.semFin}</span>
              <span style={{ fontSize: 9, color: C.muted }}>{getOuvrierNom(t.assignee)}</span>
            </div>
          </div>

          {selected === t.id && (
            <div style={{ background: C.fond, borderRadius: "0 0 12px 12px", border: `1px solid ${STATUT_COLORS[t.statut]}44`, borderTop: "none", padding: "12px 14px" }}>
              {editing === t.id ? (
                <TacheForm form={t} ouvriers={projet.ouvriers} onChange={(f) => updateTache(t.id, f)} onSave={() => setEditing(null)} onCancel={() => setEditing(null)} semaine={projet.semaine} />
              ) : (
                <>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 10, color: C.titre }}>Avancement</span>
                      <span style={{ fontSize: 10, color: C.vert, fontWeight: "bold" }}>{t.avancement}%</span>
                    </div>
                    <input type="range" min="0" max="100" step="5" value={t.avancement}
                      onChange={e => { const pct = parseInt(e.target.value); updateTache(t.id, { avancement: pct, statut: pct === 100 ? "TERMINÉ" : pct > 0 ? "EN COURS" : t.statut }); }}
                      style={{ width: "100%", accentColor: C.vert }} />
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                    {STATUTS.map(s => (
                      <button key={s} onClick={() => updateTache(t.id, { statut: s })} style={{
                        padding: "4px 8px", background: t.statut === s ? STATUT_COLORS[s] + "33" : C.fond2,
                        border: `1px solid ${t.statut === s ? STATUT_COLORS[s] : C.muted + "33"}`,
                        borderRadius: 6, color: t.statut === s ? STATUT_COLORS[s] : C.muted,
                        fontFamily: "Consolas, monospace", fontSize: 9, cursor: "pointer",
                      }}>{s}</button>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setEditing(t.id)} style={{ ...btnStyle(C.bleu), flex: 1 }}>✏️ Modifier</button>
                    <button onClick={() => deleteTache(t.id)} style={{ ...btnStyle(C.rouge), flex: 1 }}>🗑 Suppr</button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ))}

      {adding ? (
        <div style={{ background: C.fond2, border: `1px solid ${C.vert}33`, borderRadius: 12, padding: 14, marginTop: 10 }}>
          <div style={{ fontSize: 11, color: C.vert, fontWeight: "bold", marginBottom: 10 }}>NOUVELLE TÂCHE</div>
          <TacheForm form={form} ouvriers={projet.ouvriers} onChange={setForm} onSave={addTache} onCancel={() => setAdding(false)} semaine={projet.semaine} />
        </div>
      ) : (
        <button onClick={() => setAdding(true)} style={{
          width: "100%", padding: 14, marginTop: 6,
          background: "none", border: `2px dashed ${C.vert}44`,
          borderRadius: 12, color: C.vert,
          fontFamily: "Consolas, monospace", fontSize: 12, cursor: "pointer",
        }}>+ AJOUTER UNE TÂCHE</button>
      )}
    </div>
  );
}

function TacheForm({ form, ouvriers, onChange, onSave, onCancel, semaine }) {
  return (
    <>
      <input value={form.titre} onChange={e => onChange({ ...form, titre: e.target.value })} placeholder="Titre *" style={{ ...inputStyle, marginBottom: 8 }} />
      <input value={form.zone} onChange={e => onChange({ ...form, zone: e.target.value })} placeholder="Zone (RDC, R+1...)" style={{ ...inputStyle, marginBottom: 8 }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <select value={form.disc} onChange={e => onChange({ ...form, disc: e.target.value })} style={inputStyle}>
          {["PLB", "CHA", "VMC", "CLI", "MULTI"].map(d => <option key={d}>{d}</option>)}
        </select>
        <select value={form.priorite} onChange={e => onChange({ ...form, priorite: e.target.value })} style={inputStyle}>
          {["CRITIQUE", "HAUTE", "NORMALE", "BASSE"].map(p => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>SEM. DÉBUT</div>
          <input type="number" min="1" max="52" value={form.semDeb} onChange={e => onChange({ ...form, semDeb: parseInt(e.target.value) })} style={inputStyle} />
        </div>
        <div>
          <div style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>SEM. FIN</div>
          <input type="number" min="1" max="52" value={form.semFin} onChange={e => onChange({ ...form, semFin: parseInt(e.target.value) })} style={inputStyle} />
        </div>
      </div>
      <select value={form.assignee} onChange={e => onChange({ ...form, assignee: e.target.value })} style={{ ...inputStyle, marginBottom: 8 }}>
        <option value="">Non assigné</option>
        {(ouvriers || []).filter(o => o.statut === "ACTIF").map(o => <option key={o.id} value={o.id}>{o.nom} {o.prenom}</option>)}
      </select>
      <select value={form.statut} onChange={e => onChange({ ...form, statut: e.target.value })} style={{ ...inputStyle, marginBottom: 12 }}>
        {STATUTS.map(s => <option key={s}>{s}</option>)}
      </select>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={onSave} style={{ ...btnStyle(C.vert), flex: 1 }}>✅ VALIDER</button>
        <button onClick={onCancel} style={{ ...btnStyle(C.rouge), flex: 1 }}>ANNULER</button>
      </div>
    </>
  );
}

// ================================================================
// POINTAGE
// ================================================================
function PointageScreen({ projet, onUpdateProjet }) {
  const jours = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];
  const actifs = (projet.ouvriers || []).filter(o => o.statut === "ACTIF");
  const semKey = `S${projet.semaine}_${projet.annee}`;

  const getH = (ouvrId, jour) => {
    const sem = (projet.pointage || []).find(p => p.semaine === semKey);
    return sem?.data?.[ouvrId]?.[jour] ?? "";
  };

  const setH = (ouvrId, jour, val) => {
    const existIdx = (projet.pointage || []).findIndex(p => p.semaine === semKey);
    let newP = [...(projet.pointage || [])];
    if (existIdx >= 0) {
      const s = { ...newP[existIdx], data: { ...newP[existIdx].data } };
      s.data[ouvrId] = { ...(s.data[ouvrId] || {}), [jour]: val };
      newP[existIdx] = s;
    } else {
      newP.push({ semaine: semKey, data: { [ouvrId]: { [jour]: val } } });
    }
    onUpdateProjet({ ...projet, pointage: newP });
  };

  const total = (ouvrId) => jours.reduce((s, j) => s + (parseFloat(getH(ouvrId, j)) || 0), 0);
  const totalSem = actifs.reduce((s, o) => s + total(o.id), 0);

  const exportCSV = () => {
    let csv = `POINTAGE ${semKey} — ${projet.nom}\n`;
    csv += "NOM;PRENOM;" + jours.join(";") + ";TOTAL\n";
    actifs.forEach(o => { csv += [o.nom, o.prenom, ...jours.map(j => getH(o.id, j) || "0"), total(o.id)].join(";") + "\n"; });
    csv += `\nTOTAL;;;;;;;${totalSem}\n`;
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `Pointage_${semKey}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: "16px 16px 100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 10, color: C.titre, letterSpacing: 2, fontWeight: "bold" }}>⏰ POINTAGE</div>
          <div style={{ fontSize: 12, color: C.bleu, fontWeight: "bold" }}>{semKey} — {totalSem}h</div>
        </div>
        <button onClick={exportCSV} style={{ ...btnStyle(C.vert), padding: "6px 12px", fontSize: 10 }}>📤 CSV</button>
      </div>

      {actifs.length === 0 && <div style={{ textAlign: "center", color: C.muted, padding: 40 }}>Aucun ouvrier actif</div>}

      {actifs.map(o => (
        <div key={o.id} style={{ background: C.fond2, borderRadius: 12, padding: "12px 14px", marginBottom: 12, border: `1px solid ${C.titre}22` }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 12, color: C.titre, fontWeight: "bold" }}>{o.nom} {o.prenom}</div>
            <div style={{ fontSize: 14, color: total(o.id) > 0 ? C.vert : C.muted, fontWeight: "bold" }}>{total(o.id)}h</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3 }}>
            {jours.map(j => (
              <div key={j} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 7, color: ["SAM", "DIM"].includes(j) ? C.rouge : C.muted, marginBottom: 3 }}>{j}</div>
                <input type="number" min="0" max="12" step="0.5" value={getH(o.id, j)}
                  onChange={e => setH(o.id, j, e.target.value)}
                  style={{
                    width: "100%", padding: "5px 2px", textAlign: "center",
                    background: getH(o.id, j) ? C.fond3 : C.fond,
                    border: `1px solid ${getH(o.id, j) ? C.vert + "66" : C.border}`,
                    borderRadius: 5, color: C.vert,
                    fontFamily: "Consolas, monospace", fontSize: 10,
                    outline: "none", boxSizing: "border-box",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ================================================================
// IA
// ================================================================
function IAScreen({ projet }) {
  const [prompt, setPrompt] = useState("");
  const [disc, setDisc] = useState((projet.disciplines || ["PLB"])[0]);
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useStorage(`ia_history_${projet.id}`, []);

  const analyser = async () => {
    if (!prompt.trim()) return;
    setLoading(true); setResponse("");
    const actifs = (projet.ouvriers || []).filter(o => o.statut === "ACTIF");
    const equipe = actifs.map(o => `${o.nom} ${o.prenom} (${o.fonction})`).join(", ");
    const brief = `Expert CVC senior. CHANTIER : ${projet.nom} | DISCIPLINE : ${disc} | ÉQUIPE : ${equipe} | S${projet.semaine} ${projet.annee}\n\nSITUATION : ${prompt}\n\nAnalyse structurée :\n1. IDENTIFICATION\n2. EXTRACTION éléments\n3. COMMANDE MATÉRIEL : Article | Qté | J-7/J-15/J-30\n4. MÉTHODE D'ATTAQUE\n5. PLANNING estimatif\n6. INCOHÉRENCES niveaux 1/2/3\n\nSois concis et opérationnel.`;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: brief }] }),
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "Erreur.";
      setResponse(text);
      setHistory(h => [{ id: Date.now(), disc, prompt: prompt.slice(0, 50) + "...", date: new Date().toLocaleDateString("fr-FR") }, ...h.slice(0, 9)]);
    } catch { setResponse("Erreur de connexion."); }
    setLoading(false);
  };

  return (
    <div style={{ padding: "16px 16px 100px" }}>
      <div style={{ fontSize: 10, color: C.bleu, letterSpacing: 2, fontWeight: "bold", marginBottom: 14 }}>🤖 IA — ANALYSE PLANS CVC</div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
        {(projet.disciplines?.length ? projet.disciplines : ["PLB", "CHA", "VMC", "CLI"]).map(d => (
          <button key={d} onClick={() => setDisc(d)} style={{
            padding: "6px 14px",
            background: disc === d ? (DISC_COLORS[d] || C.titre) + "33" : C.fond2,
            border: `1px solid ${disc === d ? (DISC_COLORS[d] || C.titre) : (DISC_COLORS[d] || C.titre) + "33"}`,
            borderRadius: 8, color: disc === d ? (DISC_COLORS[d] || C.titre) : C.muted,
            fontFamily: "Consolas, monospace", fontSize: 11, fontWeight: "bold", cursor: "pointer",
          }}>{d}</button>
        ))}
      </div>
      <textarea value={prompt} onChange={e => setPrompt(e.target.value)}
        placeholder={`Décris le plan ${disc} ou la situation terrain...`}
        rows={6} style={{ ...inputStyle, resize: "none", lineHeight: 1.6, marginBottom: 12 }} />
      <button onClick={analyser} disabled={loading} style={{
        width: "100%", padding: 14, marginBottom: 14,
        background: loading ? C.muted : `linear-gradient(135deg, ${C.bleu}, #0066AA)`,
        border: "none", borderRadius: 12, color: "#fff",
        fontFamily: "Consolas, monospace", fontSize: 13, fontWeight: "bold",
        cursor: loading ? "wait" : "pointer",
      }}>{loading ? "⚙️ ANALYSE EN COURS..." : "🔍 ANALYSER"}</button>
      {response && (
        <div style={{ background: C.fond2, borderRadius: 12, padding: 14, border: `1px solid ${C.bleu}33`, marginBottom: 14 }}>
          <div style={{ fontSize: 10, color: C.bleu, fontWeight: "bold", marginBottom: 10 }}>✅ ANALYSE {disc}</div>
          <div style={{ maxHeight: "40vh", overflowY: "auto" }}>
            {response.split("\n").map((line, i) => (
              <div key={i} style={{
                fontSize: /^\d+\./.test(line.trim()) ? 12 : 11,
                color: /^\d+\./.test(line.trim()) ? C.titre : C.texte,
                fontFamily: "Consolas, monospace",
                fontWeight: /^\d+\./.test(line.trim()) ? "bold" : "normal",
                marginBottom: 3, lineHeight: 1.6,
              }}>{line || "\u00a0"}</div>
            ))}
          </div>
        </div>
      )}
      {history.length > 0 && (
        <div style={{ background: C.fond2, borderRadius: 12, padding: 14, border: `1px solid ${C.titre}22` }}>
          <div style={{ fontSize: 10, color: C.titre, fontWeight: "bold", marginBottom: 10 }}>📚 HISTORIQUE</div>
          {history.map(h => (
            <div key={h.id} style={{ fontSize: 10, color: C.muted, marginBottom: 6 }}>{h.date} • [{h.disc}] {h.prompt}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ================================================================
// MAIN APP
// ================================================================
export default function CockpitProMobile() {
  const [projects, setProjects] = useStorage("cockpit_projects_v3", DEFAULT_PROJECTS);
  const [currentId, setCurrentId] = useStorage("cockpit_current_v3", "proj1");
  const [tab, setTab] = useState("dashboard");
  const [showMenu, setShowMenu] = useState(false);

  const projet = projects.find(p => p.id === currentId) || projects[0];

  const updateProjet = useCallback((updated) => {
    setProjects(ps => ps.map(p => p.id === updated.id ? updated : p));
  }, [setProjects]);

  const addProject = (newP) => { setProjects(ps => [...ps, newP]); setCurrentId(newP.id); };

  const alertCount = useMemo(() => {
    const taches = projet?.taches || [];
    return taches.filter(t => t.statut === "RETARD" || (t.statut === "EN COURS" && t.semFin < (projet?.semaine || 0) && t.avancement < 100)).length;
  }, [projet]);

  const screens = {
    dashboard: <Dashboard projet={projet} onUpdateProjet={updateProjet} />,
    taches: <TachesScreen projet={projet} onUpdateProjet={updateProjet} />,
    budget: <BudgetScreen projet={projet} onUpdateProjet={updateProjet} />,
    pointage: <PointageScreen projet={projet} onUpdateProjet={updateProjet} />,
    ia: <IAScreen projet={projet} />,
  };

  if (!projet) return <div style={{ background: C.fond, color: C.texte, padding: 20 }}>Chargement...</div>;

  return (
    <div style={{ background: C.fond, minHeight: "100vh", maxWidth: 430, margin: "0 auto", fontFamily: "Consolas, monospace" }}>
      <Header projet={projet} onMenu={() => setShowMenu(true)} />
      <div style={{ overflowY: "auto", height: "calc(100vh - 44px)" }}>
        {screens[tab]}
      </div>
      <TabBar active={tab} setActive={setTab} alertCount={alertCount} />
      {showMenu && (
        <ProjectModal
          projects={projects} current={currentId}
          onSelect={setCurrentId} onAdd={addProject}
          onClose={() => setShowMenu(false)}
        />
      )}
    </div>
  );
}
