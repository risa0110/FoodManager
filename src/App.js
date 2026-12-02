import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./Pages/Home"
import Register from "./Pages/Register"
import Detail from "./Pages/Detail"
import "./style.css"
export default function App(){
  return(
    <>
      <BrowserRouter>
        <Routes path="/">
          <Route index element={<Home/>}/>
          <Route path="register" element={<Register/>}/>
          <Route path="detail/:id" element={<Detail/>}/>
        </Routes>
      </BrowserRouter>
    </>
  )
}