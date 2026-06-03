import { useState, useEffect } from "react"
import { Baby, Plus, Trash2, ChevronLeft, Milk, Moon, Layers, Syringe, Stethoscope } from "lucide-react"

const API = "http://localhost:8080"

export default function App() {
  const [tela, setTela] = useState("home")
  const [babies, setBabies] = useState([])
  const [bebeSelecionado, setBebeSelecionado] = useState(null)
  const [aba, setAba] = useState("feedings")
  const [registros, setRegistros] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)

  const [formBaby, setFormBaby] = useState({
    name: "", birthDate: "", motherName: "",
    birthWeight: "", fatherName: "", allergies: "", bloodType: ""
  })

  const [formRegistro, setFormRegistro] = useState({})

  useEffect(() => { buscarBabies() }, [])

  useEffect(() => {
    if (bebeSelecionado) buscarRegistros()
  }, [bebeSelecionado, aba])

  async function buscarBabies() {
    const res = await fetch(`${API}/babies`)
    setBabies(await res.json())
  }

  async function buscarRegistros() {
    const res = await fetch(`${API}/babies/${bebeSelecionado.id}/${aba}`)
    setRegistros(await res.json())
  }

  async function cadastrarBaby(e) {
    e.preventDefault()
    await fetch(`${API}/babies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...formBaby, birthWeight: parseFloat(formBaby.birthWeight) })
    })
    setFormBaby({ name: "", birthDate: "", motherName: "", birthWeight: "", fatherName: "", allergies: "", bloodType: "" })
    setMostrarForm(false)
    buscarBabies()
  }

  async function deletarBaby(id) {
    await fetch(`${API}/babies/${id}`, { method: "DELETE" })
    buscarBabies()
  }

  async function cadastrarRegistro(e) {
    e.preventDefault()
    await fetch(`${API}/babies/${bebeSelecionado.id}/${aba}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formRegistro)
    })
    setFormRegistro({})
    setMostrarForm(false)
    buscarRegistros()
  }

  async function deletarRegistro(id) {
    await fetch(`${API}/babies/${bebeSelecionado.id}/${aba}/${id}`, { method: "DELETE" })
    buscarRegistros()
  }

  function abrirBebe(baby) {
    setBebeSelecionado(baby)
    setAba("feedings")
    setMostrarForm(false)
    setTela("detalhes")
  }

  const abas = [
    { id: "feedings", label: "Mamadas", icon: Milk },
    { id: "sleeps", label: "Sono", icon: Moon },
    { id: "diapers", label: "Fraldas", icon: Layers },
    { id: "vaccines", label: "Vacinas", icon: Syringe },
    { id: "consultations", label: "Consultas", icon: Stethoscope },
  ]

  // ===== TELA HOME =====
  if (tela === "home") return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="max-w-2xl mx-auto p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-pink-500 p-2 rounded-xl">
              <Baby className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">BabyCare</h1>
              <p className="text-sm text-gray-500">Acompanhe a rotina do seu bebê</p>
            </div>
          </div>
          <button
            onClick={() => setMostrarForm(!mostrarForm)}
            className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-xl font-medium transition"
          >
            <Plus size={18} /> Novo bebê
          </button>
        </div>

        {/* Formulário novo bebê */}
        {mostrarForm && (
          <div className="bg-white rounded-2xl shadow-sm border border-pink-100 p-6 mb-6">
            <h2 className="font-semibold text-gray-700 mb-4">Cadastrar bebê</h2>
            <form onSubmit={cadastrarBaby} className="grid grid-cols-2 gap-3">
              <input name="name" value={formBaby.name} onChange={e => setFormBaby({...formBaby, name: e.target.value})} placeholder="Nome do bebê *" required className="border rounded-lg p-3 col-span-2 text-sm" />
              <input name="birthDate" value={formBaby.birthDate} onChange={e => setFormBaby({...formBaby, birthDate: e.target.value})} type="date" required className="border rounded-lg p-3 text-sm" />
              <input name="birthWeight" value={formBaby.birthWeight} onChange={e => setFormBaby({...formBaby, birthWeight: e.target.value})} placeholder="Peso (kg) *" type="number" step="0.001" required className="border rounded-lg p-3 text-sm" />
              <input name="motherName" value={formBaby.motherName} onChange={e => setFormBaby({...formBaby, motherName: e.target.value})} placeholder="Nome da mãe *" required className="border rounded-lg p-3 text-sm" />
              <input name="fatherName" value={formBaby.fatherName} onChange={e => setFormBaby({...formBaby, fatherName: e.target.value})} placeholder="Nome do pai" className="border rounded-lg p-3 text-sm" />
              <input name="bloodType" value={formBaby.bloodType} onChange={e => setFormBaby({...formBaby, bloodType: e.target.value})} placeholder="Tipo sanguíneo" className="border rounded-lg p-3 text-sm" />
              <input name="allergies" value={formBaby.allergies} onChange={e => setFormBaby({...formBaby, allergies: e.target.value})} placeholder="Alergias" className="border rounded-lg p-3 text-sm" />
              <button type="submit" className="col-span-2 bg-pink-500 hover:bg-pink-600 text-white font-semibold py-3 rounded-xl transition text-sm">
                Cadastrar bebê
              </button>
            </form>
          </div>
        )}

        {/* Lista de bebês */}
        {babies.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Baby size={48} className="mx-auto mb-3 opacity-30" />
            <p>Nenhum bebê cadastrado ainda.</p>
            <p className="text-sm">Clique em "Novo bebê" para começar!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {babies.map(baby => (
              <div key={baby.id} onClick={() => abrirBebe(baby)}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center justify-between cursor-pointer hover:border-pink-200 hover:shadow-md transition">
                <div className="flex items-center gap-4">
                  <div className="bg-pink-100 rounded-full w-12 h-12 flex items-center justify-center text-2xl">
                    👶
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{baby.name}</h3>
                    <p className="text-sm text-gray-500">Nasceu em {baby.birthDate}</p>
                    <p className="text-sm text-gray-500">Mãe: {baby.motherName}</p>
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); deletarBaby(baby.id) }}
                  className="text-gray-300 hover:text-red-400 transition p-2">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )

  // ===== TELA DETALHES =====
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="max-w-2xl mx-auto p-6">

        {/* Header detalhes */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => { setTela("home"); setMostrarForm(false) }}
            className="bg-white border border-gray-200 p-2 rounded-xl hover:bg-gray-50 transition">
            <ChevronLeft size={20} />
          </button>
          <div className="bg-pink-100 rounded-full w-10 h-10 flex items-center justify-center text-xl">👶</div>
          <div>
            <h2 className="font-bold text-gray-800">{bebeSelecionado?.name}</h2>
            <p className="text-xs text-gray-500">Nasceu em {bebeSelecionado?.birthDate} · {bebeSelecionado?.birthWeight}kg</p>
          </div>
        </div>

        {/* Abas */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {abas.map(a => {
            const Icon = a.icon
            return (
              <button key={a.id} onClick={() => { setAba(a.id); setMostrarForm(false) }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${aba === a.id ? "bg-pink-500 text-white shadow" : "bg-white text-gray-500 border border-gray-100 hover:border-pink-200"}`}>
                <Icon size={15} /> {a.label}
              </button>
            )
          })}
        </div>

        {/* Botão adicionar registro */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-700">{abas.find(a => a.id === aba)?.label}</h3>
          <button onClick={() => setMostrarForm(!mostrarForm)}
            className="flex items-center gap-1 text-sm bg-pink-500 hover:bg-pink-600 text-white px-3 py-2 rounded-xl transition">
            <Plus size={15} /> Adicionar
          </button>
        </div>

        {/* Formulários por aba */}
        {mostrarForm && (
          <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-5 mb-4">
            <form onSubmit={cadastrarRegistro} className="grid gap-3">

              {aba === "feedings" && <>
                <input type="datetime-local" required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, horario: e.target.value})} />
                <input type="number" placeholder="Duração (minutos) *" required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, duracao: parseInt(e.target.value)})} />
                <select required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, tipoPeito: e.target.value})}>
                  <option value="">Tipo *</option>
                  <option value="ESQUERDO">Esquerdo</option>
                  <option value="DIREITO">Direito</option>
                  <option value="MAMADEIRA">Mamadeira</option>
                </select>
              </>}

              {aba === "sleeps" && <>
                <label className="text-sm text-gray-500">Hora que dormiu</label>
                <input type="datetime-local" required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, horaDormiu: e.target.value})} />
                <label className="text-sm text-gray-500">Hora que acordou</label>
                <input type="datetime-local" className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, horaAcordou: e.target.value})} />
              </>}

              {aba === "diapers" && <>
                <input type="datetime-local" required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, horario: e.target.value})} />
                <select required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, tipo: e.target.value})}>
                  <option value="">Tipo *</option>
                  <option value="XIXI">Xixi</option>
                  <option value="COCO">Cocô</option>
                  <option value="AMBOS">Ambos</option>
                </select>
              </>}

              {aba === "vaccines" && <>
                <input placeholder="Nome da vacina *" required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, nomeVacina: e.target.value})} />
                <label className="text-sm text-gray-500">Data da vacina</label>
                <input type="date" required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, data: e.target.value})} />
                <label className="text-sm text-gray-500">Próxima dose (opcional)</label>
                <input type="date" className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, proximaDose: e.target.value})} />
              </>}

              {aba === "consultations" && <>
                <label className="text-sm text-gray-500">Data da consulta</label>
                <input type="date" required className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, data: e.target.value})} />
                <input type="number" step="0.1" placeholder="Peso (kg)" className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, peso: parseFloat(e.target.value)})} />
                <input type="number" step="0.1" placeholder="Altura (cm)" className="border rounded-lg p-3 text-sm"
                  onChange={e => setFormRegistro({...formRegistro, altura: parseFloat(e.target.value)})} />
                <textarea placeholder="Observações" className="border rounded-lg p-3 text-sm resize-none" rows={3}
                  onChange={e => setFormRegistro({...formRegistro, observacoes: e.target.value})} />
              </>}

              <button type="submit" className="bg-pink-500 hover:bg-pink-600 text-white font-semibold py-3 rounded-xl transition text-sm">
                Salvar
              </button>
            </form>
          </div>
        )}

        {/* Lista de registros */}
        {registros.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p>Nenhum registro ainda.</p>
            <p className="text-sm">Clique em "Adicionar" para registrar!</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {registros.map(r => (
              <div key={r.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex justify-between items-start">
                <div className="text-sm text-gray-700">
                  {aba === "feedings" && <>
                    <p className="font-medium">🍼 {r.tipoPeito}</p>
                    <p className="text-gray-500">{r.horario?.replace("T", " às ")} · {r.duracao} min</p>
                  </>}
                  {aba === "sleeps" && <>
                    <p className="font-medium">😴 Dormiu às {r.horaDormiu?.replace("T", " ")}</p>
                    {r.horaAcordou && <p className="text-gray-500">Acordou às {r.horaAcordou?.replace("T", " ")}</p>}
                  </>}
                  {aba === "diapers" && <>
                    <p className="font-medium">🩲 {r.tipo}</p>
                    <p className="text-gray-500">{r.horario?.replace("T", " às ")}</p>
                  </>}
                  {aba === "vaccines" && <>
                    <p className="font-medium">💉 {r.nomeVacina}</p>
                    <p className="text-gray-500">Data: {r.data}</p>
                    {r.proximaDose && <p className="text-gray-500">Próxima dose: {r.proximaDose}</p>}
                  </>}
                  {aba === "consultations" && <>
                    <p className="font-medium">👨‍⚕️ Consulta em {r.data}</p>
                    {r.peso && <p className="text-gray-500">Peso: {r.peso}kg · Altura: {r.altura}cm</p>}
                    {r.observacoes && <p className="text-gray-500">{r.observacoes}</p>}
                  </>}
                </div>
                <button onClick={() => deletarRegistro(r.id)} className="text-gray-300 hover:text-red-400 transition p-1">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}