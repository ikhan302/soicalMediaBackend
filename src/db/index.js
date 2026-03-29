import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connect_DB = async() => {
    try {
        const respones = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log("DataBase Successfully Connected: ", respones)
    } catch (error) {
       console.error("Fail to connect database: ", error) 
    }
}

export default connect_DB