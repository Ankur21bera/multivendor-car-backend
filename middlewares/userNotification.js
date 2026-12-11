
import Notification from "../models/notification.js";

const createNotification = async ({
    recipient,
    recipientModel,
    type,
    title,
    message,
    link = "",
    metadata = {}
}) => {
    try {
        const notification = await Notification.create({
            recipient,
            recipientModel,
            type,
            title,
            message,
            link,
            metadata
        });

        console.log("Notification Saved:", notification._id);

        return notification;

    } catch (error) {
        console.log("Notification Error:", error);
        return null;
    }
};

export default createNotification;
