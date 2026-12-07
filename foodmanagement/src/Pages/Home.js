import { Link } from "react-router-dom";
import DatalistCompo from "../Components/DatalistCompo";
export default function Home(){
    return(
        <>
            <header>
                <Link to="/">
                    <div><img src="/icon/kaden_reizouko_tsumekomu.png" alt="アプリアイコン"/></div>
                    <div>
                        <h1 className="title">Food Manager</h1>
                        <p>食材を管理して、ムダなくおいしく！</p>
                    </div>
                </Link>
                <div className="register-btn"  id="register-btn-down">
                    <Link to="/register" >✚  食材登録</Link>
                </div>
            </header>
            <hr/>
            <main className="container">
                <DatalistCompo/>
            </main>
            <footer></footer>
        </>
    )
}