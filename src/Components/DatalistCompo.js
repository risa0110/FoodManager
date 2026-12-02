import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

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
    const registrationD = () =>{
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth()+1).padStart(2,'0');
        const day = String(today.getDate()).padStart(2,'0');

        const formattedDate =`${year}-${month}-${day}`;
        return formattedDate;
    } ;
    const todayFoods = foods.filter(food=>{
        return food.expirationDates.消費期限 === registrationD()
    })//ここを、expirationDate"s"にしちゃったから要修正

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
                    {
                        todayFoods.map((tFood)=>{
                            return(
                                <>
                                    <div className="food-card" key={tFood.id}>
                                        <Link to={`/detail/${tFood.id}`}>
                                            <div><img src={`/images/${tFood.image}`} alt={`${tFood.name}の画像`}/></div>
                                            <div>
                                                <p>{tFood.name}</p>
                                                <p className={`storage-typ strtyp-${storageClass[tFood.storageType]}`}>{tFood.storageType}</p>
                                                <div>
                                                    <p>{tFood.expirationType} : {tFood.expirationDates.消費期限}</p>
                                                    <p className="exp-today">今日まで</p>
                                                </div>
                                            </div>
                                        </Link>
                                    </div>
                                </>
                            )
                        })
                    }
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
                    {
                        foods.map((food)=>{
                            return(
                                <>
                                    <div className="food-card" key={food.id}>
                                        <Link to={`/detail/${food.id}`}>
                                            <div><img src={`/images/${food.image}`} alt={`${food.name}の画像`}/></div>
                                            <div>
                                                <h3>{food.name}</h3>
                                                <p className={`storage-typ strtyp-${storageClass[food.storageType]}`}>{food.storageType}</p>
                                                <p>{food.expirationType} : </p>
                                                <p> {food.expirationType==="消費期限"?(
                                                        food.expirationDates.消費期限
                                                    ):food.expirationType==="賞味期限"?(
                                                        food.expirationDates.賞味期限
                                                    ):null}
                                                </p>
                                                {food.expirationDates.賞味期限===registrationD() || food.expirationDates.消費期限===registrationD() ? (
                                                    <p className="exp-today">今日まで</p>
                                                ):food.expirationDates.賞味期限<registrationD() || food.expirationDates.消費期限<registrationD() ? (
                                                    <p className="exp-before">期限切れ</p>
                                                ):null}
                                            </div>
                                        </Link>
                                        <div className="delete-btn datalist-page-btn">
                                            <button onClick={()=>{
                                                setDoubleCheck(true);
                                                setDeleteID(food.id)}}>削除</button>
                                        </div>
                                    </div>
                                </>

                            )
                        })
                    }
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
