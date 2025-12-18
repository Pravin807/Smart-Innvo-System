import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
const SuccesNotification = (title: string, message: string) => {
  const isDark = document.documentElement.classList.contains("dark");
  notifications.show({
    color: "teal",
    title: title,
    message: message,
    withCloseButton: true,
    className: "!border-teal-500 dark:bg-gray-700 bg-gray-900",
    withBorder: true,
    icon: <IconCheck style={{ width: "90%", height: "90%" }} />,
    styles: {
      root: {
        backgroundColor: isDark ? "2e4053 " : "#f8fafc",
      },
      title: { color: isDark ? "white" : "black" },
      description: { color: isDark ? "white" : "black" },
    },
  });
};
const errorNotification = (title: string, message: string) => {
  const isDark = document.documentElement.classList.contains("dark");
  notifications.show({
    color: "red",
    title: title,
    message: message,
    withCloseButton: true,
    className: "!border-red",
    withBorder: true,
    icon: (
      <IconX
        style={{
          width: "95%",
          height: "95%",
          color: "white",
          backgroundColor: "red",
          borderRadius: "50%",
        }}
      />
    ),
    styles: {
      root: {
        backgroundColor: isDark ? "#2e4053 " : "#fadbd8",
        borderColor: "red",
      },
      title: { color: isDark ? "white" : "black" },
      description: { color: isDark ? "white" : "black" },
    },
  });
};

export { SuccesNotification, errorNotification };
