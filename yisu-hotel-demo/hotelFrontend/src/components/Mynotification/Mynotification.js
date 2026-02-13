import React,{useEffect} from "react";
import { notification } from "antd";

export default function Mynotification({type='info',message='系统通知',description}) {
  const [api, contextHolder] = notification.useNotification();
   const openNotificationWithIcon = type => {
    api[type]({
      title: 'Notification Title',
      description:
        'This is the content of the notification. This is the content of the notification. This is the content of the notification.',
    });
  };

  
  useEffect(() => {
    api[type()]({
        message,
        description
    })
}, [])
  
  return (
    <div>
      {contextHolder}
    </div>
  )
}