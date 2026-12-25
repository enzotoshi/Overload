import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout.tsx'
import Creditos from './pages/Creditos.tsx'
import ExercicioForm from './pages/ExercicioForm.tsx'
import Exercicios from './pages/Exercicios.tsx'
import Historico from './pages/Historico.tsx'
import Treinos from './pages/Treinos.tsx'

// Cada <Route> liga um endereço a uma tela.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Treinos />} />
        <Route path="historico" element={<Historico />} />
        <Route path="exercicios" element={<Exercicios />} />
        <Route path="exercicios/novo" element={<ExercicioForm />} />
        <Route path="exercicios/:id" element={<ExercicioForm />} />
        <Route path="creditos" element={<Creditos />} />
        {/* Endereço que não existe volta para o início */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
