import "../../global.css";
import { useEffect } from "react";
import { Stack } from "expo-router";
import * as Notifications from "expo-notifications";
import { registerForPushNotificationsAsync } from "../lib/notifications";

export default function RootLayout() {
  useEffect(() => {
    // Request permission immediately when app opens
    registerForPushNotificationsAsync().then((token) =>
      console.log("Push Token Generated:", token),
    );

    // Listen for incoming notifications when app is active
    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("Notification received!", notification);
      },
    );

    return () => {
      notificationListener.remove();
    };
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
