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
    const [hasExpirationD, setHasExpirationD]=useState(true);

    const [statusMsg, setStatusMsg] = useState("");

    useEffect(()=>{
        fetchFood();
    },[]);
    useEffect(()=>{
        if(!food) return;
        setName(food.name);
        setCategory(food.category);
        setStorageType(food.storageType);
        setMemo(food.memo);
        
        // 実際に賞味期限・消費期限のどちらに日付が入っているかを確認する
        const bestBefore = food.expirationDates?.["賞味期限"];
        const useBy = food.expirationDates?.["消費期限"];

        // どんな形式（スラッシュ区切りやISO形式）で来ても先頭10文字の YYYY-MM-DD に揃える関数
        
        if (bestBefore || useBy) {
            setHasExpirationD(true);
            if (food.expirationType === "消費期限" && useBy) {
                setExpirationT("消費期限");
                setExpirationD(useBy);
            }else if (food.expirationType === "賞味期限" && bestBefore) {
                setExpirationT("賞味期限");
                setExpirationD(bestBefore);
            } else if (useBy) {
                setExpirationT("消費期限");
                setExpirationD(useBy);
            } else {
                setExpirationT("賞味期限");
                setExpirationD(bestBefore);
            }
        } else {
            setHasExpirationD(false);
            setExpirationT(food.expirationType || "賞味期限");
            setExpirationD("");
        }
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
            await api.delete(`/foods/${deleteID}`);
            setDoubleCheck(false);
            toHome('/')
        }catch(error){
            console.log(error);
        }
    }
    if(!food){
        return <p>読み込み中...</p>
    }

    const bestBeforD = (hasExpirationD && expirationT === "賞味期限") ? expirationD : null;
    const useByD = (hasExpirationD && expirationT === "消費期限") ? expirationD : null;

    const updateFood ={
        ...food,
        id:food.id,
        name,
        category,
        storageType,
        expirationDates: hasExpirationD ? {
            "賞味期限": expirationT === "賞味期限" ? expirationD : (food.expirationDates?.["賞味期限"] || null),
            "消費期限": expirationT === "消費期限" ? expirationD : (food.expirationDates?.["消費期限"] || null),
        } : {
            "賞味期限": null,
            "消費期限": null,
        },
        expirationType:expirationT,
        registrationDate:food.registrationDate,
        memo:memo,

        isEstimated:!hasExpirationD
    }

    const handleExpirationTypeChange = (newType) => {
        setExpirationT(newType);
        // 元のデータ（food.expirationDates）にその種類の日付があればセットし、なければ空にする
        const savedDate = food.expirationDates?.[newType];
        if (savedDate) {
            setExpirationD(String(savedDate).replace(/\//g, "-").slice(0, 10));
        } else {
            setExpirationD("");
        }
    };
   
    // 元のデータと現在の入力値を比較（1つでも変わっていれば true）
    const cleanDate = (d) => (!d || d === "null" || d === "なし") ? "" : String(d).replace(/\//g, "-").slice(0, 10);
    const origBestBefore = cleanDate(food.expirationDates?.["賞味期限"]);
    const origUseBy = cleanDate(food.expirationDates?.["消費期限"]);
    const origHasExp = Boolean(origBestBefore || origUseBy);
    const origType = (food.expirationType === "消費期限" && origUseBy) ? "消費期限"
                : (food.expirationType === "賞味期限" && origBestBefore) ? "賞味期限"
                : origUseBy ? "消費期限" : "賞味期限";
    const origDate = origType === "消費期限" ? origUseBy : origBestBefore;

    const isChanged =
        name !== (food.name || "") ||
        category !== (food.category || "") ||
        storageType !== (food.storageType || "") ||
        (memo || "") !== (food.memo || "") ||
        hasExpirationD !== origHasExp ||
        (hasExpirationD && (expirationT !== origType || expirationD !== origDate));
    
        const editPost = async(e)=>{
        e.preventDefault()
        // 変更がない場合はメッセージを出してAPI通信をスキップ
        if (!isChanged) {
            setStatusMsg("変更された項目がありません");
            return;
        }

        // 必須チェック
        if (!name.trim() || !category || !storageType) {
            setStatusMsg("食品名・カテゴリ・保存方法は必須です");
            return;
        }
        if (hasExpirationD && !expirationD) {
            setStatusMsg("期限日を入力してください");
            return;
        }

        try{
            await api.put(`/foods/${food.id}`,updateFood);
            await fetchFood();
            setStatusMsg("");
            setEditMode(false)
        }catch(error){
            console.log(error);
            setStatusMsg("保存に失敗しました");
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
                        <form id="edit-food-form" className="register-form" onSubmit={editPost}>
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
                            <div className="radio-btn">
                                <p>商品に消費・賞味期限の記載はありますか？</p>
                                <div>
                                    <div>
                                        <input type="radio" name="hasExpiration" checked={hasExpirationD} onChange={()=>setHasExpirationD(true)} />
                                        <label>はい</label>
                                    </div>
                                    <div>
                                        <input type="radio" name="hasExpiration" checked={!hasExpirationD} onChange={()=>setHasExpirationD(false)}/>
                                        <label>いいえ</label>
                                    </div>
                                </div>
                            </div>
                            {
                                hasExpirationD &&(
                                    <div>
                                        <div className="radio-btn">
                                            <p>消費期限、または賞味期限どちらの記載がありますか？</p>
                                            <div>
                                                <input type="radio" name="expirationType" checked={expirationT==="賞味期限"} value="賞味期限" onChange={()=>handleExpirationTypeChange("賞味期限")}/>
                                                <label>賞味期限</label>
                                                <input type="radio" name="expirationType" checked={expirationT==="消費期限"} value="消費期限" onChange={()=>handleExpirationTypeChange("消費期限")}/>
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
                                        <p>{food.expirationDates.賞味期限 ?? "未設定"}</p>
                                        <p>{food.expirationDates.消費期限 ?? "未設定"}</p>
                                        <p>{food.registrationDate}</p>
                                        <p>{food.memo}</p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )
                }
                {statusMsg && (
                    <p className="caution" style={{ textAlign: "center", marginTop: "1rem" }}>
                        {statusMsg}
                    </p>
                )}
                <div className="select-button">
                        {editMode?(
                            <>
                                <div className="edit">
                                    <button type="button" onClick={editPost}>保存</button>
                                </div>
                                <div className="delete">
                                    <button type="button" 
                                            onClick={() => {
                                                setStatusMsg("")
                                                setEditMode(false)
                                            }}>キャンセル</button>
                                </div>
                            </>
                        ):(
                            <>
                                <div className="edit">
                                    <button type="button" 
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setEditMode(true)
                                            }}>編集</button>
                                </div>
                                <div className="delete">
                                    <button type="button" onClick={() => {
                                        setDoubleCheck(true);
                                        setDeleteID(numID);
                                    }}>削除</button>
                                </div>
                            </>
                        )}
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