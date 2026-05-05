import { useState } from "react";
import { useSquadSocket } from "@/hooks/useSquadSocket";
import { useSquadStore } from "@/store/useSquadStore";
import { PhaserGame } from "@/office/PhaserGame";

const SQUADS = [
  { id: "automacao", name: "Automação" },
  { id: "b2b-prospector", name: "B2B Prospector" },
  { id: "carrossel-squad", name: "Carrossel Squad" },
  { id: "full-agency-squad", name: "Full Agency Squad" },
  { id: "openclawvirtual", name: "OpenClaw Virtual" },
  { id: "whatsapp-sales-squad", name: "WhatsApp Sales Squad" }
];

export function App() {
  useSquadSocket();
  const selectSquad = useSquadStore((s) => s.selectSquad);
  const activeSquad = useSquadStore((s) => s.activeSquad);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSquadSelect = (squadId: string) => {
    selectSquad(squadId);
    setMenuOpen(false);
  };

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden" }}>
      
      {/* Phaser Game - Ocupando toda a tela */}
      <div style={{ position: "absolute", inset: 0 }}>
        <PhaserGame />
      </div>

      {/* Menu Flutuante Glassmorphism */}
      <div style={{ position: "absolute", top: 20, left: 20, zIndex: 100 }}>
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: "rgba(25, 30, 45, 0.8)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "white",
            padding: "12px 20px",
            borderRadius: "8px",
            fontFamily: "sans-serif",
            fontSize: "12px",
            fontWeight: "bold",
            boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}
        >
          <span>🏢 SQUAD: {SQUADS.find(s => s.id === activeSquad)?.name?.toUpperCase() || activeSquad?.toUpperCase() || "SELECIONE"}</span>
          <span>{menuOpen ? "▲" : "▼"}</span>
        </button>

        {menuOpen && (
          <div style={{
            marginTop: "10px",
            background: "rgba(15, 20, 30, 0.95)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "8px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
          }}>
            {SQUADS.map((squad) => (
              <button
                key={squad.id}
                onClick={() => handleSquadSelect(squad.id)}
                style={{
                  background: "transparent",
                  border: "none",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                  color: squad.id === activeSquad ? "#c9933f" : "white",
                  padding: "15px 20px",
                  textAlign: "left",
                  fontFamily: "sans-serif",
                  fontSize: "12px",
                  cursor: "pointer",
                  transition: "background 0.2s"
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                {squad.name}
              </button>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
