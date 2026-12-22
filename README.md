# Corporate RPG v2.0

Versão modernizada do **Corporate RPG** com:
- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons
- **Backend:** Python 3.14 + FastAPI + WebSocket + SQLite (multiplayer LAN em tempo real, saves persistentes e administração com senha em `scrypt`)
- **Novidades e melhorias:**
  - **Áudio procedural (Web Audio API)** — som dos dados, sucesso, crítico, falha, tique da roleta, promoção, conquistas e botão de mudo.
  - **Dados 3D em CSS** com faces reais de 1 a 6, destaque visual para duplo 6 (crítico) e duplo 1 (falha crítica).
  - **Confete animado** nas promoções, formatura, críticos e vitória.
  - **Gráficos SVG de evolução** — salário vs. carteira, bem-estar (motivação, humor, saúde, cansaço) e comparativo entre jogadores.
  - **13 conquistas/troféus** desbloqueáveis com galeria e notificação.
  - **Multiplayer LAN real via WebSocket** com código de sala de 5 letras, lobby, modo espectador e pular vez de jogador ausente.
  - **Correções do motor original:**
    - `motivation` (0–10, direto) substitui o confuso `stress` invertido.
    - Burnout, exaustão e afastamento médico agora são verificados de forma independente.
    - `seatFull` corrige a checagem de limite de vagas nos cargos de liderança.
    - Compressão automática de fotos/imagens antes de salvar.
    - Credencial de administração protegida com `hashlib.scrypt` no backend SQLite.

## Estrutura

```text
corporate-rpg/
├── backend/
│   ├── main.py             # FastAPI + WebSocket room hub + REST API
│   ├── database.py         # Persistência SQLite (saves, salas, admin, scrypt)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── types/game.ts           # Tipos TypeScript do domínio
│   │   ├── data/gameData.ts        # Cargos, ações, empresas, eventos, DISC
│   │   ├── data/achievements.ts    # 13 conquistas desbloqueáveis
│   │   ├── engine/gameEngine.ts    # Motor puro de regras do jogo
│   │   ├── services/api.ts         # Cliente REST + WebSocket
│   │   ├── utils/audio.ts          # Sintetizador Web Audio procedural
│   │   ├── components/             # Dice3D, Wheel, Confetti, EvolutionCharts, etc.
│   │   └── views/                  # Home, Setup, Game, Stats, Org, CV, Badge, Admin, Online, Saves, Manual
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── start.ps1               # Script para subir backend + frontend no Windows
```

## Pré-requisitos

1. **Python 3.11+** (já instalado: Python 3.14.7)
2. **Node.js LTS (20+)** — necessário para rodar o frontend Vite/React/TypeScript:
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
   (ou baixe em https://nodejs.org)

## Como instalar e executar

### 1. Instalar dependências do backend (Python)
```powershell
cd C:\Users\TI03\.gemini\antigravity\scratch\corporate-rpg\backend
python -m pip install -r requirements.txt
```

### 2. Instalar dependências do frontend (Node.js)
```powershell
cd C:\Users\TI03\.gemini\antigravity\scratch\corporate-rpg\frontend
npm install
```

### 3. Iniciar tudo junto
```powershell
cd C:\Users\TI03\.gemini\antigravity\scratch\corporate-rpg
.\start.ps1
```
Ou em dois terminais separados:
```powershell
# Terminal 1 (Backend FastAPI + WebSocket na porta 8000)
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2 (Frontend Vite na porta 5173)
cd frontend
npm run dev
```

Depois abra **http://localhost:5173** (ou o IP local exibido na tela *Jogar online* para amigos no mesmo Wi-Fi!).
