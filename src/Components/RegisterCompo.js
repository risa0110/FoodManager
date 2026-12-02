import { useState,useEffect } from "react"
import api from "../services/api"
import { Link } from "react-router-dom";

export default function RegisterCompo(){
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [storageType, setStorageType] = useState("");
    const [expirationD, setExpirationD]=useState("");
    const [expirationT, setExpirationT] = useState("賞味期限");
    const [memo, setMemo]=useState("");
    const [hasExpireationD, setHasExpireationD]=useState(true);

    const registrationD = () =>{
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth()+1).padStart(2,'0');
        const day = String(today.getDate()).padStart(2,'0');

        const formattedDate =`${year}-${month}-${day}`;
        return formattedDate;
    } ;

    const bestBeforD = expirationT==="賞味期限" ? expirationD:null;
    const useByD = expirationT==="消費期限" ?  expirationD: null;

    const resetForm=()=>{
        setName("");
        setCategory("");
        setStorageType("");
        setExpirationD("");
        setExpirationT("賞味期限");
        setMemo("");
        setHasExpireationD(true);
    }

    const registerFood= async(e) =>{
        e.preventDefault();

        const newFood = {
            name,
            category,
            storageType,
            expirationDates:{
                "賞味期限":bestBeforD,
                "消費期限":useByD
            },
            expirationType:expirationT,
            registrationDate:registrationD(),
            memo,

            isEstimated:!hasExpireationD
        };

        try{
            await api.post("/foods", newFood);
            resetForm();
        }catch(error){
            console.log(error);
        }
    }
 
    return(
        <>
            <div>
                <Link to="/">← 一覧へ戻る(Home)</Link>
            </div>
            <div className="white-container">
                <h2 className="title" style={{margin:"1.5rem 0 2rem", textAlign:"center"}}>食品登録画面</h2>
                <form onSubmit={registerFood} className="register-form">
                    <div>
                        <label>食品名</label>
                        <input type="text" value={name} onChange={(e)=>setName(e.target.value)} required/>
                    </div>
                    <div>
                        <div>
                            <label>カテゴリ</label>
                            <select value={category} onChange={(e)=>setCategory(e.target.value)} required>
                                <option value="" disabled>選択してください</option>
                                <option value="野菜">野菜</option>
                                <option value="肉">肉</option>
                                <option value="魚介類">魚介類</option>
                                <option value="果物">果物</option>
                                <option value="卵・乳製品等">卵・乳製品等</option>
                                <option value="穀物・パン類">穀物・パン類</option>
                                <option value="調味料">調味料</option>
                                <option value="飲料">飲料</option>
                                <option value="お菓子">お菓子</option>
                                <option value="インスタント食品">インスタント食品</option>
                                <option value="冷凍食品">冷凍食品</option>
                                <option value="その他">その他</option>
                            </select>
                        </div>
                        <div>
                            <label>保存方法</label>
                            <select value={storageType} onChange={(e)=>setStorageType(e.target.value)} required>
                                <option value="" disabled>選択してください</option>
                                <option value="冷蔵">冷蔵</option>
                                <option value="冷凍">冷凍</option>
                                <option value="常温">常温</option>
                            </select>
                        </div>
                    </div>
                    <div className="radio-btn">
                        <p>商品に消費・賞味期限の記載はありますか？</p>
                        <div>
                            <input type="radio" name="expirationD" checked={hasExpireationD} onChange={()=>setHasExpireationD(true)} />
                            <label>はい</label>
                            <input type="radio" name="expirationD" checked={!hasExpireationD} onChange={()=>setHasExpireationD(false)}/>
                            <label>いいえ</label>
                        </div>
                    </div>
                    {
                        hasExpireationD &&(
                            <div>
                                <div className="radio-btn">
                                    <p>消費期限・賞味期限</p>
                                    <div>
                                        <input type="radio" name="expirationType" checked={expirationT==="賞味期限"} value="賞味期限" onChange={(e)=>setExpirationT("賞味期限")}/>
                                        <label>賞味期限</label>
                                        <input type="radio" name="expirationType" checked={expirationT==="消費期限"} value="消費期限" onChange={(e)=>setExpirationT("消費期限")}/>
                                        <label>消費期限</label>
                                    </div>
                                </div>
                                <input type="date" value={expirationD} onChange={(e)=>setExpirationD(e.target.value)} required/>
                            </div>
                        )
                    }
                    <div>
                        <label>メモ</label>
                        <textarea value={memo} onChange={(e)=>setMemo(e.target.value)}/>
                    </div>
                    <div>
                        <input className="submit-btn" type="submit" value="登録！"/>
                    </div>
                </form>
            </div>
        </>
    )
}