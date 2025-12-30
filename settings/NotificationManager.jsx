import React, { useEffect } from 'react';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { useDispatch, useSelector } from 'react-redux';
import queryString from 'query-string';
import Api from '../utils/Api';
import { setToken } from './store/dispatchers';
import * as crashlytics from '../utils/Crashlytics';

const requestNotificationPermission = async () => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
  }

  const authStatus = await messaging().requestPermission();
  console.log('Notification Permission Status:', authStatus);

  if (
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL
  ) {
    console.log('Notification permission granted.');
  } else {
    console.log('Notification permission denied.');
    Alert.alert('Notifications Disabled', 'Please enable notifications in settings.');
  }
};

const getFcmToken = async (dispatch, cachedToken) => {
  try {
    const token = await messaging().getToken();
    console.log('FCM Token:', token);
    if (token && token !== cachedToken) {
      dispatch(setToken({ token }));
      Api.post(
        '/device/register',
        queryString.stringify({
          token: token,
          platform: Platform.OS,
        }),
      );
      crashlytics.log('device registered, token - ' + token);
    }
  } catch (error) {
    console.error('Error getting FCM token:', error);
  }
};

const handleNotification = async message => {
  console.log('Notification Received:', message);
  const title = message.notification?.title || 'Notification';
  const body = message.notification?.body || '';

  if (body) {
    Alert.alert(title, body);
  }
};

const NotificationManager = ({ navigation }) => {
  const dispatch = useDispatch();
  const cachedToken = useSelector(({ settings }) => settings.token);

  useEffect(() => {
    requestNotificationPermission();
    getFcmToken(dispatch, cachedToken);

    // Foreground notifications
    const unsubscribeOnMessage = messaging().onMessage(handleNotification);

    // Background & Quit State Notifications
    messaging().setBackgroundMessageHandler(async message => {
      console.log('Background Notification:', message);
    });

    // When app is opened by clicking a notification
    const unsubscribeOnNotificationOpened = messaging().onNotificationOpenedApp(
      message => {
        console.log('App Opened by Notification:', message);
        navigation.navigate('notificationDetailed', {
          id: message.data?.id,
          headerName: 'notification',
        });
      },
    );

    // When app is opened from a terminated state
    messaging()
      .getInitialNotification()
      .then(message => {
        if (message) {
          console.log('App Launched by Notification:', message);
          navigation.navigate('notificationDetailed', {
            id: message.data?.id,
            headerName: 'notification',
          });
        }
      });

    return () => {
      unsubscribeOnMessage();
      unsubscribeOnNotificationOpened();
    };
  }, []);

  return null;
};

export default NotificationManager;
