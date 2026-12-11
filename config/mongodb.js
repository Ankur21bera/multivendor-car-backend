import mongoose from "mongoose";

const ConnectDb = async () => {
    mongoose.connection.on("connected",()=>console.log("Database Connected"));
    await mongoose.connect(`${process.env.MONGODB_URI}/car-rental`)
}

export default ConnectDb;