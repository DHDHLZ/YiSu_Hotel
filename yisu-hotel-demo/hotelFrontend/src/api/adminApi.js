import { useParams } from "react-router-dom";
import axios from "../utils/request";
//登录
export const $login = async (params)=>{ 
    let {data} =await axios.get('node/server',{params})
    return data
}