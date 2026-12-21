import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import ProductLibrary from './pages/ProductLibrary'
import ProductDetail from './pages/ProductDetail'
import ProductEditor from './pages/ProductEditor'
import Scan from './pages/Scan'
import Routines from './pages/Routines'
import RoutineDetails from './pages/RoutineDetails'
import RoutineBuilder from './pages/RoutineBuilder'
import RoutineSummary from './pages/RoutineSummary'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<ProductLibrary />} />
        <Route path="products/new" element={<ProductEditor />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="products/:id/edit" element={<ProductEditor />} />
        <Route path="scan" element={<Scan />} />
        <Route path="routines" element={<Routines />} />
        <Route path="routines/new" element={<RoutineBuilder />} />
        <Route path="routines/:id" element={<RoutineDetails />} />
        <Route path="routines/:id/edit" element={<RoutineBuilder />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* Facial-lady summary renders without the app chrome so it prints cleanly */}
      <Route path="routines/:id/summary" element={<RoutineSummary />} />
    </Routes>
  )
}
