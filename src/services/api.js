import axios from "axios";

export default axios.create({
    baseURL: "http://localhost:3001/"
})
/*スマホでも見たいときはこっちで起動！http://192.168.1.159:3001/*/