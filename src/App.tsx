import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout.tsx'
import Backup from './pages/Backup.tsx'
import Creditos from './pages/Creditos.tsx'
import ExercicioForm from './pages/ExercicioForm.tsx'
import Exercicios from './pages/Exercicios.tsx'
import Hiit from './pages/Hiit.tsx'
import Perfil from './pages/Perfil.tsx'
import Historico from './pages/Historico.tsx'
import HistoricoDetalhe from './pages/HistoricoDetalhe.tsx'
import Progressao from './pages/Progressao.tsx'
import Semana from './pages/Semana.tsx'
import SessaoAtual from './pages/SessaoAtual.tsx'
import TreinoForm from './pages/TreinoForm.tsx'
import Treinos from './pages/Treinos.tsx'

// Cada <Route> liga um endereço a uma tela.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Treinos />} />
        <Route path="hiit" element={<Hiit />} />
        <Route path="historico" element={<Historico />} />
        <Route path="historico/:id" element={<HistoricoDetalhe />} />
        <Route path="treinos/novo" element={<TreinoForm />} />
        <Route path="treinos/:id" element={<TreinoForm />} />
        <Route path="sessao/:id" element={<SessaoAtual />} />
        <Route path="exercicios" element={<Exercicios />} />
        <Route path="exercicios/novo" element={<ExercicioForm />} />
        <Route path="exercicios/:id" element={<ExercicioForm />} />
        <Route path="semana" element={<Semana />} />
        <Route path="progressao" element={<Progressao />} />
        <Route path="perfil" element={<Perfil />} />
        <Route path="backup" element={<Backup />} />
        <Route path="creditos" element={<Creditos />} />
        {/* Endereço que não existe volta para o início */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
