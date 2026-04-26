import { useId, useState } from 'react'
import { PanelShell } from '../components/PanelShell'
import { normalizeCuil, pickCuilFromList } from '../data/funerariaSelectors'
import { useMockFuneraria } from '../data/MockFunerariaContext'
import type { Fallecido, Muerte, Parentesco } from '../data/types'

const input =
  'mt-1 w-full rounded-sm border border-fn-line bg-white px-3 py-2 text-fn-ink outline-none ring-fn-gold focus:ring-2'

export function EmpleadoPanel() {
  const id = useId()
  const { state, dispatch } = useMockFuneraria()
  const [tab, setTab] = useState<'fallecido' | 'muerte' | 'familiar' | 'parentesco'>('fallecido')

  const [fCuil, setFCuil] = useState('')
  const [fNom, setFNom] = useState('')
  const [fApe, setFApe] = useState('')
  const [fFnac, setFFnac] = useState('')
  const [fUbi, setFUbi] = useState('')
  const [fEc, setFEc] = useState(state.estadosCiviles[0]?.cod ?? 1)
  const [fSeg, setFSeg] = useState(state.seguros[0]?.cod ?? 1)

  const [mCuil, setMCuil] = useState(state.fallecidos[0]?.cuil ?? '')
  const [mCausa, setMCausa] = useState(state.causasMuertes[0]?.codCausaMuerte ?? 1)
  const [mFh, setMFh] = useState('')
  const [mUbi, setMUbi] = useState('')

  const [famCuil, setFamCuil] = useState('')
  const [famNom, setFamNom] = useState('')
  const [famApe, setFamApe] = useState('')
  const [famFnac, setFamFnac] = useState('')
  const [famDir, setFamDir] = useState('')
  const [famTel, setFamTel] = useState('')

  const [pFall, setPFall] = useState(state.fallecidos[0]?.cuil ?? '')
  const [pFam, setPFam] = useState(state.familiares[0]?.cuil ?? '')
  const [pRel, setPRel] = useState(state.relaciones[0]?.cod_relacion ?? 1)

  const mCuilSelect = pickCuilFromList(state.fallecidos, mCuil)
  const pFallSelect = pickCuilFromList(state.fallecidos, pFall)
  const pFamSelect = pickCuilFromList(state.familiares, pFam)

  const [msg, setMsg] = useState<string | null>(null)

  const flash = (text: string) => {
    setMsg(text)
    setTimeout(() => setMsg(null), 4000)
  }

  const submitFallecido = (e: React.FormEvent) => {
    e.preventDefault()
    const cuil = normalizeCuil(fCuil)
    if (cuil.length !== 11) {
      flash('El CUIL debe tener 11 dígitos.')
      return
    }
    const row: Fallecido = {
      cuil,
      nombre: fNom.trim(),
      apellido: fApe.trim(),
      fecha_nac: fFnac,
      ubicacion: fUbi.trim(),
      cod_estado_civil: fEc,
      cod_seguro: fSeg,
    }
    dispatch({ type: 'ADD_FALLECIDO', payload: row })
    flash('Fallecido registrado (si el CUIL ya existía, no se duplicó).')
    setFCuil('')
    setFNom('')
    setFApe('')
    setFFnac('')
    setFUbi('')
  }

  const submitMuerte = (e: React.FormEvent) => {
    e.preventDefault()
    const CUIL = normalizeCuil(mCuilSelect)
    if (!state.fallecidos.some((f) => f.cuil === CUIL)) {
      flash('El CUIL no corresponde a un fallecido cargado.')
      return
    }
    if (!mFh) {
      flash('Indicá fecha y hora.')
      return
    }
    const row: Muerte = {
      CUIL,
      codCausaMuerte: mCausa,
      fecha_hora: new Date(mFh).toISOString(),
      ubicacion: mUbi.trim() || '—',
    }
    dispatch({ type: 'ADD_MUERTE', payload: row })
    flash('Muerte registrada o actualizada para esa causa.')
    setMUbi('')
  }

  const submitFamiliar = (e: React.FormEvent) => {
    e.preventDefault()
    const cuil = normalizeCuil(famCuil)
    if (cuil.length !== 11) {
      flash('CUIL del familiar: 11 dígitos.')
      return
    }
    dispatch({
      type: 'ADD_FAMILIAR',
      payload: {
        cuil,
        nombre: famNom.trim(),
        apellido: famApe.trim(),
        fecha_nac: famFnac,
        dirección: famDir.trim(),
      },
    })
    const tel = famTel.trim()
    if (tel) dispatch({ type: 'ADD_TELEFONO', payload: { CUIL: cuil, Telefono: tel } })
    flash('Familiar agregado (si ya existía, no se duplicó). Teléfono opcional.')
    setFamCuil('')
    setFamNom('')
    setFamApe('')
    setFamFnac('')
    setFamDir('')
    setFamTel('')
  }

  const submitParentesco = (e: React.FormEvent) => {
    e.preventDefault()
    const fallecido = normalizeCuil(pFallSelect)
    const familiar = normalizeCuil(pFamSelect)
    if (!state.fallecidos.some((f) => f.cuil === fallecido)) {
      flash('Fallecido inexistente.')
      return
    }
    if (!state.familiares.some((f) => f.cuil === familiar)) {
      flash('Familiar inexistente; cargalo antes.')
      return
    }
    const row: Parentesco = { fallecido, familiar, cod_relacion: pRel }
    dispatch({ type: 'ADD_PARENTEZCO', payload: row })
    flash('Parentesco agregado (no se duplica el mismo par).')
  }

  const tabs = [
    { id: 'fallecido' as const, label: 'Fallecido' },
    { id: 'muerte' as const, label: 'Muerte' },
    { id: 'familiar' as const, label: 'Familiar y teléfono' },
    { id: 'parentesco' as const, label: 'Parentesco' },
  ]

  return (
    <PanelShell
      titulo="Panel empleados"
      descripcion="Alta de fallecidos, registro de muerte, familiares y vínculos. Los datos son locales a esta sesión del navegador (demostración)."
      nav={[
        { to: '/', label: 'Inicio' },
        { to: '/cliente', label: 'Cliente' },
        { to: '/empleado', label: 'Empleado' },
        { to: '/admin', label: 'Admin' },
      ]}
    >
      {msg ? (
        <p className="mb-6 rounded-sm border border-fn-gold/40 bg-fn-line/40 px-4 py-3 text-sm" role="status">
          {msg}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 border-b border-fn-line pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`rounded-sm px-4 py-2 text-sm font-medium ${
              tab === t.id ? 'bg-fn-deep text-fn-paper' : 'text-fn-muted hover:bg-fn-line/50'
            }`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8 max-w-xl">
        {tab === 'fallecido' ? (
          <form className="space-y-4" onSubmit={submitFallecido}>
            <h2 className="font-serif text-xl font-semibold text-fn-deep">Alta de fallecido</h2>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-fc`}>
                CUIL
              </label>
              <input id={`${id}-fc`} className={`${input} font-mono`} value={fCuil} onChange={(e) => setFCuil(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium" htmlFor={`${id}-fn`}>
                  Nombre
                </label>
                <input id={`${id}-fn`} className={input} value={fNom} onChange={(e) => setFNom(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor={`${id}-fa`}>
                  Apellido
                </label>
                <input id={`${id}-fa`} className={input} value={fApe} onChange={(e) => setFApe(e.target.value)} required />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-ff`}>
                Fecha de nacimiento
              </label>
              <input id={`${id}-ff`} type="date" className={input} value={fFnac} onChange={(e) => setFFnac(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-fu`}>
                Ubicación (velatorio, nicho, etc.)
              </label>
              <input id={`${id}-fu`} className={input} value={fUbi} onChange={(e) => setFUbi(e.target.value)} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium" htmlFor={`${id}-fec`}>
                  Estado civil
                </label>
                <select id={`${id}-fec`} className={input} value={fEc} onChange={(e) => setFEc(Number(e.target.value))}>
                  {state.estadosCiviles.map((e) => (
                    <option key={e.cod} value={e.cod}>
                      {e.detalle}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor={`${id}-fs`}>
                  Seguro
                </label>
                <select id={`${id}-fs`} className={input} value={fSeg} onChange={(e) => setFSeg(Number(e.target.value))}>
                  {state.seguros.map((s) => (
                    <option key={s.cod} value={s.cod}>
                      {s.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="rounded-sm bg-fn-deep px-6 py-2.5 font-semibold text-fn-paper hover:bg-fn-accent">
              Guardar fallecido
            </button>
          </form>
        ) : null}

        {tab === 'muerte' ? (
          state.fallecidos.length === 0 ? (
            <p className="text-sm text-fn-muted">Cargá al menos un fallecido en la pestaña anterior.</p>
          ) : (
          <form className="space-y-4" onSubmit={submitMuerte}>
            <h2 className="font-serif text-xl font-semibold text-fn-deep">Registrar muerte</h2>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-mc`}>
                Fallecido (CUIL)
              </label>
              <select id={`${id}-mc`} className={`${input} font-mono`} value={mCuilSelect} onChange={(e) => setMCuil(e.target.value)}>
                {state.fallecidos.map((f) => (
                  <option key={f.cuil} value={f.cuil}>
                    {f.apellido}, {f.nombre} — {f.cuil}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-mca`}>
                Causa de muerte
              </label>
              <select id={`${id}-mca`} className={input} value={mCausa} onChange={(e) => setMCausa(Number(e.target.value))}>
                {state.causasMuertes.map((c) => (
                  <option key={c.codCausaMuerte} value={c.codCausaMuerte}>
                    {c.detalle}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-mf`}>
                Fecha y hora
              </label>
              <input
                id={`${id}-mf`}
                type="datetime-local"
                className={input}
                value={mFh}
                onChange={(e) => setMFh(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-mu`}>
                Ubicación del fallecimiento
              </label>
              <input id={`${id}-mu`} className={input} value={mUbi} onChange={(e) => setMUbi(e.target.value)} />
            </div>
            <button type="submit" className="rounded-sm bg-fn-deep px-6 py-2.5 font-semibold text-fn-paper hover:bg-fn-accent">
              Guardar muerte
            </button>
          </form>
          )
        ) : null}

        {tab === 'familiar' ? (
          <form className="space-y-4" onSubmit={submitFamiliar}>
            <h2 className="font-serif text-xl font-semibold text-fn-deep">Familiar y teléfono</h2>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-famc`}>
                CUIL
              </label>
              <input id={`${id}-famc`} className={`${input} font-mono`} value={famCuil} onChange={(e) => setFamCuil(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium" htmlFor={`${id}-famn`}>
                  Nombre
                </label>
                <input id={`${id}-famn`} className={input} value={famNom} onChange={(e) => setFamNom(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor={`${id}-fama`}>
                  Apellido
                </label>
                <input id={`${id}-fama`} className={input} value={famApe} onChange={(e) => setFamApe(e.target.value)} required />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-famf`}>
                Fecha de nacimiento
              </label>
              <input id={`${id}-famf`} type="date" className={input} value={famFnac} onChange={(e) => setFamFnac(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-famd`}>
                Dirección
              </label>
              <input id={`${id}-famd`} className={input} value={famDir} onChange={(e) => setFamDir(e.target.value)} required />
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-famt`}>
                Teléfono (opcional)
              </label>
              <input id={`${id}-famt`} className={input} value={famTel} onChange={(e) => setFamTel(e.target.value)} placeholder="+54 ..." />
            </div>
            <button type="submit" className="rounded-sm bg-fn-deep px-6 py-2.5 font-semibold text-fn-paper hover:bg-fn-accent">
              Guardar familiar
            </button>
          </form>
        ) : null}

        {tab === 'parentesco' ? (
          state.fallecidos.length === 0 || state.familiares.length === 0 ? (
            <p className="text-sm text-fn-muted">
              Necesitás al menos un fallecido y un familiar cargados para vincular parentesco.
            </p>
          ) : (
          <form className="space-y-4" onSubmit={submitParentesco}>
            <h2 className="font-serif text-xl font-semibold text-fn-deep">Parentesco (fallecido — familiar)</h2>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-pf`}>
                Fallecido
              </label>
              <select id={`${id}-pf`} className={`${input} font-mono`} value={pFallSelect} onChange={(e) => setPFall(e.target.value)}>
                {state.fallecidos.map((f) => (
                  <option key={f.cuil} value={f.cuil}>
                    {f.apellido}, {f.nombre} — {f.cuil}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-pfm`}>
                Familiar
              </label>
              <select id={`${id}-pfm`} className={`${input} font-mono`} value={pFamSelect} onChange={(e) => setPFam(e.target.value)}>
                {state.familiares.map((f) => (
                  <option key={f.cuil} value={f.cuil}>
                    {f.apellido}, {f.nombre} — {f.cuil}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor={`${id}-pr`}>
                Tipo de relación
              </label>
              <select id={`${id}-pr`} className={input} value={pRel} onChange={(e) => setPRel(Number(e.target.value))}>
                {state.relaciones.map((r) => (
                  <option key={r.cod_relacion} value={r.cod_relacion}>
                    {r.detalle}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="rounded-sm bg-fn-deep px-6 py-2.5 font-semibold text-fn-paper hover:bg-fn-accent">
              Vincular
            </button>
          </form>
          )
        ) : null}
      </div>
    </PanelShell>
  )
}
