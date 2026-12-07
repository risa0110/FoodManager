import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const getTodayString = () =>{
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth()+1).padStart(2,'0');
        const day = String(today.getDate()).padStart(2,'0');

        const formattedDate =`${year}-${month}-${day}`;
        return formattedDate;
    } ;

const getExpirationInfo = (food) => {
    const useBy = food.expirationDates.消費期限;
    const bestBefore = food.expirationDates.賞味期限;

    if (useBy) return { label: "消費期限", date: useBy };
    if (bestBefore) return { label: "賞味期限", date: bestBefore };
    return { label: food.expirationType || "期限", date: null };
};

export default function DatalistCompo(){
    const [foods, foodsSet] = useState([]); //foodsという状態を作成。初期値を[]とする。
    const [doubleCheck, setDoubleCheck] = useState(false)
    const [deleteID, setDeleteID] =useState(null);

    useEffect(()=>{ //初回レンダリングがされたのちに、fetchFoods関数を実行する処理
      fetchFoods();  
    },[]); //[]は初回だけ実行する証

    const fetchFoods = async() =>{ //実行処理の下に書いてあっても実行できるのは、useEffectの特性が、「レンダリングが終わった後」だから、下まで一度読み込みは終わってるのよ。
        //asyncは、時間のかかる処理があった場合、その処理が終わるのを待っている間も、JavaScript全体を止めない。というもの。
        try{
            const res = await api.get("/foods"); //awaitは、ここの処理(API通信)が終わるまで次の処理には行けないよのコード。なので...
            foodsSet(res.data); //👆でawaitされてるから、API通信によってデータ取得がすべて終わるまで、foodSetの処理ができない。
            //※foodSetはfoodsの更新用関数。ここでは、「今foodsに入ってるデータを、この配列に更新して！」って言ってる。
        }catch(error){
            console.log(error);
        }
    }

    const deleteFood = async()=>{
        try{
            await api.delete(`/foods/${deleteID}`)
            fetchFoods();
            setDoubleCheck(false)
        }catch(error){
            console.log(error);
        }
    }
    
    const todayStr = getTodayString();
    const todayFoods = foods.filter((food) => {
        const { date } = getExpirationInfo(food);
        return date === todayStr; // 消費期限でも賞味期限でも「今日」ならヒットする
    });

    const storageClass = {
        "常温":"room",
        "冷蔵":"fridge",
        "冷凍":"freezer"
    }

    return(
        <>
            <div className="today-list container">
                <div className="list-header">
                    <div className="left">
                        <img src="./icon/calender_takujou.png" alt="カレンダーアイコン"/>
                        <h2 className="caution">今日切れの食材</h2>
                    </div>
                </div>
                <div className="today-list-items">
                    {todayFoods.map((tFood) => {
                        const { label, date } = getExpirationInfo(tFood);
                        return (
                            <div className="food-card" key={tFood.id}>
                                <Link to={`/detail/${tFood.id}`}>
                                    <div><img src={`/images/${tFood.image}`} alt={`${tFood.name}の画像`}/></div>
                                    <div>
                                        <p>{tFood.name}</p>
                                        <p className={`storage-typ strtyp-${storageClass[tFood.storageType]}`}>{tFood.storageType}</p>
                                        <div>
                                            <p>{label} : {date}</p>
                                            <p className="exp-today">今日まで</p>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="food-list container">
                <div className="list-header">
                    <div className="left">
                        <h2 className="title">食品在庫一覧</h2>
                    </div>
                    <div></div>
                </div>
                <div className="foods-list-items">
                    {foods.map((food) => {
                        //有効な期限を取り出し、今日・期限切れを判定する
                        const { label, date } = getExpirationInfo(food);
                        const isToday = date !== null && date === todayStr;
                        const isExpired = date !== null && date < todayStr;

                        return (
                            <div className="food-card" key={food.id}>
                                <Link to={`/detail/${food.id}`}>
                                    <div><img src={`/images/${food.image}`} alt={`${food.name}の画像`}/></div>
                                    <div>
                                        <h3>{food.name}</h3>
                                        <p className={`storage-typ strtyp-${storageClass[food.storageType]}`}>{food.storageType}</p>

                                        {/* 判定済みの変数をそのまま表示 */}
                                        <p>{label} : {date ?? "未設定"}</p>
                                        {isToday && <p className="exp-today">今日まで</p>}
                                        {isExpired && <p className="exp-before">{label}切れ</p>}
                                    </div>
                                </Link>
                                <div className="delete-btn datalist-page-btn">
                                    <button onClick={() => {
                                        setDoubleCheck(true);
                                        setDeleteID(food.id);
                                    }}>削除</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="register-btn container">
                <Link to="/register" >✚  食材登録</Link>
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
        </>
    )
}
