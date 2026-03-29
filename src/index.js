import dotenv from "dotenv"
import connect_DB from "./db/index.js"
import { app } from "./app.js"
dotenv.config({
    path:"./.env"
})

connect_DB()
.then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log ('server running at PORT: ', process.env.PORT)
    })
  })
.catch((error) => {
    console.log("MONGO DB connection failed! ", error)
  })