import { Link } from "react-router-dom";
import RegisterCompo from "../Components/RegisterCompo";
export default function Register(){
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
            </header>
            <hr/>
            <main className="container">
                <RegisterCompo/>
            </main>
            <footer></footer>
        </>
    )
}