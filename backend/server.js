const express = require("express");
const cors = require("cors");

const app = express();
const port = 3001;

const fs = require("fs"); //ファイル操作機能を導入(CRUDをするのに必須)
const path = require("path"); //ファイルの場所(パス)を扱うための機能
const filePath = path.join( //それぞれをくっつけてる！pathを使うことで、パスの記述が"/" "\"どちらでも対応できるようにしてる！
    __dirname, //C:\FoodManagement\backendをここで取ってきてる
    "data",
    "foods.json"
);
const filePathForRules = path.join(
    __dirname,
    "data",
    "expirationRules.json"
);

require("dotenv").config();
const z = require("zod");

const {GoogleGenAI} = require("@google/genai");
const genAI = new GoogleGenAI({
    apiKey:process.env.GEMINI_API_KEY
})

async function askGemini(name, storageType) {
    const expirationDatesJsonSchema = {
                    type:"object",
                    properties:{
                        賞味期限: {
                            type: "integer"
                        },
                        消費期限: {
                            type: "integer"
                        }
                    },
                    required:["賞味期限","消費期限"]
    };
    const expirationDatesSchema = z.fromJSONSchema(expirationDatesJsonSchema);

    const prompt = `
                        食品名：${name}
                        保存方法：${storageType}
                        
                        この食品について、一般的に考えられるおおよその賞味期限と消費期限を、保存開始から何日後かという整数で推定してください。
                        厳密な期限ではなく、家庭での食品管理に使用するための目安として回答してください。
                    `;
    const interaction = await genAI.interactions.create({
                    model: "gemini-3.6-flash",
                    input: prompt,
                    response_format: {
                        type: 'text',
                        mime_type: 'application/json',
                        schema: expirationDatesJsonSchema
                    },
    });
    const eDates = expirationDatesSchema.parse(JSON.parse(interaction.output_text));
    return eDates;
}



app.use(cors());
app.use(express.json());

app.get("/",(req,res)=>{
    res.send("成功！")
})

const categoryImg = {
        野菜:"vegetable_cabbage2.png",
        肉:"food_niku_katamari_abura.png",
        魚介類:"fish_sakana_sake.png",
        果物:"fruit_ringo.png",
        卵・乳製品等:"egg_white.png",
        穀物・パン類:"pan_bread_1kin_yama.png",
        調味料:"cooking_solt_pepper.png",
        飲料:"petbottle_tea.png",
        お菓子:"potatochips.png",
        インスタント食品:"food_instant_fukuro_ra-men.png",
        冷凍食品:"food_reitou_syokuhin.png",
        その他:"food_box.png"
    }

app.get("/foods",(req,res)=>{
    const data = fs.readFileSync( //foods.jsonを読み込む。ただし、この時点では、jsonデータに見えるだけのstringデータ。ただの文字列。
        filePath,
        "utf-8" //これは文字化けを防ぐために
    );
    const foods = JSON.parse(data); //ここでやっと上の文字列を、JavaScriptオブジェクトに変換する。これでコードの操作ができるようになる！

    res.json(foods); // ここでついに！JavaScriptオブジェクトをJSON文字列に変換して送る。
});

app.post("/foods",async(req,res)=>{
    const data = fs.readFileSync( //foods.jsonを読み込む。ただし、この時点では、jsonデータに見えるだけのstringデータ。ただの文字列。
        filePath,
        "utf-8" //これは文字化けを防ぐために
    );
    const foods = JSON.parse(data); //ここでやっと上の文字列を、JavaScriptオブジェクトに変換する。これでコードの操作ができるようになる！
    const newFood = req.body;
    
    newFood.image=categoryImg[newFood.category];
    
    const maxID = foods.reduce((max,food)=>{ //これによって、現在の配列のfood.idの最大値がわかる
        return food.id > max ?food.id :max; 
    },0);
    newFood.id=maxID+1;//最大値より+1することで、数値がかぶることはない。

    if(!newFood.isEstimated){
        foods.push(newFood);

        fs.writeFileSync(
            filePath,
            JSON.stringify(
                foods,
                null,
                4)
        )

        res.sendStatus(201);
    }else{
        const rulesData = fs.readFileSync(
            filePathForRules,
            "utf-8"
        );
        const rules = JSON.parse(rulesData);
        const hasRule = rules.find(rule=>{
            return rule.name === newFood.name && rule.storageType === newFood.storageType;
        })


        const expirationDate={
            賞味期限:0,
            消費期限:0
        }

        if(hasRule){
            expirationDate.賞味期限 = hasRule.expirationDates.賞味期限;
            expirationDate.消費期限 = hasRule.expirationDates.消費期限;
            console.log(expirationDate)
            console.log("ruleDBにデータがあります！")
        }else{
            console.log("ruleDBにデータはありません。")
            const result = await askGemini(
                newFood.name,
                newFood.storageType
            );
            console.log(result);

            const newRules = {
                name:newFood.name,
                storageType:newFood.storageType,
                expirationDates:{
                    賞味期限:result.賞味期限,
                    消費期限:result.消費期限
                }
            };
            rules.push(newRules);
            fs.writeFileSync(
                filePathForRules,
                JSON.stringify(
                    rules,
                    null,
                    4)
            )

            expirationDate.賞味期限 = result.賞味期限;
            expirationDate.消費期限 = result.消費期限;
            
        }
        const addDays = (days) => {
            const today = new Date();

            today.setDate(today.getDate()+days);

            const year = today.getFullYear();
            const month = String(today.getMonth()+1).padStart(2,'0');
            const day = String(today.getDate()).padStart(2,'0');

            return `${year}-${month}-${day}`;
        }
        newFood.expirationDates.賞味期限 = addDays(expirationDate.賞味期限);
        newFood.expirationDates.消費期限 = addDays(expirationDate.消費期限);

        foods.push(newFood);
        fs.writeFileSync(
            filePath,
            JSON.stringify(
                foods,
                null,
                4)
        )

        res.sendStatus(201);

    }
})


app.delete("/foods/:id",(req,res)=>{
    const data = fs.readFileSync( //foods.jsonを読み込む。ただし、この時点では、jsonデータに見えるだけのstringデータ。ただの文字列。
        filePath,
        "utf-8" //これは文字化けを防ぐために
    );
    const foods = JSON.parse(data); //ここでやっと上の文字列を、JavaScriptオブジェクトに変換する。これでコードの操作ができるようになる！

    const deleteID = Number(req.params.id);
    const deleteFood = foods.filter(food=>{
        return food.id !== deleteID;
    });

    fs.writeFileSync(
        filePath,
        JSON.stringify(
            deleteFood,
            null,
            4)
    )
    res.json(deleteFood);

})
app.put("/foods/:id",(req,res)=>{
    const data = fs.readFileSync( //foods.jsonを読み込む。ただし、この時点では、jsonデータに見えるだけのstringデータ。ただの文字列。
        filePath,
        "utf-8" //これは文字化けを防ぐために
    );
    const foods = JSON.parse(data); //ここでやっと上の文字列を、JavaScriptオブジェクトに変換する。これでコードの操作ができるようになる！

    const updateFood = req.body;
    updateFood.image=categoryImg[updateFood.category];
    
    const updateID = Number(req.params.id);
    const index = foods.findIndex(food=>{
        return food.id ===updateID
    })

    foods[index] = updateFood

    fs.writeFileSync(
        filePath,
        JSON.stringify(
            foods,
            null,
            4)
    )
    res.json(foods);
})

app.listen(port,"0.0.0.0",()=>{
    console.log(`Server running at http://localhost:${port}`);
})

