import { useEffect, useState } from 'react';
import { AT, AVS, CON, DEFAULT_NPCS_TEMPLATES, DISC, RANK_COLORS, RANKS, TEMPERAMENTS } from '../data/gameData';
import { calcOratoryCharisma, compressImageFile, pick1, rankInfo, uid } from '../engine/gameEngine';
import { api } from '../services/api';
import type { AdminData, CarEntity, CompanyEntity, DiscKey, NpcEntity } from '../types/game';
import { GameIcon } from '../components/GameIcon';
import { IconTile } from '../components/UiPrimitives';

async function localHash(input: string): Promise<string> {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`crpg:${input}`));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return `f_${input}`;
  }
}

export function AdminView({
  admin,
  backendOnline,
  onSaveEntity,
  onDeleteEntity,
  onToast,
}: {
  admin: AdminData;
  backendOnline: boolean;
  onSaveEntity: (kind: 'npcs' | 'cars' | 'comps', entity: NpcEntity | CarEntity | CompanyEntity) => Promise<void>;
  onDeleteEntity: (kind: 'npcs' | 'cars' | 'comps', id: string) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [authedUser, setAuthedUser] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean>(false);
  const [userInput, setUserInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [tab, setTab] = useState<'npc' | 'cars' | 'comp'>('npc');

  // NPC form
  const [editingNpcId, setEditingNpcId] = useState<string | null>(null);
  const [nn, setNn] = useState('');
  const [nr, setNr] = useState(0);
  const [nd, setNd] = useState<DiscKey>('E');
  const [nt, setNt] = useState(0);
  const [na, setNa] = useState<'tranquilo' | 'normal' | 'ambicioso'>('normal');
  const [nav, setNav] = useState<string>('bot');
  const [ns, setNs] = useState('');
  const [nimg, setNimg] = useState<string | null>(null);

  // Car form
  const [cn, setCn] = useState('');
  const [cp, setCp] = useState('');
  const [cd, setCd] = useState('');
  const [cimg, setCimg] = useState<string | null>(null);

  // Company form
  const [xn, setXn] = useState('');
  const [xr, setXr] = useState('');
  const [xp, setXp] = useState('');
  const [xt, setXt] = useState('');
  const [xh, setXh] = useState(0);
  const [xb, setXb] = useState(0);

  useEffect(() => {
    if (backendOnline) {
      api
        .adminStatus()
        .then((s) => setConfigured(s.configured))
        .catch(() => {});
    } else {
      try {
        setConfigured(Boolean(localStorage.getItem('crpg-adm-hash')));
      } catch {
        setConfigured(false);
      }
    }
  }, [backendOnline]);

  const handleLogin = async () => {
    const u = userInput.trim();
    if (!u || passInput.length < 4) {
      return onToast('Informe usuário e senha (mínimo 4 caracteres).');
    }

    if (backendOnline) {
      try {
        const res = await api.adminAuth(u, passInput);
        setAuthedUser(res.username);
        setConfigured(true);
        onToast(res.message);
      } catch (e) {
        onToast(e instanceof Error ? e.message : 'Falha na autenticação.');
      }
      return;
    }

    const h = await localHash(`${u}|${passInput}`);
    const savedU = localStorage.getItem('crpg-adm-user');
    const savedH = localStorage.getItem('crpg-adm-hash');
    if (!savedH) {
      localStorage.setItem('crpg-adm-user', u);
      localStorage.setItem('crpg-adm-hash', h);
      setAuthedUser(u);
      setConfigured(true);
      onToast('Acesso de administrador local criado.');
    } else if (u === savedU && h === savedH) {
      setAuthedUser(u);
    } else {
      onToast('Usuário ou senha incorretos.');
    }
  };

  const resetNpcForm = () => {
    setEditingNpcId(null);
    setNn('');
    setNr(0);
    setNd('E');
    setNt(0);
    setNa('normal');
    setNav('bot');
    setNs('');
    setNimg(null);
  };

  const handleEditNpc = (npc: NpcEntity) => {
    setEditingNpcId(npc.id);
    setNn(npc.name);
    setNr(npc.rank);
    setNd(npc.disc);
    setNt(npc.tp);
    setNa(npc.aggro ?? 'normal');
    setNav(npc.av || 'bot');
    setNs(npc.story);
    setNimg(npc.photo);
  };

  const handleAddNpc = async () => {
    const [or, ca] = calcOratoryCharisma([nd]);
    const existing = editingNpcId ? admin.npcs.find((x) => x.id === editingNpcId) : undefined;
    const npc: NpcEntity = {
      id: editingNpcId ?? uid(),
      name: nn.trim() || `Colaborador ${admin.npcs.length + 1}`,
      rank: nr,
      disc: nd,
      tp: nt,
      or,
      ca,
      av: nav || pick1(AVS),
      photo: nimg,
      story: ns,
      track: nr === 6 ? (existing?.track ?? (Math.random() < 0.5 ? 'T' : 'L')) : null,
      aggro: na,
    };
    await onSaveEntity('npcs', npc);
    onToast(editingNpcId ? 'Colaborador atualizado!' : 'Colaborador adicionado!');
    resetNpcForm();
  };

  const handleSeedNpcs = async () => {
    for (const tpl of DEFAULT_NPCS_TEMPLATES) {
      await onSaveEntity('npcs', { ...tpl, id: uid() });
    }
    onToast('4 concorrentes iniciais adicionados! Você pode editá-los abaixo.');
  };

  const handleAddCar = async () => {
    if (!cn.trim()) return onToast('Informe o modelo do carro.');
    const car: CarEntity = {
      id: uid(),
      name: cn.trim(),
      plate: cp.trim(),
      desc: cd.trim(),
      img: cimg,
    };
    await onSaveEntity('cars', car);
    setCn('');
    setCp('');
    setCd('');
    setCimg(null);
    onToast('Carro adicionado!');
  };

  const handleAddComp = async () => {
    if (!xn.trim()) return onToast('Informe o nome da empresa.');
    const palette = ['#7c4dee', '#de3c96', '#0897b4', '#ef6c1a'];
    const comp: CompanyEntity = {
      id: uid(),
      name: xn.trim(),
      ramo: xr.trim() || 'Ramo diverso',
      icon: 'building-2',
      c: palette[admin.comps.length % palette.length],
      co: [6, 6, 6],
      prob: xp.trim() || 'Sem problema definido.',
      trait: xt.trim() || 'Sem característica definida.',
      hit: xh,
      bo: xb,
    };
    await onSaveEntity('comps', comp);
    setXn('');
    setXr('');
    setXp('');
    setXt('');
    onToast('Empresa adicionada!');
  };

  if (!authedUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-8">
        <h1 className="font-display font-extrabold text-3xl mb-3">Administração</h1>
        <div className="g-card space-y-3">
          <h2 className="font-display font-bold text-xl flex items-center gap-2 m-0">
            <IconTile name="lock" color="--violet" size="sm" />
            {configured ? 'Entrar' : 'Criar acesso de administrador'}
          </h2>
          <p className="text-xs text-mut font-semibold m-0">
            {backendOnline
              ? 'Credencial protegida com scrypt no banco SQLite do backend.'
              : 'Modo local (sem backend): armazenado apenas neste navegador.'}
          </p>
          <input
            type="text"
            className="g-input"
            placeholder="Usuário"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
          />
          <input
            type="password"
            className="g-input"
            placeholder="Senha (mín. 4 caracteres)"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          <button type="button" className="g-btn g-btn-primary w-full" onClick={handleLogin}>
            <GameIcon name="log-in" />
            {configured ? 'Entrar' : 'Criar e entrar'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h1 className="font-display font-extrabold text-3xl m-0">Administração</h1>
        <button type="button" className="g-btn text-sm" onClick={() => setAuthedUser(null)}>
          <GameIcon name="log-out" />
          Sair ({authedUser})
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {[
          ['npc', 'bot', 'Colaboradores'],
          ['cars', 'car', 'Carros da empresa'],
          ['comp', 'building-2', 'Empresas'],
        ].map(([k, icon, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k as 'npc' | 'cars' | 'comp')}
            className={`g-btn text-sm ${tab === k ? 'g-btn-primary' : ''}`}
          >
            <GameIcon name={icon} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'npc' && (
        <div className="space-y-4">
          <div className="g-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg flex items-center gap-2 m-0">
                <IconTile name={editingNpcId ? 'pencil' : 'user-plus'} color="--ac" size="sm" />
                {editingNpcId ? 'Editar colaborador (adversário)' : 'Novo colaborador (adversário)'}
              </h2>
              {admin.npcs.length === 0 && !editingNpcId && (
                <button type="button" className="g-btn text-xs" onClick={handleSeedNpcs}>
                  <GameIcon name="sparkles" className="w-3.5 h-3.5 text-gold2" />
                  Gerar 4 concorrentes iniciais
                </button>
              )}
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
              <input
                type="text"
                className="g-input"
                placeholder="Nome"
                maxLength={20}
                value={nn}
                onChange={(e) => setNn(e.target.value)}
              />
              <select className="g-input" value={nr} onChange={(e) => setNr(Number(e.target.value))}>
                {RANKS.slice(0, 10).map((r, i) => (
                  <option key={r[1]} value={i}>
                    Cargo inicial: {r[1]}
                  </option>
                ))}
              </select>
              <select className="g-input" value={nd} onChange={(e) => setNd(e.target.value as DiscKey)}>
                {(Object.keys(DISC) as DiscKey[]).map((k) => (
                  <option key={k} value={k}>
                    Perfil {DISC[k].n}
                  </option>
                ))}
              </select>
              <select className="g-input" value={nt} onChange={(e) => setNt(Number(e.target.value))}>
                {TEMPERAMENTS.map((t, i) => (
                  <option key={t.n} value={i}>
                    Temperamento: {t.n}
                  </option>
                ))}
              </select>
              <select
                className="g-input"
                value={na}
                onChange={(e) => setNa(e.target.value as 'tranquilo' | 'normal' | 'ambicioso')}
              >
                <option value="tranquilo">Ritmo: Tranquilo</option>
                <option value="normal">Ritmo: Normal</option>
                <option value="ambicioso">Ritmo: Ambicioso</option>
              </select>
              <select className="g-input" value={nav} onChange={(e) => setNav(e.target.value)}>
                {AVS.map((icon) => (
                  <option key={icon} value={icon}>
                    Ícone: {icon}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              className="g-input"
              rows={2}
              placeholder="História do personagem..."
              value={ns}
              onChange={(e) => setNs(e.target.value)}
            />
            <div className="flex flex-wrap gap-2 items-center">
              <label className="g-btn text-sm cursor-pointer">
                <GameIcon name="image" />
                Escolher imagem
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setNimg(await compressImageFile(f, 160, 160));
                  }}
                />
              </label>
              {nimg && (
                <>
                  <img src={nimg} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-ac" />
                  <button type="button" className="g-btn text-xs" onClick={() => setNimg(null)}>
                    Remover foto
                  </button>
                </>
              )}
              <button type="button" className="g-btn g-btn-gold text-sm" onClick={handleAddNpc}>
                <GameIcon name={editingNpcId ? 'check' : 'plus'} />
                {editingNpcId ? 'Salvar alterações' : 'Adicionar colaborador'}
              </button>
              {editingNpcId && (
                <button type="button" className="g-btn text-sm" onClick={resetNpcForm}>
                  Cancelar edição
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 items-start">
            {admin.npcs.length === 0 && <p className="text-sm text-mut">Nenhum colaborador cadastrado ainda.</p>}
            {admin.npcs.map((n) => {
              const color = RANK_COLORS[n.rank];
              return (
                <div key={n.id} className="w-[260px] flex flex-col gap-2">
                  <div
                    className="rounded-2xl overflow-hidden bg-white text-[#1a1f3a] border-[3px] text-center"
                    style={{ borderColor: color }}
                  >
                    <div className="p-2 text-white font-extrabold text-sm" style={{ background: color }}>
                      Colaborador · {rankInfo(n)[1]}
                    </div>
                    <div className="p-3">
                      <div
                        className="w-24 h-24 mx-auto mb-2 rounded-full border-4 overflow-hidden grid place-items-center bg-[#e1e7f7]"
                        style={{ borderColor: color, color }}
                      >
                        {n.photo ? (
                          <img src={n.photo} alt={n.name} className="w-full h-full object-cover" />
                        ) : (
                          <GameIcon name={n.av || 'bot'} className="w-10 h-10" />
                        )}
                      </div>
                      <div className="font-extrabold text-lg">{n.name}</div>
                      <div className="text-xs text-[#5b6588]">
                        {DISC[n.disc].n} · {TEMPERAMENTS[n.tp].n} · {n.aggro === 'ambicioso' ? 'Ambicioso' : n.aggro === 'tranquilo' ? 'Tranquilo' : 'Normal'}
                      </div>
                      <div className="text-xs font-bold my-1">
                        Oratória {n.or}/5 · Carisma {n.ca}/5
                      </div>
                      <div className="text-xs text-left border-t border-dashed border-[#bcc6e4] pt-1.5 whitespace-pre-wrap">
                        {n.story || 'Sem história cadastrada.'}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      className="g-btn text-xs flex-1"
                      onClick={() => handleEditNpc(n)}
                    >
                      <GameIcon name="pencil" className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      className="g-btn g-btn-danger text-xs"
                      onClick={() => onDeleteEntity('npcs', n.id)}
                    >
                      <GameIcon name="trash-2" className="w-3.5 h-3.5" />
                      Remover
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'cars' && (
        <div className="space-y-4">
          <div className="g-card space-y-3">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 m-0">
              <IconTile name="car" color="--teal" size="sm" />
              Novo carro da empresa
            </h2>
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                type="text"
                className="g-input"
                placeholder="Modelo (ex.: Sedan executivo)"
                value={cn}
                onChange={(e) => setCn(e.target.value)}
              />
              <input
                type="text"
                className="g-input"
                placeholder="Placa ou código"
                value={cp}
                onChange={(e) => setCp(e.target.value)}
              />
            </div>
            <textarea
              className="g-input"
              rows={2}
              placeholder="Descrição"
              value={cd}
              onChange={(e) => setCd(e.target.value)}
            />
            <div className="flex flex-wrap gap-2 items-center">
              <label className="g-btn text-sm cursor-pointer">
                <GameIcon name="image" />
                Escolher imagem
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setCimg(await compressImageFile(f, 240, 150));
                  }}
                />
              </label>
              {cimg && <img src={cimg} alt="" className="h-10 rounded-lg" />}
              <button type="button" className="g-btn g-btn-gold text-sm" onClick={handleAddCar}>
                <GameIcon name="plus" />
                Adicionar carro
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {admin.cars.length === 0 && <p className="text-sm text-mut">Nenhum carro cadastrado.</p>}
            {admin.cars.map((car) => (
              <div key={car.id} className="g-card space-y-2">
                {car.img && <img src={car.img} alt={car.name} className="w-full rounded-xl" />}
                <div className="font-bold">{car.name}</div>
                <div className="text-xs text-mut">{car.plate}</div>
                <p className="text-xs text-mut m-0">{car.desc}</p>
                <button
                  type="button"
                  className="g-btn g-btn-danger text-xs"
                  onClick={() => onDeleteEntity('cars', car.id)}
                >
                  <GameIcon name="trash-2" className="w-3.5 h-3.5" />
                  Remover
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'comp' && (
        <div className="space-y-4">
          <div className="g-card space-y-3">
            <h2 className="font-display font-bold text-lg flex items-center gap-2 m-0">
              <IconTile name="building-2" color="--orange" size="sm" />
              Nova empresa fictícia
            </h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-2">
              <input
                type="text"
                className="g-input"
                placeholder="Nome da empresa"
                value={xn}
                onChange={(e) => setXn(e.target.value)}
              />
              <input
                type="text"
                className="g-input"
                placeholder="Ramo"
                value={xr}
                onChange={(e) => setXr(e.target.value)}
              />
              <select className="g-input" value={xh} onChange={(e) => setXh(Number(e.target.value))}>
                {CON.map((c, i) => (
                  <option key={c[1]} value={i}>
                    Problema afeta: {c[1]}
                  </option>
                ))}
              </select>
              <select className="g-input" value={xb} onChange={(e) => setXb(Number(e.target.value))}>
                {AT.map((a, i) => (
                  <option key={a[1]} value={i}>
                    Bônus: {a[1]}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              className="g-input"
              rows={2}
              placeholder="Problema da empresa"
              value={xp}
              onChange={(e) => setXp(e.target.value)}
            />
            <textarea
              className="g-input"
              rows={2}
              placeholder="Característica da empresa"
              value={xt}
              onChange={(e) => setXt(e.target.value)}
            />
            <button type="button" className="g-btn g-btn-gold text-sm" onClick={handleAddComp}>
              <GameIcon name="plus" />
              Adicionar empresa
            </button>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {admin.comps.length === 0 && (
              <p className="text-sm text-mut">As 4 empresas padrão já estão disponíveis na tela Nova partida.</p>
            )}
            {admin.comps.map((c) => (
              <div key={c.id} className="g-card space-y-1.5" style={{ borderTopWidth: '5px', borderTopColor: c.c }}>
                <div className="font-bold">{c.name}</div>
                <div className="text-xs text-mut">{c.ramo}</div>
                <p className="text-xs text-mut m-0">{c.prob}</p>
                {c.id && (
                  <button
                    type="button"
                    className="g-btn g-btn-danger text-xs"
                    onClick={() => onDeleteEntity('comps', c.id!)}
                  >
                    <GameIcon name="trash-2" className="w-3.5 h-3.5" />
                    Remover
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
