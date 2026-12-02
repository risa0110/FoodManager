import { useEffect,useState } from "react"
import api from "../services/api"
import { useNavigate, useParams } from "react-router-dom";
import { Link } from "react-router-dom";
export default function DetailCompo () {
    const [editMode,setEditMode] = useState(false);
    const [food,setFood]=useState(null);
    const [doubleCheck, setDoubleCheck] = useState(false)
    const [deleteID, setDeleteID] =useState(null);

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [storageType, setStorageType] = useState("");
    const [expirationD, setExpirationD]=useState("");
    const [expirationT, setExpirationT] = useState("賞味期限");
    const [memo, setMemo]=useState("");
    const [hasExpireationD, setHasExpireationD]=useState(true);

    useEffect(()=>{
        fetchFood();
    },[]);
    useEffect(()=>{
        if(!food) return;
        setName(food.name);
        setCategory(food.category);
        setStorageType(food.storageType);
        setMemo(food.memo);
        setHasExpireationD(!food.isEstimated);
        const type = food.expirationType || "賞味期限";
        setExpirationT(type);
        setExpirationD(food.expirationDates?.[type] || "");
    },[food])
    const {id} = useParams();
    const numID = Number(id);

    const toHome = useNavigate();

    const fetchFood = async()=>{
        try{
            const res = await api.get("/foods");
            const target = res.data.find((food)=>{
                return food.id === numID;
            })
            setFood(target);
            console.log(target)
            //if クエリのidとfoodsのidが同じなら、そのデータを取ってくる。
        }catch(error){
            console.log(error);
        }
    }
    const deleteFood = async()=>{
        try{
            await api.delete(`/foods/${deleteID}`)
            fetchFood();
            setDoubleCheck(false);
            toHome('/')
        }catch(error){
            console.log(error);
        }
    }
    if(!food){
        return <p>読み込み中...</p>
    }

    const bestBeforD = (hasExpireationD && expirationT === "賞味期限") ? expirationD : null;
    const useByD = (hasExpireationD && expirationT === "消費期限") ? expirationD : null;

    const updateFood ={
        ...food,
        id:food.id,
        name,
        category,
        storageType,
        expirationDates:{
            "賞味期限":bestBeforD,
            "消費期限":useByD,
        },
        expirationType:expirationT,
        registrationDate:food.registrationDate,
        note:memo,

        isEstimated:!hasExpireationD
    }
    const editPost = async(e)=>{
        e.preventDefault()
        try{
            await api.put(`/foods/${food.id}`,updateFood);
            fetchFood();
            setEditMode(false)
        }catch(error){
            console.log(error);
        }
    }
    return(
        <>
            <div>
                <Link to="/">← 一覧へ戻る(Home)</Link>
            </div>
            <div className="container white-container">
                {
                    editMode ?(
                        <form onSubmit={editPost}>
                            <div>
                                <label>食品名</label>
                                <input type="text" value={name} onChange={(e)=>setName(e.target.value)} required/>
                            </div>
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
                            <div>
                                <p>商品に消費・賞味期限の記載はありますか？</p>
                                <div>
                                    <input type="radio" checked={hasExpireationD} onChange={()=>setHasExpireationD(true)} />
                                    <label>はい</label>
                                </div>
                                <div>
                                    <input type="radio" checked={!hasExpireationD} onChange={()=>setHasExpireationD(false)}/>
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
                            <button type="submit">完了</button>
                        </form>
                    ):(
                        <>
                            <div key={food.id}>
                                <div className="food-detail-card">
                                    <img src={`/images/${food.image}`} alt={`${food.name}の画像`}/>
                                    <h2>{food.name}</h2>
                                </div>
                                <div className="food-detail">
                                    <div>
                                        <p>カテゴリ</p>
                                        <p>保存方法</p>
                                        <p>賞味期限</p>
                                        <p>消費期限</p>
                                        <p>登録日</p>
                                        <p>メモ</p>
                                    </div>
                                    <div>
                                        <p>{food.category}</p>
                                        <p>{food.storageType}</p>
                                        <p>{food.expirationDates.賞味期限}</p>
                                        <p>{food.expirationDates.消費期限}</p>
                                        <p>{food.registrationDate}</p>
                                        <p>{food.memo}</p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )
                }
                <div className="select-button">
                    <div className="edit">
                        {editMode?(
                            <></>
                        ):(
                            <button onClick={()=>setEditMode(true)}>編集</button>
                        )}
                    </div>
                    <div className="delete">
                        <button onClick={()=>{
                            setDoubleCheck(true);
                            setDeleteID(numID)
                        }}>削除</button>
                    </div>
                </div>
                <div>
                    {
                        doubleCheck ?(
                            <>
                                <div className="deleteCautionPopup">
                                    <h2>本当によろしいですか？</h2>
                                    <button onClick={()=>deleteFood()}>はい</button>
                                    <button onClick={()=>setDoubleCheck(false)}>いいえ(戻る)</button>
                                </div>
                            </>
                        ):(
                            <></>
                        )
                    }
                </div>
            </div>
        </>
    )
}